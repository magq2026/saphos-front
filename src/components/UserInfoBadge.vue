<!-- components/UserInfoBadge.vue -->
<template>
  <div class="user-info-badge flex items-center space-x-3 p-3 bg-white rounded-lg border border-gray-200">
    <!-- Avatar -->
    <div class="flex-shrink-0">
      <div class="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
        <span class="text-indigo-600 font-bold text-sm">
          {{ userInitials }}
        </span>
      </div>
    </div>
    
    <!-- Información -->
    <div class="flex-1 min-w-0">
      <p class="text-sm font-medium text-gray-900 truncate">
        {{ user.nombre }} {{ user.apellido }}
      </p>
      <div class="flex items-center space-x-2 mt-1">
        <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" 
              :class="roleBadgeClass">
          {{ user.rol_sistema }}
        </span>
        <span class="text-xs text-gray-500 truncate">
          {{ user.departamento }}
        </span>
      </div>
    </div>

    <!-- Módulo actual -->
    <div v-if="moduloActual" class="flex-shrink-0 text-right">
      <p class="text-xs text-gray-500">Módulo actual</p>
      <p class="text-sm font-medium text-gray-900">{{ moduloActual.nombre }}</p>
    </div>
  </div>
</template>

<script>
import { RolePermissions } from '@/utils/rolePermissions';

export default {
  name: 'UserInfoBadge',
  computed: {
    user() {
      return RolePermissions.getUsuario();
    },
    moduloActual() {
      return RolePermissions.getModuloSeleccionado();
    },
    userInitials() {
      const { nombre = '', apellido = '' } = this.user;
      return (nombre.charAt(0) + apellido.charAt(0)).toUpperCase();
    },
    roleBadgeClass() {
      const role = this.user.rol_sistema;
      const classes = {
        'ADMIN': 'bg-red-100 text-red-800',
        'SHOD': 'bg-purple-100 text-purple-800',
        'HOD': 'bg-blue-100 text-blue-800',
        'USER': 'bg-gray-100 text-gray-800'
      };
      return classes[role] || 'bg-gray-100 text-gray-800';
    }
  }
};
</script>