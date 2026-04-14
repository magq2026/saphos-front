<template>
  <div class="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
    <div class="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
      <!-- INFORMACIÓN DEL USUARIO -->
      <div class="mb-6 text-center">
        <h6 class="border-b text-indigo-600 pb-2">
          Bienvenido, <strong>{{ nombreCompleto }}</strong>
        </h6>
        <p class="text-sm text-gray-600 mt-2">
          {{ departamento }} • <span class="font-semibold">{{ rolNombre }}</span>
        </p>
        
        <div class="mt-2">
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium" :class="rolBadgeClass">
            {{ rolNombre }}
          </span>
        </div>
      </div>

      <!-- SELECCIÓN DE MÓDULO -->
      <h2 class="py-2 text-md font-bold mb-4 text-center border-b border-gray-300">
        Selecciona un Módulo
      </h2>
      
      <div class="grid grid-cols-1 gap-3">
        <!-- Módulo Sistema -->
        <button
          @click="seleccionarModulo({ codigo: 'SISTEMA', nombre: 'Sistema', ruta: '/sistema' })"
          class="w-full p-4 text-left border rounded-lg transition-colors duration-200 bg-slate-50 hover:bg-blue-600 hover:text-white"
        >
          <div class="flex justify-between items-center">
            <span class="font-bold">Sistema</span>
          </div>
          <small class="text-gray-500 text-xs mt-1 block">Reportes personales y dashboard</small>
        </button>
        
        <!-- Módulo Talento Humano -->
        <button
          @click="seleccionarModulo({ codigo: 'TTHH', nombre: 'Talento Humano', ruta: '/talento-humano' })"
          class="w-full p-4 text-left border rounded-lg transition-colors duration-200 bg-slate-50 hover:bg-blue-600 hover:text-white"
        >
          <div class="flex justify-between items-center">
            <span class="font-bold">Talento Humano</span>
          </div>
          <small class="text-gray-500 text-xs mt-1 block">Gestión de talento humano</small>
        </button>
      </div>

      <div class="mt-4 p-3 bg-blue-50 rounded-lg">
        <p class="text-blue-700 text-xs text-center">
          💡 <strong>Rol:</strong> {{ rolNombre }} (Nivel {{ rolNivel }})<br>
          <span class="text-blue-600">Seleccione el módulo al que desea acceder</span>
        </p>
      </div>
    </div>

    <button @click="logout" class="mt-6 px-6 py-2 text-sm text-red-600 hover:text-red-800 cursor-pointer border border-red-200 rounded-lg hover:bg-red-50">
      Cerrar Sesión
    </button>
  </div>
</template>

<script>
import Swal from 'sweetalert2'
import { useToast } from 'vue-toastification'
import authService from '@/services/authService'

export default {
  name: 'SeleccionarModulo',
  data() {
    return {
      infoUsuario: {
        nombre: '',
        apellido: '',
        rol_sistema: 'USER',
        rol_nivel: 1,
        modulos: []
      },
      toast: null,
      rolColors: {
        'SUPER_ADMIN': 'bg-purple-600',
        'ADMIN': 'bg-blue-600',
        'SUPERVISOR': 'bg-green-600',
        'HOD': 'bg-indigo-600',
        'SUPER_HOD': 'bg-teal-600',
        'STAFF': 'bg-yellow-600',
        'USER': 'bg-gray-500'
      }
    };
  },

  computed: {
    nombreCompleto() {
      return `${this.infoUsuario.nombre || ''} ${this.infoUsuario.apellido || ''}`.trim() || 'Usuario';
    },
    departamento() {
      return this.infoUsuario.departamento || 'Sin departamento';
    },
    rolNombre() {
      return this.infoUsuario.rol_sistema || 'USER';
    },
    rolNivel() {
      return this.infoUsuario.rol_nivel || 1;
    },
    rolBadgeClass() {
      return this.rolColors[this.rolNombre] || 'bg-gray-500';
    }
  },

  async created() {
    this.toast = useToast();
    await this.cargarUsuario();
  },

  methods: {
    async cargarUsuario() {
      try {
        const userStr = localStorage.getItem('auth_user');
        const token = localStorage.getItem('auth_token');
        
        if (!userStr || !token) {
          this.$router.push('/');
          return;
        }
        
        const user = JSON.parse(userStr);
        this.infoUsuario = {
          nombre: user.nombre || '',
          apellido: user.apellido || '',
          cedula: user.cedula || '',
          correo: user.correo || '',
          departamento: user.departamento || 'Sin departamento',
          rol_sistema: user.rol_sistema || 'USER',
          rol_nivel: user.rol_nivel || 1,
          modulos: user.modulos || []
        };
        
        console.log('Usuario cargado:', this.infoUsuario.rol_sistema);
        
      } catch (error) {
        console.error('Error cargando usuario:', error);
        this.$router.push('/');
      }
    },
    
    async seleccionarModulo(modulo) {
      console.log('Seleccionando modulo:', modulo);
      localStorage.setItem('modulo_seleccionado', JSON.stringify(modulo));
      this.toast.success(`Accediendo a ${modulo.nombre}`);
      
      // Cargar permisos para el módulo seleccionado
      try {
        await this.cargarPermisosModulo(modulo);
        this.$router.push(modulo.ruta);
      } catch (error) {
        console.error('Error cargando permisos:', error);
        this.toast.warning('Permisos no cargados, algunas funciones pueden no estar disponibles');
        this.$router.push(modulo.ruta);
      }
    },

    async cargarPermisosModulo(modulo) {
      try {
        console.log('Cargando permisos para módulo:', modulo.nombre);
        
        // CORREGIDO: Usar modulo.codigo en lugar de moduloCodigo
        const response = await authService.verificarPermisos(modulo.codigo);
        console.log('Verificar permisos response:', response);
        
        const resultado = await authService.cargarPermisosUsuario(modulo.codigo);
        
        if (resultado.success) {
          console.log('Permisos cargados:', resultado.permisos);
          this.toast.success('Permisos cargados correctamente');
        } else {
          console.warn('No se pudieron cargar permisos:', resultado.error);
          this.toast.warning('No se pudieron cargar permisos del módulo');
        }
      } catch (error) {
        console.error('Error cargando permisos:', error);
        throw error;
      }
    },

    async logout() {
      const result = await Swal.fire({
        title: '¿Cerrar sesión?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí',
        cancelButtonText: 'No'
      });
      
      if (result.isConfirmed) {
        await authService.logout();
        localStorage.removeItem('modulo_seleccionado');
        this.$router.push('/');
        this.toast.success('Sesión cerrada');
      }
    }
  }
};
</script>