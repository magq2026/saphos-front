<!-- src/components/Talento/ControlFlash.vue -->
<template>
  <div>
    <!-- Modal principal de Control Flash -->
    <div v-if="visible" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
      
      <div class="fixed inset-0 z-10 overflow-y-auto">
        <div class="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
          <div class="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-6xl">
            <!-- Header -->
            <div class="bg-gradient-to-r from-red-600 to-red-700 px-4 py-3 sm:px-6">
              <div class="flex items-center justify-between">
                <div class="flex items-center">
                  <svg class="h-6 w-6 text-white animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <h3 class="ml-2 text-lg font-medium text-white">Control Flash de Asistencia</h3>
                </div>
                <button @click="cerrar" class="text-white hover:text-gray-200 transition-colors">
                  <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <!-- Content -->
            <div class="bg-gray-50 px-4 py-4 sm:p-6">
              
              
              
              
              <div class="mb-4 text-right flex justify-end gap-2">
                <button
                  @click="abrirModalBuscar"
                  class="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  <svg class="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Buscar
                </button>
                
                <button
                  @click="testEndpoint"
                  class="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  <svg class="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  Probar API
                </button>
                
                <button
                  @click="abrirModalCrearControl"
                  :disabled="cargando"
                  class="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-all duration-200"
                >
                  <svg v-if="cargando" class="animate-spin h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <svg v-else class="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                  </svg>
                  Generar Nuevo Control
                </button>
              </div>
              
              <!-- Loading state -->
              <div v-if="cargando" class="text-center py-12">
                <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                <p class="text-gray-500 mt-4">Cargando controles...</p>
              </div>
              
              <!-- Lista de controles -->
              <div v-else-if="controlesRecientes.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div
                  v-for="control in controlesRecientes"
                  :key="control.id"
                  @click="control.estado === 'ABIERTO' && seleccionarControl(control)"
                  :class="[
                    'rounded-lg shadow-md overflow-hidden transition-all duration-300 transform hover:scale-105',
                    control.estado === 'ABIERTO' ? 'bg-gradient-to-r from-green-600 to-green-700 cursor-pointer hover:shadow-xl' : 
                    control.estado === 'CERRADO' ? 'bg-gradient-to-r from-gray-600 to-gray-700' : 'bg-gradient-to-r from-red-600 to-red-700',
                    control.estado !== 'ABIERTO' && 'opacity-75 cursor-not-allowed'
                  ]"
                >
                  <div class="px-4 py-3">
                    <div class="flex justify-between items-center">
                      <h4 class="text-lg font-bold text-white">Control #{{ control.id }}</h4>
                      <span :class="[
                        'px-2 py-1 text-xs font-semibold rounded-full animate-pulse',
                        control.estado === 'ABIERTO' ? 'bg-green-800 text-green-100' :
                        control.estado === 'CERRADO' ? 'bg-gray-800 text-gray-100' : 'bg-red-800 text-red-100'
                      ]">
                        {{ control.estado }}
                      </span>
                    </div>
                    <p class="text-sm text-white mt-1">
                      <svg class="inline h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {{ formatFecha(control.fecha_creacion) }}
                    </p>
                    <p class="text-sm text-white mt-1">
                      <svg class="inline h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      {{ control.creado_por_nombre }}
                    </p>
                    <div v-if="control.resumen" class="mt-2">
                      <div class="flex justify-between text-xs text-white">
                        <span>✅ Presentes: {{ control.resumen.presentes }}</span>
                        <span>📊 Total: {{ control.resumen.total }}</span>
                      </div>
                      <div class="mt-1 w-full bg-white bg-opacity-30 rounded-full h-2">
                        <div class="bg-green-300 h-2 rounded-full transition-all duration-500" :style="{ width: (control.resumen.presentes / control.resumen.total * 100) + '%' }"></div>
                      </div>
                    </div>
                  </div>
                  <div v-if="control.estado === 'ABIERTO'" class="bg-black bg-opacity-20 px-4 py-2 text-center">
                    <span class="text-sm text-white">Gestionar Control →</span>
                  </div>
                </div>
              </div>
              
              <div v-else class="text-center py-12">
                <svg class="mx-auto h-16 w-16 text-gray-400 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <p class="text-gray-500 mt-4">No hay controles flash disponibles.</p>
                <p class="text-gray-400 text-sm mt-1">Genere uno nuevo usando el botón superior.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modales hijos -->
    <ModalCrearControl
      :value="modalCrearControl"
      @input="modalCrearControl = $event"
      @control-creado="cargarControles"
    />
    
    <ModalListaControles
      v-if="controlSeleccionado"
      :value="modalListaControles"
      @input="modalListaControles = $event"
      :control="controlSeleccionado"
      @control-actualizado="cargarControles"
    />

    <ModalBuscarControles
      :visible="modalBuscar"
      @close="modalBuscar = false"
      @ver-control="verControl"
      @gestionar-control="seleccionarControl"
    />

  </div>
