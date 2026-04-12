// src/middleware/requirePermission.js
import { RolePermissions } from '@/utils/rolePermissions';
import Swal from 'sweetalert2';

export default function requirePermission(permission, resource = null) {
  return (to, from, next) => {
    if (RolePermissions.puede(permission, resource)) {
      next();
    } else {
      Swal.fire({
        title: 'Acceso Denegado',
        text: 'No tienes permisos para realizar esta acción',
        icon: 'error',
        confirmButtonText: 'Entendido'
      });
      next(false);
    }
  };
}