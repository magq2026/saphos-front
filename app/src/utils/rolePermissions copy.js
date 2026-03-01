// src/utils/rolePermissions.js
export class RolePermissions {
  static getUsuario() {
    try {
      const userData = JSON.parse(localStorage.getItem('user') || '{}')    
      console.log('🔍 [RolePermissions] Datos completos del usuario:', userData)
      console.log('🔍 [RolePermissions] codigo_jde:', userData.codigo_jde)
      console.log('🔍 [RolePermissions] partida en localStorage:', userData.partida)
      
      return {
        rol_sistema: userData.rol_sistema || 'USER',
        empl_id: userData.empl_id || null,
        depa_id: userData.depa_id || null,
        dep_depa_id: userData.dep_depa_id || null,
        dep_nivel: userData.dep_nivel || null,
        codigo_jde: userData.codigo_jde || null,  // ✅ Este es el campo crítico
        partida: userData.partida || 'NO',
        nombre: userData.nombre,
        apellido: userData.apellido,
        cedula: userData.cedula,
        username: userData.username,
        departamento: userData.departamento,
        modulos: userData.modulos || []
      }
    } catch (error) {
      console.error('Error getting user data:', error)
      return {
        partida: 'NO',
        rol_sistema: 'USER',
        codigo_jde: null
      }
    }
  }

  // ✅ VERIFICAR ROLES BASADO EN codigo_jde
  static esSuperHod() {
    const user = this.getUsuario()
    return user.codigo_jde === 1000
  }

  static esHod() {
    const user = this.getUsuario()
    return user.codigo_jde === 1001
  }

  static esStaff() {
    const user = this.getUsuario()
    return user.codigo_jde === null || (user.codigo_jde !== 1000 && user.codigo_jde !== 1001)
  }

  // ✅ VERIFICAR SI ES JEFE (SHOD o HOD)
  static esJefe() {
    return this.esSuperHod() || this.esHod()
  }

  // ✅ FUNCIÓN FALTANTE: getModuloSeleccionado
  static getModuloSeleccionado() {
    try {
      const modulo = JSON.parse(localStorage.getItem('modulo_seleccionado') || '{}')
      console.log('🔍 [RolePermissions] Módulo seleccionado:', modulo)
      return modulo
    } catch (error) {
      console.error('Error getting selected module:', error)
      return {}
    }
  }

  static getRolSistema() {
    const user = this.getUsuario()
    return user.rol_sistema || 'USER'
  }

  static getRoleModulo() {
    const modulo = this.getModuloSeleccionado()
    return modulo.role || 'USER'
  }

  // ✅ VERIFICAR SI TIENE ACCESO A FALTAS (partida = "SI")
  static puedeVerFaltas() {
    const user = this.getUsuario()
    const puede = user.partida === 'SI'
    console.log(`🔍 [PERMISOS] Verificación partida: '${user.partida}' → ${puede ? 'SI' : 'NO'}`)
    return puede
  }

  // ✅ VERIFICAR SI ES SUPERHOD
  static esSuperHod() {
    const user = this.getUsuario()
    return user.rol_sistema === 'SHOD' || user.codigo_jde === 1000
  }

  // ✅ VERIFICAR SI ES HOD
  static esHod() {
    const user = this.getUsuario()
    return user.rol_sistema === 'HOD' || user.codigo_jde === 1001
  }

  // ✅ VERIFICAR SI ES STAFF
  static esStaff() {
    const user = this.getUsuario()
    return user.rol_sistema === 'STAFF' || user.codigo_jde === 1002
  }

  // ✅ VERIFICAR SI ES JEFE (SHOD o HOD)
  static esJefe() {
    return this.esSuperHod() || this.esHod()
  }

  // ✅ VERIFICAR ACCESO A RUTA CON CONTROL DE PARTIDA
  static tieneAccesoARuta(ruta) {
    const modulo = this.getModuloSeleccionado()
    const user = this.getUsuario()

    if (!modulo || !modulo.nombre) {
      console.warn('⚠️ [PERMISOS] No hay módulo seleccionado')
      return false
    }

    // ✅ RUTA DE SESIONES ACTIVAS PARA TODOS
    if (ruta === '/sesiones-activas') {
      return true
    }

    // ✅ CONTROL ESPECÍFICO PARA RUTAS DE FALTAS - SOLO APLICA PARA HGDZ
    // Para TALENTO HUMANO, el acceso a faltas se controla por permisos del módulo, no por partida
    if (modulo.nombre === 'HGDZ' && (ruta.includes('faltas') || ruta.includes('reporte-falta')) && !this.puedeVerFaltas()) {
      console.warn('⛔ [PERMISOS] No tiene partida para ver faltas en módulo HGDZ')
      return false
    }

    // Mapeo de rutas permitidas por módulo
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
        '/talento-humano/reporte-horario',
        '/talento-humano/reporte-usuario',
        '/talento-humano/horas-extras',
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
    }

    const rutasPermitidas = permisosPorModulo[modulo.nombre] || []
    const acceso = rutasPermitidas.some(rutaPermitida => 
      ruta.startsWith(rutaPermitida)
    )

