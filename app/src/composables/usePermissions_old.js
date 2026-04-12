// 4. src/composables/usePermissions.js (MEJORADO)
import { ref, computed } from 'vue'
import { RolePermissions } from '@/utils/rolePermissions'
import { useRouter } from 'vue-router'
import Swal from 'sweetalert2'
import api from '@/services/api'

export function usePermissions() {
  const router = useRouter()
  const permisosCache = ref(null)
  
  // Cargar permisos desde backend
  const cargarPermisosBackend = async () => {
    try {
      const response = await api.get('/auth/permisos/usuario/actual')
      if (response.data.success) {
        permisosCache.value = new Set(response.data.permisos)
        // Actualizar localStorage
        const user = RolePermissions.getUsuario()
        user.permisos = response.data.permisos
        localStorage.setItem('auth_user', JSON.stringify(user))
        return response.data.permisos
      }
    } catch (error) {
      console.error('Error cargando permisos:', error)
    }
    return []
  }
  
  // Verificar permiso (con cache)
  const hasPermission = (permisoCodigo) => {
    if (permisosCache.value) {
      return permisosCache.value.has(permisoCodigo)
    }
    return RolePermissions.tienePermiso(permisoCodigo)
  }
  
  // Verificar múltiples permisos (AND)
  const hasAllPermissions = (permisos) => {
    return permisos.every(p => hasPermission(p))
  }
  
  // Verificar múltiples permisos (OR)
  const hasAnyPermission = (permisos) => {
    return permisos.some(p => hasPermission(p))
  }
  
  // Obtener nivel de acceso
  const getAccessLevel = () => {
    const user = RolePermissions.getUsuario()
    if (user.rol_sistema === 'SUPER_ADMIN') return 7
    if (user.rol_sistema === 'ADMIN') return 6
    if (user.rol_sistema === 'SUPERVISOR') return 5
    if (user.rol_sistema === 'SUPER_HOD') return 4
    if (user.rol_sistema === 'HOD') return 3
    if (user.rol_sistema === 'STAFF') return 2
    return 1
  }
  
  // Inicializar (cargar permisos al iniciar)
  const init = async () => {
    await cargarPermisosBackend()
  }
  
  return {
    // Datos usuario
    getUserData: RolePermissions.getUsuario,
    userNombre: () => RolePermissions.getUsuario().nombre || 'Usuario',
    userNombreCompleto: () => {
      const u = RolePermissions.getUsuario()
      return `${u.nombre || ''} ${u.apellido || ''}`.trim() || 'Usuario'
    },
    userIniciales: () => {
      const u = RolePermissions.getUsuario()
      return `${(u.nombre || 'U').charAt(0)}${(u.apellido || '').charAt(0) || 'U'}`.toUpperCase()
    },
    userRol: () => RolePermissions.getUsuario().rol_sistema,
    accessLevel: computed(getAccessLevel),
    
    // Permisos
    hasPermission,
    hasAllPermissions,
    hasAnyPermission,
    
    // Métodos específicos (delegar a RolePermissions)
    puedeVerFaltas: () => hasPermission('FALTAS_VER'),
    puedeJustificarFaltas: () => hasPermission('FALTAS_JUSTIFICAR'),
    puedeAprobarFaltas: () => hasPermission('FALTAS_APROBAR'),
    puedeVerHorariosDepartamento: () => hasPermission('HORARIOS_VER_DEPARTAMENTO'),
    puedeExportarReportes: () => hasPermission('REPORTES_EXPORTAR'),
    
    // Acciones
    logout: async () => {
      try {
        const result = await Swal.fire({
          title: '¿Cerrar sesión?',
          icon: 'question',
          showCancelButton: true,
          confirmButtonText: 'Sí, cerrar'
        })
        
        if (result.isConfirmed) {
          await api.post('/auth/logout')
          RolePermissions.logout()
          localStorage.removeItem('modulo_seleccionado')
          await Swal.fire('Sesión cerrada', '', 'success')
          router.push('/')
        }
      } catch (error) {
        localStorage.clear()
        router.push('/')
      }
    },
    
    init
  }
}


// 5. src/directives/permissions.js (NUEVO - Directiva para permisos)
import { usePermissions } from '@/composables/usePermissions'

export default {
  install(app) {
    const { hasPermission } = usePermissions()
    
    // Directiva v-permiso
    app.directive('permiso', {
      mounted(el, binding) {
        const permiso = binding.value
        if (!hasPermission(permiso)) {
          el.style.display = 'none'
        }
      }
    })
    
    // Directiva v-rol
    app.directive('rol', {
      mounted(el, binding) {
        const rolesPermitidos = Array.isArray(binding.value) ? binding.value : [binding.value]
        const { userRol } = usePermissions()
        if (!rolesPermitidos.includes(userRol())) {
          el.style.display = 'none'
        }
      }
    })
  }
}

// Uso en componentes:
// <button v-permiso="'FALTAS_JUSTIFICAR'">Justificar</button>
// <div v-rol="['ADMIN', 'SUPER_ADMIN']">Panel Admin</div>


// 6. src/utils/rolePermissions.js (MEJORADO)
export class RolePermissions {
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
        permisos: userData.permisos || []  // ← Lista de permisos del backend
      }
    } catch {
      return { rol_sistema: 'USER', rol_nivel: 1, permisos: [] }
    }
  }
  
  static tienePermiso(permisoCodigo) {
    const user = this.getUsuario()
    // SUPER_ADMIN tiene todos
    if (user.rol_sistema === 'SUPER_ADMIN') return true
    return user.permisos?.includes(permisoCodigo) || false
  }
  
  // Métodos de conveniencia
  static puedeJustificarFaltas() {
    return this.tienePermiso('FALTAS_JUSTIFICAR')
  }
  
  static puedeVerTodasFaltas() {
    return this.tienePermiso('FALTAS_VER_TODAS')
  }
  
  static puedeVerFaltasDepartamento() {
    return this.tienePermiso('FALTAS_VER_DEPARTAMENTO')
  }
  
  static puedeAprobarFaltas() {
    return this.tienePermiso('FALTAS_APROBAR')
  }
  
  static puedeActualizarHorarios() {
    return this.tienePermiso('HORARIOS_ACTUALIZAR')
  }
  
  static puedeVerTodosHorarios() {
    return this.tienePermiso('HORARIOS_VER_TODOS')
  }
  
  static puedeCrearUsuarios() {
    return this.tienePermiso('USUARIOS_CREAR')
  }
  
  static puedeEditarUsuarios() {
    return this.tienePermiso('USUARIOS_EDITAR')
  }
  
  static puedeAsignarRoles() {
    return this.tienePermiso('USUARIOS_ASIGNAR_ROL')
  }
  
  static puedeAsignarPermisos() {
    return this.tienePermiso('USUARIOS_ASIGNAR_PERMISO')
  }
  
  static puedeExportarReportes() {
    return this.tienePermiso('REPORTES_EXPORTAR')
  }
  
  static puedeConfigurarSistema() {
    return this.tienePermiso('SISTEMA_CONFIGURAR')
  }
  
  static puedeVerLogs() {
    return this.tienePermiso('SISTEMA_VER_LOGS')
  }
  
  // Roles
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
  
  // Logout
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