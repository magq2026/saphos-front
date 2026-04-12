// src/utils/devTools.js
import { RolePermissions } from './rolePermissions';

// Solo en desarrollo
if (process.env.NODE_ENV === 'development') {
  window.__PERMISSIONS_DEBUG__ = {
    getInfo: () => RolePermissions.getDebugInfo(),
    simulateRole: (rol) => {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      user.rol_sistema = rol;
      localStorage.setItem('user', JSON.stringify(user));
      console.log(`🎭 Simulando rol: ${rol}`);
      window.location.reload();
    },
    clearCache: () => RolePermissions.clearCache()
  };
  
  console.log('🔧 Herramientas de desarrollo de permisos cargadas');
//   console.log('💡 Usa window.__PERMISSIONS_DEBUG__.getInfo() para ver información de permisos');
}