// src/services/authService.js
import api from '@/services/apiLogin';

class AuthService {
  constructor() {
    // Usar V2 por defecto, pero permitir cambiar a V1
    this.useV2 = localStorage.getItem('auth_version') !== 'v1';
    this.v1Prefix = '/api/login/auth';
    this.v2Prefix = '/api/auth/v2';
  }

  // Cambiar entre versiones (útil para pruebas)
  setVersion(version) {
    this.useV2 = version === 'v2';
    localStorage.setItem('auth_version', version);
    console.log(`🔐 AuthService usando versión: ${version.toUpperCase()}`);
  }

  getPrefix() {
    return this.useV2 ? this.v2Prefix : this.v1Prefix;
  }

  // Verificar si el empleado tiene acceso al módulo seleccionado
  async verificarAcceso(cedula, dgco_id) {
    try {
      // Para V2, usamos el endpoint de solicitar-código como verificación
      if (this.useV2) {
        const response = await api.post(`${this.v2Prefix}/login/solicitar-codigo`, null, {
          params: { cedula, dgco_id }
        });
        
        if (response.data.success) {
          return { 
            success: true, 
            mensaje: 'Acceso verificado',
            correo: response.data.correo,
            nombre: response.data.nombre
          };
        }
        return { success: false, mensaje: response.data.mensaje };
      }
      
      // V1: endpoint original
      const response = await api.post('/api/login/auth/verificar-acceso', {
        cedula,
        dgco_id
      });
      return response.data;
    } catch (error) {
      console.error('❌ Error verificando acceso:', error);
      if (error.response) {
        throw new Error(error.response.data.detail || 'Error en la verificación');
      } else if (error.request) {
        throw new Error('No se pudo conectar con el servidor');
      } else {
        throw error;
      }
    }
  }

  // Solicitar código de verificación
  async solicitarCodigo(cedula, dgco_id = null) {
    try {
      const prefix = this.getPrefix();
      const url = `${prefix}/login/solicitar-codigo`;
      const params = { cedula };
      if (dgco_id) params.dgco_id = dgco_id;
      
      const response = await api.post(url, null, { params });
      
      // Guardar información de versión usada
      if (response.data.success) {
        localStorage.setItem('auth_version_used', this.useV2 ? 'v2' : 'v1');
      }
      
      return response.data;
    } catch (error) {
      console.error('❌ Error solicitando código:', error);
      if (error.response) {
        throw new Error(error.response.data.detail || 'Error al solicitar código');
      } else if (error.request) {
        throw new Error('No se pudo conectar con el servidor');
      } else {
        throw error;
      }
    }
  }

  // Verificar código de verificación
  async verificarCodigo(cedula, codigo) {
    try {
      const prefix = this.getPrefix();
      const url = `${prefix}/login/verificar-codigo`;
      const params = { cedula, codigo };
      
      const response = await api.post(url, null, { params });
      
      if (response.data.success && response.data.token) {
        // Guardar token y usuario
        localStorage.setItem('auth_token', response.data.token);
        localStorage.setItem('auth_user', JSON.stringify(response.data.user));
        localStorage.setItem('auth_version', this.useV2 ? 'v2' : 'v1');
      }
      
      return response.data;
    } catch (error) {
      console.error('❌ Error verificando código:', error);
      if (error.response) {
        throw new Error(error.response.data.detail || 'Error al verificar código');
      } else if (error.request) {
        throw new Error('No se pudo conectar con el servidor');
      } else {
        throw error;
      }
    }
  }

  // Verificar sesión (token válido)
  async verificarSesion(token = null) {
    const authToken = token || localStorage.getItem('auth_token');
    if (!authToken) {
      return { success: true, valida: false };
    }
    
    try {
      const version = localStorage.getItem('auth_version') || 'v2';
      const prefix = version === 'v2' ? this.v2Prefix : this.v1Prefix;
      const url = `${prefix}/sesion/verificar`;
      
      const response = await api.get(url, { params: { token: authToken } });
      return response.data;
    } catch (error) {
      console.error('❌ Error verificando sesión:', error);
      return { success: false, valida: false };
    }
  }

