<!-- views/DashboardView.vue -->
<template>
  <div class="min-h-screen bg-gray-50 p-6">
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="mb-8">
        <UserInfoBadge />
      </div>

      <!-- Módulos disponibles -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div 
          v-for="modulo in modulosDisponibles" 
          :key="modulo.id"
          @click="seleccionarModulo(modulo)"
          class="bg-white p-6 rounded-lg shadow-md border border-gray-200 cursor-pointer hover:shadow-lg transition-shadow duration-200"
          :class="{
            'border-blue-500 border-2': moduloActual?.id === modulo.id
          }"
        >
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-lg font-semibold text-gray-900">{{ modulo.nombre }}</h3>
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium" 
                  :class="getRoleBadgeClass(modulo.role)">
              {{ modulo.role }}
            </span>
          </div>
          <p class="text-sm text-gray-600 mb-4">
            {{ getModuloDescription(modulo.nombre) }}
          </p>
          <div class="flex justify-between items-center">
            <span class="text-xs text-gray-500">
              {{ getAccionesDisponibles(modulo.role).join(', ') }}
            </span>
            <button 
              v-if="moduloActual?.id !== modulo.id"
              class="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              Seleccionar
            </button>
            <span v-else class="text-green-600 text-sm font-medium">
              ✅ Activo
            </span>
          </div>
        </div>
      </div>

      <!-- Acciones rápidas según permisos -->
      <div class="bg-white rounded-lg shadow-md p-6">
        <h3 class="text-lg font-semibold mb-4 text-gray-900">Acciones Rápidas</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <PermissionGuard action="leer" resource="reportes">
            <template #default>
              <button class="p-4 bg-blue-50 rounded-lg text-blue-700 hover:bg-blue-100 transition-colors">
                📊 Ver Reportes
              </button>
            </template>
          </PermissionGuard>

          <PermissionGuard action="gestionar_usuarios">
            <template #default>
              <button class="p-4 bg-green-50 rounded-lg text-green-700 hover:bg-green-100 transition-colors">
                👥 Gestionar Usuarios
              </button>
            </template>
          </PermissionGuard>

          <PermissionGuard action="crear" resource="documentos">
            <template #default>
              <button class="p-4 bg-purple-50 rounded-lg text-purple-700 hover:bg-purple-100 transition-colors">
                📝 Crear Documento
              </button>
            </template>
          </PermissionGuard>

          <PermissionGuard action="gestionar_equipo">
            <template #default>
              <button class="p-4 bg-orange-50 rounded-lg text-orange-700 hover:bg-orange-100 transition-colors">
                🎯 Gestionar Equipo
              </button>
            </template>
          </PermissionGuard>
        </div>
      </div>

      <!-- Información de debug (solo desarrollo) -->
      <div v-if="isDevelopment" class="mt-8 p-4 bg-gray-100 rounded-lg">
        <details>
          <summary class="cursor-pointer font-mono text-sm">🔧 Debug Info</summary>
          <pre class="text-xs mt-2">{{ debugInfo }}</pre>
        </details>
      </div>
    </div>
  </div>
</template>

<script>
import { usePermissions } from '@/composables/usePermissions';
import UserInfoBadge from '@/components/UserInfoBadge.vue';
import PermissionGuard from '@/components/PermissionGuard.vue';

export default {
  name: 'DashboardView',
  components: {
    UserInfoBadge,
    PermissionGuard
  },
  setup() {
    const { getModulos, esAdmin, esJefe } = usePermissions();
    
    return {
      modulosDisponibles: getModulos(),
      esAdmin,
      esJefe
    };
  },
  data() {
    return {
      moduloActual: null,
      isDevelopment: process.env.NODE_ENV === 'development'
    };
  },
  computed: {
    debugInfo() {
      return JSON.stringify({
        usuario: this.$store?.state?.user || 'No Vuex',
        permisos: this.$perms?.getDebugInfo?.() || 'No perms service'
      }, null, 2);
    }
  },
  created() {
    this.moduloActual = JSON.parse(localStorage.getItem('modulo_seleccionado') || 'null');
  },
  methods: {
    seleccionarModulo(modulo) {
      localStorage.setItem("modulo_seleccionado", JSON.stringify(modulo));
      this.moduloActual = modulo;
      
      // Recargar para aplicar nuevos permisos
      setTimeout(() => {
        window.location.reload();
      }, 300);
    },
    getRoleBadgeClass(role) {
      const classes = {
        'ADMIN': 'bg-red-100 text-red-800',
        'HOD': 'bg-blue-100 text-blue-800',
        'USER': 'bg-gray-100 text-gray-800'
      };
      return classes[role] || 'bg-gray-100 text-gray-800';
    },
    getModuloDescription(nombre) {
      const descriptions = {
        'TALENTO HUMANO': 'Gestión de personal, nómina y recursos humanos',
        'SISTEMA': 'Configuración y administración del sistema',
        'TTHH ENFERMERIA': 'Gestión de talento humano para enfermería',
        'GESTION DE RED': 'Administración de red y conectividad',
        'PLANIFICACION': 'Planificación estratégica y proyectos'
      };
      return descriptions[nombre] || 'Módulo del sistema';
    },
    getAccionesDisponibles(role) {
      const acciones = {
        'ADMIN': ['Crear', 'Leer', 'Actualizar', 'Eliminar'],
        'HOD': ['Crear', 'Leer', 'Actualizar'],
        'USER': ['Leer']
      };
      return acciones[role] || ['Leer'];
    }
  }
};
</script>