// src/services/authService.js
import api from '@/services/apiLogin';

class AuthService {
  constructor() {
    // Usar el nuevo endpoint login_sistema por defecto
    this.useLoginSistema = localStorage.getItem('auth_version') !== 'legacy';
    this.loginSistemaPrefix = '/api/login_sistema/auth';
    this.legacyPrefix = '/api/login/auth';
    this.v2Prefix = '/api/auth/v2';
  }

  // Cambiar entre versiones (útil para pruebas)
  setVersion(version) {
    this.useLoginSistema = version === 'login_sistema';
    localStorage.setItem('auth_version', version);
    console.log(`🔐 AuthService usando versión: ${version.toUpperCase()}`);
  }

  getPrefix() {
    if (this.useLoginSistema) {
      return this.loginSistemaPrefix;
    }
    // Fallback a versión legacy
    return this.legacyPrefix;
  }

  // Verificar si el empleado tiene acceso al módulo seleccionado
  async verificarAcceso(cedula, dgco_id) {
    try {
      // Para login_sistema, usamos el endpoint de solicitar-código como verificación
      if (this.useLoginSistema) {
        const response = await api.post(`${this.loginSistemaPrefix}/login/solicitar-codigo`, null, {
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
      
      // Versión legacy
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
        localStorage.setItem('auth_version_used', this.useLoginSistema ? 'login_sistema' : 'legacy');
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
        localStorage.setItem('auth_version', this.useLoginSistema ? 'login_sistema' : 'legacy');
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
      const version = localStorage.getItem('auth_version') || 'login_sistema';
      let prefix;
      if (version === 'login_sistema') {
        prefix = this.loginSistemaPrefix;
      } else {
        prefix = this.legacyPrefix;
      }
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
      const version = localStorage.getItem('auth_version') || 'login_sistema';
      let prefix;
      if (version === 'login_sistema') {
        prefix = this.loginSistemaPrefix;
      } else {
        prefix = this.legacyPrefix;
      }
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

  // ========== MÉTODOS EXCLUSIVOS LOGIN_SISTEMA ==========
  
  // Verificar permisos para un módulo
  // async verificarPermisos(moduloCodigo) {
  //   const token = localStorage.getItem('auth_token');
  //   if (!token) {
  //     return { tiene_permiso: false };
  //   }
    
  //   try {
  //     // Usar el nuevo endpoint de permisos_modulo
  //     const response = await api.get(`/api/permisos_modulo/permisos/usuario/check`, {
  //       params: { token, codigo: moduloCodigo }
  //     });
  //     return response.data;
  //   } catch (error) {
  //     console.error('❌ Error verificando permisos:', error);
  //     return { tiene_permiso: false, error: error.message };
  //   }
  // }


  // Verificar permisos para un módulo (CORREGIDO)
  async verificarPermisos(moduloCodigo) {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      return { tiene_permiso: false };
    }
    
    try {
      // CORREGIDO: Usar el endpoint correcto de permisos_sistema
      const response = await api.get(`/api/permisos_sistema/usuario-permisos/check`, {
        params: { token, codigo: moduloCodigo }
      });
      return response.data;
    } catch (error) {
      console.error('❌ Error verificando permisos:', error);
      return { tiene_permiso: false, error: error.message };
    }
  }

  // Cargar permisos del usuario para el módulo seleccionado (CORREGIDO)
  async cargarPermisosUsuario(moduloCodigo = null) {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      return { success: false, permisos: [] };
    }

    try {
      const modulo = moduloCodigo || JSON.parse(localStorage.getItem('modulo_seleccionado') || '{}').codigo;
      if (!modulo) {
        console.warn('⚠️ No hay módulo seleccionado para cargar permisos');
        return { success: false, permisos: [] };
      }

      // CORREGIDO: Usar el endpoint correcto de permisos_sistema
      const response = await api.get(`/api/permisos_sistema/usuario-permisos/`, {
        params: { token, modulo: modulo }
      });

      if (response.data.success && response.data.permisos) {
        const userStr = localStorage.getItem('auth_user');
        if (userStr) {
          const user = JSON.parse(userStr);
          user.permisos = response.data.permisos; // Esto debe ser un array de objetos
          localStorage.setItem('auth_user', JSON.stringify(user));
        }
        return { success: true, permisos: response.data.permisos };
      }

      return { success: false, permisos: [] };
    } catch (error) {
      console.error('❌ Error cargando permisos:', error);
      return { success: false, permisos: [], error: error.message };
    }
  }







  // Iniciar configuración TOTP
  async iniciarConfiguracionTOTP(cedula) {
    try {
      const url = `${this.loginSistemaPrefix}/totp/configurar/iniciar`;
      const response = await api.post(url, null, { params: { cedula } });
      return response.data;
    } catch (error) {
      console.error('❌ Error iniciando TOTP:', error);
      return { success: false, mensaje: error.message };
    }
  }

  // Confirmar configuración TOTP
  async confirmarConfiguracionTOTP(cedula, codigo) {
    try {
      const url = `${this.loginSistemaPrefix}/totp/configurar/confirmar`;
      const response = await api.post(url, null, { params: { cedula, codigo } });
      return response.data;
    } catch (error) {
      console.error('❌ Error confirmando TOTP:', error);
      return { success: false, mensaje: error.message };
    }
  }

  // Verificar estado TOTP
  async verificarTOTPStatus(cedula) {
    try {
      const url = `${this.loginSistemaPrefix}/totp/status/${cedula}`;
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      console.error('❌ Error verificando TOTP:', error);
      return { configurado: false };
    }
  }

  // Verificar TOTP para login
  async verificarTOTP(cedula, codigo, sessionCode) {
    try {
      const url = `${this.loginSistemaPrefix}/login/verificar-totp`;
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