export class RolePermissions {
  static getUsuario() {
    try {
      const storedUser = localStorage.getItem('auth_user') || localStorage.getItem('user')
      const userData = JSON.parse(storedUser || '{}')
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

  static getModuloSeleccionado() {
    try {
      return JSON.parse(localStorage.getItem('modulo_seleccionado') || '{}')
    } catch {
      return {}
    }
  }

  static tienePermiso(permisoCodigo) {
    const user = this.getUsuario()
    if (user.rol_sistema === 'SUPER_ADMIN') return true
    return user.permisos?.includes(permisoCodigo) || false
  }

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

  static puedeVerTalentoHumano() {
    const user = this.getUsuario();
    // Roles base que siempre tienen acceso
    if (['SUPER_ADMIN', 'ADMIN', 'SUPERVISOR', 'HOD'].includes(user.rol_sistema)) {
      return true;
    }
    // Fallback: verificar si tiene un permiso específico en el array
    return user.permisos?.includes('TTHH_ACCESO') || false;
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
