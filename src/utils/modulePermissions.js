// src/utils/modulePermissions.js - Versión simplificada
export const MODULE_PERMISSIONS = {
  'SISTEMA': {
    name: 'Sistema',
    routes: ['*'],
    sidebarItems: ['*']
  },
  'TTHH': {
    name: 'Talento Humano',
    routes: ['/talento-humano', '/sistema', '/perfil'],
    sidebarItems: ['Dashboard', 'Talento Humano', 'Sistema']
  }
};

export function getUserModulePermissions() {
  try {
    const modulo = JSON.parse(localStorage.getItem('modulo_seleccionado') || '{}');
    return MODULE_PERMISSIONS[modulo.nombre] || MODULE_PERMISSIONS['SISTEMA'];
  } catch (error) {
    return MODULE_PERMISSIONS['SISTEMA'];
  }
}

export function userHasAccessToRoute(routePath) {
  const permissions = getUserModulePermissions();
  if (permissions.routes.includes('*')) return true;
  return permissions.routes.some(route => routePath.startsWith(route));
}

export default {
  MODULE_PERMISSIONS,
  getUserModulePermissions,
  userHasAccessToRoute
};