    console.log(`🔐 [PERMISOS] Ruta: ${ruta}, Módulo: ${modulo.nombre}, Partida: '${user.partida}', Acceso: ${acceso}`)
    return acceso
  }

  // ✅ PERMISOS ESPECÍFICOS MEJORADOS
  static puede(accion, recurso = null) {
    const user = this.getUsuario()
    
    // Permisos por rol del sistema
    const permisosPorRol = {
      'SHOD': ['crear', 'leer', 'actualizar', 'eliminar', 'gestionar_usuarios', 'gestionar_departamento', 'aprobar_solicitudes', 'ver_reportes_completos'],
      'HOD': ['crear', 'leer', 'actualizar', 'gestionar_equipo', 'aprobar_solicitudes', 'ver_reportes_unidad'],
      'STAFF': ['leer', 'crear_solicitudes', 'ver_mis_datos'],
      'USER': ['leer']
    }

    // ✅ PERMISO ESPECIAL: Ver faltas solo con partida
    if (accion === 'ver_faltas' && recurso === 'reportes') {
      return this.puedeVerFaltas() && (this.esJefe() || this.esStaff())
    }

    const tienePermiso = permisosPorRol[user.rol_sistema]?.includes(accion) || false
    console.log(`🔐 [PERMISOS] Acción: ${accion}, Rol: ${user.rol_sistema}, Partida: ${user.partida}, Permiso: ${tienePermiso}`)
    return tienePermiso
  }

  // ✅ OBTENER MÓDULOS DISPONIBLES
  static getModulosDisponibles() {
    const user = this.getUsuario()
    return user.modulos || []
  }

  // ✅ OBTENER INFORMACIÓN COMPLETA DE JERARQUÍA
  static getInfoJerarquia() {
    const user = this.getUsuario()
    return {
      rol: user.rol_sistema,
      codigo_jde: user.codigo_jde,
      departamento: user.departamento,
      depa_id: user.depa_id,
      dep_depa_id: user.dep_depa_id,
      dep_nivel: user.dep_nivel,
      partida: user.partida,
      puedeVerFaltas: this.puedeVerFaltas(),
      esJefe: this.esJefe(),
      esSuperHod: this.esSuperHod(),
      esHod: this.esHod()
    }
  }

  // ✅ CACHÉ PARA MEJORAR PERFORMANCE
  static cache = new Map()
  
  static clearCache() {
    this.cache.clear()
  }

  // ✅ VERIFICAR ACCESO A MÚLTIPLES RUTAS
  static tieneAccesoACualquiera(rutas = []) {
    return rutas.some(ruta => this.tieneAccesoARuta(ruta))
  }

  static tieneAccesoATodas(rutas = []) {
    return rutas.every(ruta => this.tieneAccesoARuta(ruta))
  }

  // ✅ OBTENER RUTAS PERMITIDAS PARA EL MÓDULO ACTUAL
  static getRutasPermitidas() {
    const modulo = this.getModuloSeleccionado()
    const cacheKey = `rutas_${modulo.nombre}`
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)
    }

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
        '/talento-humano/reporte-horario',
        '/talento-humano/reporte-usuario',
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
    }

    const rutas = permisosPorModulo[modulo.nombre] || []
    this.cache.set(cacheKey, rutas)    
    return rutas
  }

  // ✅ VERIFICAR SI PUEDE ACCEDER A UN MÓDULO ESPECÍFICO
  static puedeAccederModulo(nombreModulo) {
    const modulos = this.getModulosDisponibles()
    return modulos.some(mod => mod.nombre === nombreModulo)
  }

  // ✅ OBTENER DATOS PARA DEBUG
  static getDebugInfo() {
    return {
      usuario: this.getUsuario(),
      modulo: this.getModuloSeleccionado(),
      rolSistema: this.getRolSistema(),
      roleModulo: this.getRoleModulo(),
      modulosDisponibles: this.getModulosDisponibles(),
      rutasPermitidas: this.getRutasPermitidas()
    }
  }

  // ✅ FUNCIÓN DE LOGOUT
  static logout() {
    const itemsToRemove = [
      'user_token',
      'token_expiration',
      'user', 
      'modulo_seleccionado',
      'sidebar_collapsed'
    ]    
    itemsToRemove.forEach(item => localStorage.removeItem(item))
    this.clearCache()    
    console.log('✅ Sesión cerrada correctamente')
  }

  // ✅ VERIFICAR SI EL USUARIO ESTÁ AUTENTICADO
  static estaAutenticado() {
    const user = this.getUsuario()
    const token = localStorage.getItem('user_token')
    const expiration = localStorage.getItem('token_expiration')    
    if (!token || !expiration) return false    
    // Verificar si el token no ha expirado
    const now = new Date().getTime()
    return now < parseInt(expiration) && user.empl_id
  }

  // ✅ Obtener IDs de empleados permitidos (para llamadas al backend)
static getEmpleadosPermitidos() {
  const user = this.getUsuario()
  
  // Si es SHOD/HOD, el backend filtrará → frontend puede pedir sin filtro
  if (this.esJefe()) {
    return { modo: 'jerarquia', empl_id_usuario: user.empl_id }
  }
  
  // Si es staff → solo sí mismo
  return { modo: 'restringido', empleado_id: user.empl_id }
}



}

// ✅ FUNCIÓN COMPATIBLE CON EL SISTEMA EXISTENTE
export function userHasAccessToRoute(routePath) {
  return RolePermissions.tieneAccesoARuta(routePath)
}

// ✅ FUNCIÓN DE LOGOUT COMPATIBLE
export function cerrarSesion() {
  return RolePermissions.logout()
}