</template>

<script>
  import ModalCrearControl from '@/components/Talento/Modales/ModalCrearControl.vue'
  import ModalListaControles from '@/components/Talento/Modales/ModalListaControles.vue'
  import ModalBuscarControles from '@/components/Talento/Modales/ModalBuscarControles.vue'
  import sqliteApi from '@/services/sqliteApi'
  import api from '@/services/apiLogin'
  import Swal from 'sweetalert2'

  export default {
    name: 'ControlFlash',
    components: {
      ModalCrearControl,
      ModalListaControles,
      ModalBuscarControles
    },
    props: {
      visible: {
        type: Boolean,
        default: false
      }
    },
    data() {
      return {
        controlesRecientes: [],
        modalCrearControl: false,
        modalListaControles: false,
        modalBuscar: false,
        controlSeleccionado: null,
        cargando: false
      }
    },
    watch: {
      visible: {
        immediate: true,
        handler(val) {
          if (val) {
            this.cargarControles()
          }
        }
      },
      // modalBuscar(val) { console.log('🟢 modalBuscar cambió a:', val)}
    },
    methods: {
      async testEndpoint() {
        const toast = Swal.mixin({
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true
        })
        
        toast.fire({
          icon: 'info',
          title: 'Probando conexión...'
        })
        
        try {
          const response = await api.get('/api/control-flash/test')
          Swal.fire({
            title: '✅ Conexión Exitosa',
            html: `<pre class="text-left text-xs">${JSON.stringify(response.data, null, 2)}</pre>`,
            icon: 'success',
            confirmButtonText: 'Aceptar'
          })
        } catch (error) {
          Swal.fire({
            title: '❌ Error de Conexión',
            text: 'No se pudo conectar con el servidor',
            icon: 'error',
            confirmButtonText: 'Aceptar'
          })
        }
      },

      async cargarControles() {
        this.cargando = true
        const toast = Swal.mixin({
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 2000,
          timerProgressBar: true
        })
        
        try {
          const controles = await sqliteApi.obtenerControlesRecientes(5)
          
          if (!controles || controles.length === 0) {
            toast.fire({
              icon: 'info',
              title: 'No hay controles disponibles'
            })
            this.controlesRecientes = []
            return
          }
          
          for (let control of controles) {
            try {
              const estadisticas = await sqliteApi.obtenerEstadisticasControl(control.id)
              control.resumen = {
                total: estadisticas.total || 0,
                presentes: estadisticas.presentes || 0,
                ausentes: estadisticas.ausentes || 0
              }
            } catch (err) {
              // console.error(`Error cargando estadísticas del control ${control.id}:`, err)
              control.resumen = { total: 0, presentes: 0, ausentes: 0 }
            }
          }
          
          this.controlesRecientes = [...controles]
          
          toast.fire({
            icon: 'success',
            title: `${this.controlesRecientes.length} controles cargados`
          })
          
        } catch (error) {
          // console.error('Error al cargar controles:', error)
          Swal.fire({
            title: 'Error',
            text: 'No se pudieron cargar los controles flash',
            icon: 'error',
            confirmButtonText: 'Aceptar'
          })
        } finally {
          this.cargando = false
        }
      },
      
      abrirModalCrearControl() {
        this.modalCrearControl = true
      },

      // AGREGAR MODAL BUSCAR Y REPORTE
      abrirModalBuscar() {
        // console.log('🔍 Abriendo modal de búsqueda')
        // console.log('modalBuscar antes:', this.modalBuscar)
        this.modalBuscar = true
        // console.log('modalBuscar después:', this.modalBuscar)
      },

      verControl(control) {
        // Mostrar detalles del control en un modal
        this.seleccionarControl(control)
      },
      
      seleccionarControl(control) {
        this.controlSeleccionado = control
        this.modalListaControles = true
      },
      
      formatFecha(fecha) {
        if (!fecha) return ''
        try {
          const date = new Date(fecha)
          return date.toLocaleString('es-EC', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })
        } catch (e) {
          return fecha
        }
      },
      
      cerrar() {
        this.controlSeleccionado = null
        this.modalListaControles = false
        this.$emit('close')
      }

    }
  }
</script>

<style scoped>
  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  .animate-spin {
    animation: spin 1s linear infinite;
  }

  .animate-pulse {
    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }

  @keyframes pulse {
    0%, 100% {
      opacity: 1;
    }
    50% {
      opacity: 0.7;
    }
  }

  .animate-bounce {
    animation: bounce 1s infinite;
  }

  @keyframes bounce {
    0%, 100% {
      transform: translateY(-25%);
      animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
    }
    50% {
      transform: translateY(0);
      animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
  }
</style>