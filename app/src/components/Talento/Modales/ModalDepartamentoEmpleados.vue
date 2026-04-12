<!-- src/components/Talento/Modales/ModalDepartamentoEmpleados.vue -->
<template>
  <div v-if="visible" class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
    <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="cerrar"></div>
    
    <div class="fixed inset-0 z-10 overflow-y-auto">
      <div class="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
        <div class="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-4xl">
          <div class="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100 sm:mx-0 sm:h-10 sm:w-10">
                <svg class="h-6 w-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div class="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
                <div class="flex justify-between items-center">
                  <h3 class="text-lg font-semibold leading-6 text-gray-900">
                    {{ departamento.nombre }}
                    <span class="ml-2 text-sm font-normal text-gray-500">
                      Control #{{ idControl }}
                    </span>
                  </h3>
                  <button @click="cerrar" class="text-gray-400 hover:text-gray-500">
                    <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                
                <div class="mt-4">
                  <!-- Loading state -->
                  <div v-if="cargando" class="text-center py-8">
                    <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    <p class="text-gray-500 mt-2">Cargando empleados...</p>
                  </div>
                  
                  <!-- Tabla de empleados -->
                  <div v-else-if="empleados.length > 0" class="overflow-x-auto max-h-[60vh] overflow-y-auto">
                    <table class="min-w-full divide-y divide-gray-200">
                      <thead class="bg-gray-50 sticky top-0">
                        <tr>
                          <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cédula</th>
                          <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                          <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cargo</th>
                          <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Horario</th>
                          <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                          <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                        </tr>
                      </thead>
                      <tbody class="bg-white divide-y divide-gray-200">
                        <tr v-for="empleado in empleados" :key="empleado.id" class="hover:bg-gray-50 transition-colors">
                          <td class="px-4 py-3 text-sm font-mono text-gray-900">{{ empleado.cedula_empleado }}</td>
                          <td class="px-4 py-3 text-sm text-gray-900">{{ empleado.nombres_empleado }}</td>
                          <td class="px-4 py-3 text-sm text-gray-500">{{ empleado.cargo_empleado || 'No especificado' }}</td>
                          <td class="px-4 py-3 text-sm text-gray-500">
                            <span v-if="empleado.codigo_horario" class="font-mono">
                              {{ empleado.codigo_horario }}
                            </span>
                            <span v-else class="text-gray-400">Sin horario</span>
                          </td>
                          <td class="px-4 py-3">
                            <span :class="empleado.estado_empleado === 'PRESENTE' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-gray-100 text-gray-800'"
                              class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full">
                              {{ empleado.estado_empleado === 'PRESENTE' ? 'PRESENTE' : 'AUSENTE' }}
                            </span>
                          </td>
                          <td class="px-4 py-3">
                            <button
                              v-if="empleado.estado_empleado === 'AUSENTE'"
                              @click="registrarAsistencia(empleado)"
                              class="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                            >
                              <svg class="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              REGISTRAR
                            </button>
                            <button
                              v-else
                              disabled
                              class="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-gray-500 bg-gray-100 cursor-not-allowed"
                            >
                              <svg class="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                              </svg>
                              YA REGISTRADO
                            </button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  
                  <div v-else class="text-center py-8">
                    <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <p class="text-gray-500 mt-2">No hay empleados registrados en este departamento para el control</p>
                    <p class="text-gray-400 text-sm">Los empleados se cargan automáticamente al crear el control</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
            <button
              type="button"
              @click="cerrar"
              class="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>

    <ModalRegistroCedula
      :visible="modalCedula"
      :id-control="idControl"
      :empleado="empleadoSeleccionado"
      @close="modalCedula = false"
      @registro-completado="actualizarLista"
    />
  </div>
</template>

<script>
import sqliteApi from '@/services/sqliteApi'
import ModalRegistroCedula from './ModalRegistroCedula.vue'
import Swal from 'sweetalert2'

export default {
  name: 'ModalDepartamentoEmpleados',
  components: {
    ModalRegistroCedula
  },
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    idControl: {
      type: Number,
      required: true
    },
    departamento: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      empleados: [],
      modalCedula: false,
      empleadoSeleccionado: null,
      cargando: false,
      datosCargados: false
    }
  },
  watch: {
    // Cuando el modal se abre, cargar datos
    visible: {
      immediate: true,
      handler(val) {
        if (val && !this.datosCargados) {
          console.log('🔓 ModalDepartamentoEmpleados abierto, cargando empleados...')
          this.cargarEmpleadosPorDepartamento()
        }
      }
    }
  },
  methods: {
    async cargarEmpleadosPorDepartamento() {
      this.cargando = true
      this.datosCargados = false
      try {
        console.log(`🔍 Cargando empleados del departamento ${this.departamento.nombre} para control #${this.idControl}`)
        
        const detalles = await sqliteApi.obtenerDetallesPorControl(this.idControl)
        console.log(`📋 Total detalles obtenidos: ${detalles.length}`)
        
        // Filtrar empleados por departamento
        this.empleados = detalles.filter(d => d.departamento_empleado === this.departamento.nombre)
        
        console.log(`✅ ${this.empleados.length} empleados cargados para ${this.departamento.nombre}`)
        this.datosCargados = true
        
      } catch (error) {
        console.error('❌ Error al cargar empleados:', error)
        Swal.fire({
          title: 'Error',
          text: 'Error al cargar los empleados del departamento',
          icon: 'error'
        })
        this.empleados = []
      } finally {
        this.cargando = false
      }
    },
    
    registrarAsistencia(empleado) {
      console.log('📝 Registrar asistencia para:', empleado.nombres_empleado)
      this.empleadoSeleccionado = empleado
      this.modalCedula = true
    },
    
    actualizarLista() {
      console.log('🔄 Actualizando lista después de registro...')
      this.datosCargados = false
      this.cargarEmpleadosPorDepartamento()
      this.$emit('control-actualizado')
    },
    
    cerrar() {
      this.datosCargados = false
      this.$emit('close')
    }
  }
}
</script>

<style scoped>
.sticky {
  position: sticky;
  top: 0;
  z-index: 10;
}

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
</style>