  // Cerrar sesión
  async logout() {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      this.limpiarStorage();
      return { success: true };
    }
    
    try {
      const version = localStorage.getItem('auth_version') || 'v2';
      const prefix = version === 'v2' ? this.v2Prefix : this.v1Prefix;
      const url = `${prefix}/logout`;
      
      const response = await api.post(url, null, { params: { token } });
      this.limpiarStorage();
      return response.data;
    } catch (error) {
      console.error('❌ Error en logout:', error);
      this.limpiarStorage();
      return { success: false, mensaje: error.message };
    }
  }

  // Limpiar storage al cerrar sesión
  limpiarStorage() {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    localStorage.removeItem('auth_version_used');
    // No removemos auth_version para mantener preferencia
  }

  // Obtener usuario actual
  getCurrentUser() {
    const userStr = localStorage.getItem('auth_user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch (e) {
        return null;
      }
    }
    return null;
  }

  // Verificar si está autenticado
  isAuthenticated() {
    const token = localStorage.getItem('auth_token');
    return !!token;
  }

  // ========== MTODOS EXCLUSIVOS V2 ==========
  
  // Verificar permisos para un módulo (solo V2)
  async verificarPermisos(moduloCodigo) {
    if (!this.useV2) {
      // En V1, todos tienen acceso básico
      return { tiene_permiso: true, rol: 'USER' };
    }
    
    const token = localStorage.getItem('auth_token');
    if (!token) {
      return { tiene_permiso: false };
    }
    
    try {
      const url = `${this.v2Prefix}/permisos/${moduloCodigo}`;
      const response = await api.get(url, { params: { token } });
      return response.data;
    } catch (error) {
      console.error('❌ Error verificando permisos:', error);
      return { tiene_permiso: false, error: error.message };
    }
  }

  // Iniciar configuración TOTP (solo V2)
  async iniciarConfiguracionTOTP(cedula) {
    if (!this.useV2) {
      return { success: false, mensaje: 'TOTP solo disponible en V2' };
    }
    
    try {
      const url = `${this.v2Prefix}/totp/configurar/iniciar`;
      const response = await api.post(url, null, { params: { cedula } });
      return response.data;
    } catch (error) {
      console.error('❌ Error iniciando TOTP:', error);
      return { success: false, mensaje: error.message };
    }
  }

  // Confirmar configuración TOTP (solo V2)
  async confirmarConfiguracionTOTP(cedula, codigo) {
    if (!this.useV2) {
      return { success: false, mensaje: 'TOTP solo disponible en V2' };
    }
    
    try {
      const url = `${this.v2Prefix}/totp/configurar/confirmar`;
      const response = await api.post(url, null, { params: { cedula, codigo } });
      return response.data;
    } catch (error) {
      console.error('❌ Error confirmando TOTP:', error);
      return { success: false, mensaje: error.message };
    }
  }

  // Verificar estado TOTP (solo V2)
  async verificarTOTPStatus(cedula) {
    if (!this.useV2) {
      return { configurado: false };
    }
    
    try {
      const url = `${this.v2Prefix}/totp/status/${cedula}`;
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      console.error('❌ Error verificando TOTP:', error);
      return { configurado: false };
    }
  }

  // Verificar TOTP para login (solo V2)
  async verificarTOTP(cedula, codigo, sessionCode) {
    if (!this.useV2) {
      return { success: false, mensaje: 'TOTP solo disponible en V2' };
    }
    
    try {
      const url = `${this.v2Prefix}/login/verificar-totp`;
      const response = await api.post(url, null, { 
        params: { cedula, codigo_totp: codigo, session_code: sessionCode }
      });
      
      if (response.data.success && response.data.token) {
        localStorage.setItem('auth_token', response.data.token);
        localStorage.setItem('auth_user', JSON.stringify(response.data.user));
      }
      
      return response.data;
    } catch (error) {
      console.error('❌ Error verificando TOTP:', error);
      return { success: false, mensaje: error.message };
    }
  }
}

export default new AuthService();
