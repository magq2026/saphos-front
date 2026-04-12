// src/utils/modulePermissions.js

export const MODULE_PERMISSIONS = {
  'HOSPITAL': {
    name: 'Hospital',
    routes: [
      '/hospital/reporte-falta',
    ],
    sidebarItems: ['Dashboard', 'Hospital', 'Reportes']
  },
  'Asistencia': {
    name: 'Talento Humano',
    routes: [
      '/talento-humano/usuarios',
      '/talento-humano/reporte-asistencias',
      '/talento-humano/reporte-asistencias-dep',
      '/talento-humano/atrasos',
      '/talento-humano/faltas',
      '/talento-humano/asistencia',
      '/talento-humano/reporte-horarios',
      '/talento-humano/planificacion',
      '/talento-humano/solicitudes',
      '/talento-humano/debug-permisos-simple',
      '/talento-humano/horas-extras',
      '/talento-humano/vacaciones',
    ],
    sidebarItems: ['Dashboard', 'Talento Humano', 'Reportes']
  },
  'SISTEMA': {
    name: 'Sistema',
    routes: ['*'], // Acceso completo
    sidebarItems: ['*'] // Todos los items
  }
  // Agregar más módulos según necesites
}

export function getUserModulePermissions() {
  try {
    const modulo = JSON.parse(localStorage.getItem('modulo_seleccionado') || '{}')
    return MODULE_PERMISSIONS[modulo.nombre] || MODULE_PERMISSIONS['TTHH ENFERMERIA'] // Default
  } catch (error) {
    console.error('Error getting user module permissions:', error)
    return MODULE_PERMISSIONS['TTHH ENFERMERIA']
  }
}

export function userHasAccessToRoute(routePath) {
  try {
    const permissions = getUserModulePermissions()
    
    // Acceso completo
    if (permissions.routes.includes('*')) return true
    
    // Verificar rutas exactas o prefijos
    return permissions.routes.some(allowedRoute => {
      // Si la ruta permitida termina con *, verificar prefijo
      if (allowedRoute.endsWith('*')) {
        const prefix = allowedRoute.slice(0, -1)
        return routePath.startsWith(prefix)
      }
      // Verificar coincidencia exacta o prefijo
      return routePath === allowedRoute || routePath.startsWith(allowedRoute)
    })
  } catch (error) {
    console.error('Error checking route access:', error)
    return false // Por seguridad, denegar acceso en caso de error
  }
}

// Exportación por defecto para compatibilidad
export default {
  MODULE_PERMISSIONS,
  getUserModulePermissions,
  userHasAccessToRoute
}