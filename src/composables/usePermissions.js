// src/composables/usePermissions.js - Versión simplificada
import { RolePermissions } from '@/utils/rolePermissions';
import { useRouter } from 'vue-router';
import Swal from 'sweetalert2';

export function usePermissions() {
  const router = useRouter();
  
  const getUserData = () => RolePermissions.getUsuario();
  const userNombre = () => getUserData().nombre || 'Usuario';
  const userNombreCompleto = () => `${getUserData().nombre || ''} ${getUserData().apellido || ''}`.trim() || 'Usuario';
  const userIniciales = () => {
    const user = getUserData();
    return `${(user.nombre || 'U').charAt(0)}${(user.apellido || '').charAt(0) || 'U'}`.toUpperCase();
  };
  
  const logout = async () => {
    try {
      const result = await Swal.fire({
        title: '¿Cerrar sesión?',
        text: '¿Estás seguro de que deseas salir?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí, cerrar',
        cancelButtonText: 'Cancelar'
      });
      
      if (result.isConfirmed) {
        RolePermissions.logout();
        await Swal.fire({
          title: 'Sesión cerrada',
          icon: 'success',
          timer: 1500,
          showConfirmButton: false
        });
        router.push('/');
      }
    } catch (error) {
      localStorage.clear();
      router.push('/');
    }
  };
  
  return {
    getUserData,
    userNombre,
    userNombreCompleto,
    userIniciales,
    logout
  };
}
