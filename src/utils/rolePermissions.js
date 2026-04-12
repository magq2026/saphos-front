// src/utils/rolePermissions.js - Permisos granulares

export class RolePermissions {
  // Obtener usuario desde localStorage
  static getUsuario() {
    try {
      const userData = JSON.parse(localStorage.getItem('auth_user') || '{}')
      return {
        id: userData.id,
        empl_id: userData.empl_id || null,
        cedula: userData.cedula || '',
        nombre: userData.nombre || '',
        apellido: userData.apellido || '',
        correo: userData.correo || '',
        rol_sistema: userData.rol_sistema || 'USER',
        rol_nivel: userData.rol_nivel || 1,
        departamento: userData.departamento || '',
        depa_id: userData.depa_id || null,
        permisos: userData.permisos || []
      }
    } catch (error) {
      return { rol_sistema: 'USER', rol_nivel: 1, permisos: [] }
    }
  }

  // Obtener módulo seleccionado
  static getModuloSeleccionado() {
    try {
      return JSON.parse(localStorage.getItem('modulo_seleccionado') || '{}')
    } catch {
      return {}
    }
  }

  // Verificar roles
  static esSuperAdmin() {
    return this.getUsuario().rol_sistema === 'SUPER_ADMIN'
  }

  static esAdmin() {
    return this.getUsuario().rol_sistema === 'ADMIN'
  }

  static esSupervisor() {
    return this.getUsuario().rol_sistema === 'SUPERVISOR'
  }

  static esHod() {
    return this.getUsuario().rol_sistema === 'HOD'
  }

  static esSuperHod() {
    return this.getUsuario().rol_sistema === 'SUPER_HOD'
  }

  static esStaff() {
    return this.getUsuario().rol_sistema === 'STAFF'
  }

  // ============================================================
  // PERMISOS GRANULARES
  // ============================================================
  
  // Permisos de Faltas
  static puedeJustificarFaltas() {
    const user = this.getUsuario()
    if (this.esSuperAdmin() || this.esAdmin() || this.esSupervisor()) return true
    return user.permisos?.includes('FALTAS_JUSTIFICAR') || false
  }

  static puedeVerTodasFaltas() {
    const user = this.getUsuario()
    if (this.esSuperAdmin() || this.esAdmin() || this.esSupervisor()) return true
    return user.permisos?.includes('FALTAS_VER_TODAS') || false
  }

  static puedeVerFaltasDepartamento() {
    const user = this.getUsuario()
    if (this.esSuperAdmin() || this.esAdmin() || this.esSupervisor() || this.esHod() || this.esSuperHod()) return true
    return user.permisos?.includes('FALTAS_VER_DEPARTAMENTO') || false
  }

  static puedeAprobarFaltas() {
    const user = this.getUsuario()
    if (this.esSuperAdmin() || this.esAdmin() || this.esSupervisor() || this.esHod() || this.esSuperHod()) return true
    return user.permisos?.includes('FALTAS_APROBAR') || false
  }

  // Permisos de Horarios
  static puedeActualizarHorarios() {
    const user = this.getUsuario()
    if (this.esSuperAdmin() || this.esAdmin() || this.esSupervisor() || this.esHod() || this.esSuperHod()) return true
    return user.permisos?.includes('HORARIOS_ACTUALIZAR') || false
  }

  static puedeVerTodosHorarios() {
    const user = this.getUsuario()
    if (this.esSuperAdmin() || this.esAdmin() || this.esSupervisor()) return true
    return user.permisos?.includes('HORARIOS_VER_TODOS') || false
  }

  static puedeVerHorariosDepartamento() {
    const user = this.getUsuario()
    if (this.esSuperAdmin() || this.esAdmin() || this.esSupervisor() || this.esHod() || this.esSuperHod()) return true
    return user.permisos?.includes('HORARIOS_VER_DEPARTAMENTO') || false
  }

  // Permisos de Usuarios
  static puedeCrearUsuarios() {
    const user = this.getUsuario()
    if (this.esSuperAdmin() || this.esAdmin() || this.esSupervisor()) return true
    return user.permisos?.includes('USUARIOS_CREAR') || false
  }

  static puedeEditarUsuarios() {
    const user = this.getUsuario()
    if (this.esSuperAdmin() || this.esAdmin() || this.esSupervisor()) return true
    return user.permisos?.includes('USUARIOS_EDITAR') || false
  }

  static puedeEliminarUsuarios() {
    const user = this.getUsuario()
    if (this.esSuperAdmin()) return true
    return user.permisos?.includes('USUARIOS_ELIMINAR') || false
  }

  static puedeAsignarRoles() {
    const user = this.getUsuario()
    if (this.esSuperAdmin() || this.esAdmin()) return true
    return user.permisos?.includes('USUARIOS_ASIGNAR_ROL') || false
  }

  static puedeAsignarPermisos() {
    const user = this.getUsuario()
    if (this.esSuperAdmin() || this.esAdmin()) return true
    return user.permisos?.includes('USUARIOS_ASIGNAR_PERMISO') || false
  }

  // Permisos de Reportes
  static puedeVerTodosReportes() {
    const user = this.getUsuario()
    if (this.esSuperAdmin() || this.esAdmin() || this.esSupervisor()) return true
    return user.permisos?.includes('REPORTES_VER_TODOS') || false
  }

  static puedeExportarReportes() {
    const user = this.getUsuario()
    if (this.esSuperAdmin() || this.esAdmin() || this.esSupervisor()) return true
    return user.permisos?.includes('REPORTES_EXPORTAR') || false
  }

  // Permisos de Sistema
  static puedeConfigurarSistema() {
    const user = this.getUsuario()
    if (this.esSuperAdmin() || this.esAdmin()) return true
    return user.permisos?.includes('SISTEMA_CONFIGURAR') || false
  }

  static puedeVerLogs() {
    const user = this.getUsuario()
    if (this.esSuperAdmin() || this.esAdmin()) return true
    return user.permisos?.includes('SISTEMA_VER_LOGS') || false
  }

  // ============================================================
  // COMPATIBILIDAD
  // ============================================================
  static puedeVerTalentoHumano() {
    return this.puedeVerFaltasDepartamento() || this.puedeVerHorariosDepartamento()
  }

  static getInfoJerarquia() {
    const user = this.getUsuario()
    return {
      rol: user.rol_sistema,
      nivel: user.rol_nivel,
      permisos: user.permisos?.length || 0
    }
  }

  static logout() {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
    localStorage.removeItem('modulo_seleccionado')
    localStorage.removeItem('sidebar_collapsed')
  }

  static estaAutenticado() {
    return !!(localStorage.getItem('auth_token') && localStorage.getItem('auth_user'))
  }
}

export default RolePermissions
