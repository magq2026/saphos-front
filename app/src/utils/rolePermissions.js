// src/utils/rolePermissions.js

export class RolePermissions {
  // 🔹 OBTENER DATOS DEL USUARIO DESDE LOCALSTORAGE
  static getUsuario() {
    try {
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      return {
        rol_sistema: userData.rol_sistema || 'USER',
        empl_id: userData.empl_id || null,
        depa_id: userData.depa_id || null,
        dep_depa_id: userData.dep_depa_id || null,
        dep_nivel: userData.dep_nivel || null,
        codigo_jde: userData.codigo_jde || null,
        partida: userData.partida || 'NO',
        nombre: userData.nombre,
        apellido: userData.apellido,
        cedula: userData.cedula,
        username: userData.username,
        departamento: userData.departamento,
        modulos: userData.modulos || []
      };
    } catch (error) {
      console.error('Error getting user data:', error);
      return {
        partida: 'NO',
        rol_sistema: 'USER',
        codigo_jde: null,
        empl_id: null
      };
    }
  }

  // 🔹 OBTENER MÓDULO SELECCIONADO
  static getModuloSeleccionado() {
    try {
      const modulo = JSON.parse(localStorage.getItem('modulo_seleccionado') || '{}');
      return modulo;
    } catch (error) {
      console.error('Error getting selected module:', error);
      return {};
    }
  }

  // 🔹 VERIFICAR ROLES POR CODIGO_JDE (fuente de verdad)
  static esSuperHod() { return this.getUsuario().codigo_jde === 1000; }
  static esHod()      { return this.getUsuario().codigo_jde === 1001; }
  static esStaff()    { return ![1000, 1001].includes(this.getUsuario().codigo_jde); }
  static esJefe()     { return this.esSuperHod() || this.esHod(); }

  // 🔹 PERMISO ESPECIAL: VER FALTAS (requiere partida = "SI")
  static puedeVerFaltas() {
    const user = this.getUsuario();
    return user.partida === 'SI';
  }

  // 🔹 OBTENER EMPLEADOS PERMITIDOS (para llamadas al backend)
  static getEmpleadosPermitidos() {
    const user = this.getUsuario();
    if (this.esJefe()) {
      // Backend filtrará por empl_id del token (jerarquía)
      return { modo: 'jerarquia', empl_id_usuario: user.empl_id };
    }
    // Staff → solo sí mismo
    return { modo: 'restringido', empleado_id: user.empl_id };
  }

  // 🔹 ACCESO A RUTAS (con control de partida para HGDZ)
  static tieneAccesoARuta(ruta) {
    const modulo = this.getModuloSeleccionado();
    const user = this.getUsuario();

    if (!modulo.nombre) return false;

    // ✅ Ruta global: sesiones-activas para todos
    if (ruta === '/sesiones-activas') return true;

    // ✅ Control especial para faltas en HGDZ
    if (modulo.nombre === 'HGDZ' && 
        (ruta.includes('faltas') || ruta.includes('reporte-falta')) && 
        !this.puedeVerFaltas()) {
      console.warn('⛔ No tiene partida para ver faltas en módulo HGDZ');
      return false;
    }

    // 🔹 Mapeo de rutas permitidas por módulo
    const permisosPorModulo = {
      'TALENTO HUMANO': [
        '/talento-humano',
        '/talento-humano/reporte-asistencias',
        '/talento-humano/reporte-asistencias-dep',
        '/talento-humano/consolidado1',
        '/talento-humano/reporte-faltas',
        '/talento-humano/atrasos',
        '/talento-humano/faltas',
        '/talento-humano/vacaciones',
        '/talento-humano/usuarios',
        '/talento-humano/reporte-horarios',
        '/talento-humano/horas',
      ],
      'SISTEMA': [
        '/sistema',
        '/sistema/usuarios',
        '/sistema/modulos',
        '/sistema/confirm-account'
      ],
      'HGDZ': [
        '/hospital',
        '/hospital/reporte-falta',
        '/hospital/mi-unidad',
        '/hospital/mi-asistencia',
        '/hospital/mis-solicitudes',
        '/hospital/aprobaciones'
      ],
      'GESTION DE RED': ['/gestion-red'],
      'PLANIFICACION': ['/planificacion'],
      'TTHH SUBDIRECCION': ['/subdireccion'],
      'TEST': ['/test']
    };

    const rutasPermitidas = permisosPorModulo[modulo.nombre] || [];
    const acceso = rutasPermitidas.some(rutaPermitida =>
      ruta.startsWith(rutaPermitida)
    );

    return acceso;
  }

  // 🔹 CACHÉ (para mejorar rendimiento)
  static cache = new Map();
  static clearCache() { this.cache.clear(); }

  // 🔹 INFORMACIÓN PARA DEBUG
  static getDebugInfo() {
    return {
      usuario: this.getUsuario(),
      modulo: this.getModuloSeleccionado(),
      esJefe: this.esJefe(),
      esSuperHod: this.esSuperHod(),
      esHod: this.esHod(),
      puedeVerFaltas: this.puedeVerFaltas(),
      rutasPermitidas: this.getRutasPermitidas()
    };
  }

  // 🔹 RUTAS PERMITIDAS PARA EL MÓDULO ACTUAL
  static getRutasPermitidas() {
    const modulo = this.getModuloSeleccionado().nombre;
    const key = `rutas_${modulo}`;
    if (this.cache.has(key)) return this.cache.get(key);

    const rutas = {
      'TALENTO HUMANO': [
        '/talento-humano',
        '/talento-humano/reporte-asistencias',
        '/talento-humano/reporte-asistencias-dep',
        '/talento-humano/consolidado1',
        '/talento-humano/reporte-faltas',
        '/talento-humano/atrasos',
        '/talento-humano/faltas',
        '/talento-humano/vacaciones',
        '/talento-humano/usuarios',
        '/talento-humano/reporte-horarios',
        '/talento-humano/horas'
      ],
      'SISTEMA': ['/sistema', '/sistema/usuarios', '/sistema/modulos', '/sistema/confirm-account'],
      'HGDZ': ['/hospital', '/hospital/reporte-falta', '/hospital/mi-unidad', '/hospital/mi-asistencia', '/hospital/mis-solicitudes', '/hospital/aprobaciones'],
      'GESTION DE RED': ['/gestion-red'],
      'PLANIFICACION': ['/planificacion'],
      'TTHH SUBDIRECCION': ['/subdireccion'],
      'TEST': ['/test']
    }[modulo] || [];

    this.cache.set(key, rutas);
    return rutas;
  }

  // 🔹 LOGOUT
  static logout() {
    ['user_token', 'token_expiration', 'user', 'modulo_seleccionado', 'sidebar_collapsed']
      .forEach(item => localStorage.removeItem(item));
    this.clearCache();
    console.log('✅ Sesión cerrada correctamente');
  }

  // 🔹 ESTÁ AUTENTICADO?
  static estaAutenticado() {
    const user = this.getUsuario();
    const token = localStorage.getItem('user_token');
    const expiration = localStorage.getItem('token_expiration');
    if (!token || !expiration) return false;
    return Date.now() < parseInt(expiration) && user.empl_id;
  }
}

// 🔹 FUNCIONES COMPATIBLES CON SISTEMA EXISTENTE
export function userHasAccessToRoute(routePath) {
  return RolePermissions.tieneAccesoARuta(routePath);
}

export function cerrarSesion() {
  return RolePermissions.logout();
}