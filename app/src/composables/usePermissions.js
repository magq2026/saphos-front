// src/composables/usePermissions.js
import { RolePermissions } from '@/utils/rolePermissions';
import { useRouter } from 'vue-router';
import Swal from 'sweetalert2';

export function usePermissions() {
  const router = useRouter();
  
  const tienePermiso = (accion, recurso = null) => {
    return RolePermissions.puede(accion, recurso);
  };

  const tieneAcceso = (ruta) => {
    return RolePermissions.tieneAccesoARuta(ruta);
  };

  // ✅ FUNCIONES DE JERARQUÍA
  const esSuperHod = () => {
    return RolePermissions.esSuperHod();
  };

  const esHod = () => {
    return RolePermissions.esHod();
  };

  const esStaff = () => {
    return RolePermissions.esStaff();
  };

  const esJefe = () => {
    return RolePermissions.esJefe();
  };

  const puedeVerFaltas = () => {
    return RolePermissions.puedeVerFaltas();
  };

  const getInfoJerarquia = () => {
    return RolePermissions.getInfoJerarquia();
  };

  const getModulos = () => {
    return RolePermissions.getModulosDisponibles();
  };

  const getModuloSeleccionado = () => {
    return RolePermissions.getModuloSeleccionado();
  };

  // ✅ FUNCIÓN DE LOGOUT
  const logout = async () => {
    try {
      const result = await Swal.fire({
        title: '¿Cerrar sesión?',
        text: '¿Estás seguro de que deseas salir del sistema?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Sí, cerrar sesión',
        cancelButtonText: 'Cancelar',
        reverseButtons: true
      });
      
      if (result.isConfirmed) {
        RolePermissions.logout();
        
        await Swal.fire({
          title: 'Sesión cerrada',
          text: 'Has cerrado sesión correctamente',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        });
        
        router.push('/login');
      }
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
      localStorage.clear();
      router.push('/login');
    }
  };

  // ✅ OBTENER DATOS DEL USUARIO
  const getUserData = () => {
    return RolePermissions.getUsuario();
  };

  const userNombre = () => {
    const user = getUserData();
    return user.nombre || 'Usuario';
  };

  const userNombreCompleto = () => {
    const user = getUserData();
    return `${user.nombre || ''} ${user.apellido || ''}`.trim() || 'Usuario';
  };

  const userIniciales = () => {
    const user = getUserData();
    const nombre = user.nombre || '';
    const apellido = user.apellido || '';
    return `${nombre.charAt(0)}${apellido.charAt(0)}`.toUpperCase() || 'U';
  };

  return {
    // Permisos y acceso
    tienePermiso,
    tieneAcceso,
    
    // Jerarquía y roles
    esAdmin: esJefe, // Compatibilidad
    esJefe,
    esSuperHod,
    esHod,
    esStaff,
    puedeVerFaltas,
    getInfoJerarquia,
    
    // Gestión de módulos
    getModulos,
    getModuloSeleccionado,
    
    // Gestión de usuario
    logout,
    getUserData,
    userNombre,
    userNombreCompleto,
    userIniciales
  };
}