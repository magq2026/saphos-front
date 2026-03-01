<!-- src/components/SesionesActivas.vue -->
<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-xl font-bold text-gray-800">Sesiones Activas</h2>
      <button 
        @click="cerrarTodasLasSesiones"
        class="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition-colors"
        :disabled="cerrandoSesiones"
      >
        {{ cerrandoSesiones ? 'Cerrando...' : 'Cerrar Todas las Sesiones' }}
      </button>
    </div>

    <div class="bg-white rounded-lg shadow overflow-hidden">
      <div class="grid grid-cols-1 divide-y">
        <div 
          v-for="sesion in sesiones" 
          :key="sesion.token"
          class="p-4 hover:bg-gray-50"
          :class="{
            'bg-blue-50': esSesionActual(sesion.token)
          }"
        >
          <div class="flex justify-between items-start">
            <div>
              <p class="font-medium">{{ sesion.dispositivo.navegador }}</p>
              <p class="text-sm text-gray-600">IP: {{ sesion.ip || 'Desconocida' }}</p>
              <p class="text-sm text-gray-600">
                Última actividad: {{ formatFecha(sesion.ultima_actividad) }}
              </p>
              <p class="text-sm text-gray-600">
                Iniciada: {{ formatFecha(sesion.inicio) }}
              </p>
            </div>
            
            <div class="flex items-center space-x-2">
              <span 
                v-if="esSesionActual(sesion.token)"
                class="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full"
              >
                Sesión Actual
              </span>
              
              <button 
                v-if="!esSesionActual(sesion.token)"
                @click="cerrarSesion(sesion.token)"
                class="text-red-500 hover:text-red-700 text-sm"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <div v-if="sesiones.length === 0" class="p-8 text-center text-gray-500">
        No hay sesiones activas
      </div>
    </div>
  </div>
</template>

<script>
import apiTelegram from '@/services/apiTelegram';
import Swal from 'sweetalert2';

export default {
  name: 'SesionesActivas',
  data() {
    return {
      sesiones: [],
      cargando: false,
      cerrandoSesiones: false
    };
  },
  computed: {
    emplId() {
      return localStorage.getItem('empl_id');
    },
    tokenActual() {
      return localStorage.getItem('user_token');
    }
  },
  async mounted() {
    await this.cargarSesiones();
  },
  methods: {
    async cargarSesiones() {
      this.cargando = true;
      try {
        const response = await apiTelegram.get(`/api/auth/sesiones-activas/${this.emplId}`);
        if (response.data.success) {
          this.sesiones = response.data.sesiones.map(sesion => ({
            ...sesion,
            dispositivo: typeof sesion.dispositivo === 'string' 
              ? JSON.parse(sesion.dispositivo) 
              : sesion.dispositivo
          }));
        }
      } catch (error) {
        console.error('Error cargando sesiones:', error);
        Swal.fire('Error', 'No se pudieron cargar las sesiones', 'error');
      } finally {
        this.cargando = false;
      }
    },

    esSesionActual(token) {
      return token === this.tokenActual;
    },

    async cerrarSesion(token) {
      const result = await Swal.fire({
        title: '¿Cerrar sesión?',
        text: 'Esta sesión se cerrará en el dispositivo remoto',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, cerrar',
        cancelButtonText: 'Cancelar'
      });

      if (result.isConfirmed) {
        try {
          await apiTelegram.post('/api/auth/cerrar-sesion-remota', {
            empl_id: this.emplId,
            token_sesion: token
          });
          
          Swal.fire('Éxito', 'Sesión cerrada remotamente', 'success');
          await this.cargarSesiones();
        } catch (error) {
          Swal.fire('Error', 'No se pudo cerrar la sesión', 'error');
        }
      }
    },

    async cerrarTodasLasSesiones() {
      const result = await Swal.fire({
        title: '¿Cerrar todas las sesiones?',
        text: 'Se cerrarán todas las sesiones excepto la actual. Esto desconectará todos tus otros dispositivos.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        confirmButtonText: 'Sí, cerrar todas',
        cancelButtonText: 'Cancelar'
      });

      if (result.isConfirmed) {
        this.cerrandoSesiones = true;
        try {
          const response = await apiTelegram.post('/api/auth/cerrar-sesiones-remotas', {
            empl_id: this.emplId,
            token_actual: this.tokenActual
          });

          if (response.data.success) {
            Swal.fire(
              'Éxito', 
              `Se cerraron ${response.data.sesiones_cerradas} sesiones remotas`, 
              'success'
            );
            await this.cargarSesiones();
          }
        } catch (error) {
          Swal.fire('Error', 'No se pudieron cerrar las sesiones', 'error');
        } finally {
          this.cerrandoSesiones = false;
        }
      }
    },

    formatFecha(fechaString) {
      return new Date(fechaString).toLocaleString('es-ES');
    }
  }
};
</script>