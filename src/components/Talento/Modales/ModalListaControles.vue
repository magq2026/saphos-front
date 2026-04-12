<!-- src/components/Talento/Modales/ModalListaControles.vue -->
<template>
  <div v-if="dialogVisible && control" class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
    <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="cerrar"></div>
    
    <div class="fixed inset-0 z-10 overflow-y-auto">
      <div class="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
        <div class="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-5xl">
          <div class="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full" :class="getColorBg(control.estado)">
                <svg class="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div class="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
                <div class="flex justify-between items-center">
                  <h3 class="text-lg font-semibold leading-6 text-gray-900">
                    Control Flash #{{ control.id }}
                    <span :class="getBadgeClass(control.estado)" class="ml-2 px-2 py-1 text-xs font-semibold rounded-full">
                      {{ control.estado }}
                    </span>
                  </h3>
                  <button @click="cerrar" class="text-gray-400 hover:text-gray-500">
                    <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                
                <div class="mt-4">
                  <!-- Mensaje de estado del control -->
                  <div :class="getAlertClass(control.estado)" class="rounded-md p-3 mb-4">
                    <div class="flex">
                      <div class="flex-shrink-0">
                        <svg v-if="control.estado === 'ABIERTO'" class="h-5 w-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        <svg v-else-if="control.estado === 'CERRADO'" class="h-5 w-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <svg v-else class="h-5 w-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                        </svg>
                      </div>
                      <div class="ml-3">
                        <p class="text-sm">
                          {{ getAlertMessage(control.estado) }}
                        </p>
                      </div>
                    </div>
                  </div>

                  <!-- Loading state para departamentos -->
                  <div v-if="cargandoDepartamentos" class="text-center py-8">
                    <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <p class="text-gray-500 mt-2">Cargando departamentos...</p>
                  </div>
                  
                  <!-- Lista de departamentos -->
                  <div v-else-if="departamentosControl.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    <div
                      v-for="depto in departamentosControl"
                      :key="depto.id"
                      class="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                    >
                      <div class="bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-3 border-b border-gray-200">
                        <div class="flex items-center justify-between">
                          <div class="flex items-center">
                            <svg class="h-5 w-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                            <h4 class="text-md font-semibold text-gray-900">
                              {{ depto.nombre }}
                            </h4>
                          </div>
                          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {{ depto.total_empleados }} empleados
                          </span>
                        </div>
                      </div>
                      
                      <div class="px-4 py-3 bg-white">
                        <div class="flex justify-between text-sm text-gray-600 mb-3">
                          <span>✅ Presentes: <span class="font-semibold text-green-600">{{ depto.presentes || 0 }}</span></span>
                          <span>❌ Ausentes: <span class="font-semibold text-red-600">{{ depto.ausentes || 0 }}</span></span>
                        </div>
                        
                        <button
                          v-if="control.estado === 'ABIERTO'"
                          @click="abrirControlPorDepartamento(depto)"
                          class="w-full inline-flex justify-center items-center px-4 py-2 bg-blue-600 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                        >
                          <svg class="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          INGRESAR A {{ depto.nombre }}
                        </button>
                        <button
                          v-else
                          disabled
                          class="w-full inline-flex justify-center items-center px-4 py-2 bg-gray-300 border border-transparent rounded-md shadow-sm text-sm font-medium text-gray-500 cursor-not-allowed"
                        >
                          CONTROL {{ control.estado }}
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <div v-else-if="!cargandoDepartamentos" class="text-center py-8">
                    <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    <p class="text-gray-500 mt-2">No hay departamentos disponibles para este control</p>
                    <p class="text-gray-400 text-sm">Los departamentos se cargan automáticamente al crear el control</p>
                  </div>

                  <!-- Resumen general del control -->
                  <div class="bg-gray-50 rounded-lg p-4 mt-4">
                    <h4 class="text-md font-medium text-gray-900 mb-3">Resumen General del Control</h4>
                    <div class="grid grid-cols-4 gap-4 text-center">
                      <div>
                        <div class="text-sm text-gray-500">Estado</div>
                        <div :class="getBadgeClass(control.estado)" class="inline-block px-2 py-1 text-xs font-semibold rounded-full mt-1">
                          {{ control.estado }}
                        </div>
                      </div>
                      <div>
                        <div class="text-sm text-gray-500">Presentes</div>
                        <div class="text-2xl font-bold text-green-600">{{ resumen.presentes }}</div>
                      </div>
                      <div>
                        <div class="text-sm text-gray-500">Ausentes</div>
                        <div class="text-2xl font-bold text-red-600">{{ resumen.ausentes }}</div>
                      </div>
                      <div>
                        <div class="text-sm text-gray-500">Total</div>
                        <div class="text-2xl font-bold text-gray-900">{{ resumen.total }}</div>
                      </div>
                    </div>
                    <div class="mt-3">
                      <div class="w-full bg-gray-200 rounded-full h-2">
                        <div class="bg-green-600 h-2 rounded-full" :style="{ width: porcentajePresentes + '%' }"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
            <button
              v-if="control.estado === 'ABIERTO'"
              type="button"
              @click="cerrarControl"
              class="inline-flex w-full justify-center rounded-md bg-yellow-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-yellow-500 sm:ml-3 sm:w-auto"
            >
              Cerrar Control
            </button>
            <button
              type="button"
              @click="anularControl"
              class="inline-flex w-full justify-center rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 sm:ml-3 sm:w-auto"
            >
              Anular Control
            </button>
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

    <!-- Modal para control por departamento específico -->
    <ModalDepartamentoEmpleados
      v-if="departamentoSeleccionado"
      :visible="modalDepartamentoEmpleados"
      :id-control="control.id"
      :departamento="departamentoSeleccionado"
      @close="modalDepartamentoEmpleados = false"
      @control-actualizado="actualizarDatos"
    />

  </div>
</template>

<script>
import sqliteApi from '@/services/sqliteApi'
import api from '@/services/apiLogin'
import ModalDepartamentoEmpleados from './ModalDepartamentoEmpleados.vue'
import Swal from 'sweetalert2'

export default {
  name: 'ModalListaControles',
  components: {
    ModalDepartamentoEmpleados
  },
  props: {
    value: {
      type: Boolean,
      default: false
    },
    control: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      departamentosControl: [],
      modalDepartamentoEmpleados: false,
      departamentoSeleccionado: null,
      resumen: {
        presentes: 0,
        ausentes: 0,
        total: 0
      },
      cargandoDepartamentos: false
    }
  },
  computed: {
    dialogVisible: {
      get() {
        return this.value
      },
      set(val) {
        this.$emit('input', val)
      }
    },
    porcentajePresentes() {
      if (this.resumen.total === 0) return 0
      return (this.resumen.presentes / this.resumen.total) * 100
    }
  },
  watch: {
    dialogVisible(val) {
      if (val && this.control) {
        this.cargarDepartamentosControl()
        this.cargarResumen()
      }
    }
  },
  methods: {
    async cargarDepartamentosControl() {
      if (!this.control) return
      
      this.cargandoDepartamentos = true
      try {
        console.log('🔍 Cargando departamentos para control #' + this.control.id)
        
        // Obtener departamentos seleccionados en el control
        const response = await api.get(`/api/control-flash/departamentos/${this.control.id}`)
        
        if (response.data && response.data.success) {
          this.departamentosControl = response.data.departamentos
          console.log(`✅ ${this.departamentosControl.length} departamentos cargados`)
        } else {
          console.warn('⚠️ No se pudieron cargar los departamentos')
          this.departamentosControl = []
        }
      } catch (error) {
        console.error('❌ Error al cargar departamentos del control:', error)
        this.departamentosControl = []
      } finally {
        this.cargandoDepartamentos = false
      }
    },
    
    async cargarResumen() {
      if (!this.control) return
      try {
        const detalles = await sqliteApi.obtenerDetallesPorControl(this.control.id)
        this.resumen.total = detalles.length
        this.resumen.presentes = detalles.filter(d => d.estado_empleado === 'PRESENTE').length
        this.resumen.ausentes = detalles.filter(d => d.estado_empleado === 'AUSENTE').length
        
        // Actualizar también los contadores por departamento
        if (this.departamentosControl.length > 0) {
          this.departamentosControl = this.departamentosControl.map(depto => {
            const empleadosDepto = detalles.filter(d => d.departamento_empleado === depto.nombre)
            return {
              ...depto,
              presentes: empleadosDepto.filter(e => e.estado_empleado === 'PRESENTE').length,
              ausentes: empleadosDepto.filter(e => e.estado_empleado === 'AUSENTE').length,
              total_empleados: empleadosDepto.length
            }
          })
        }
      } catch (error) {
        console.error('Error al cargar resumen:', error)
      }
    },
    
    abrirControlPorDepartamento(depto) {
      console.log('📂 Abriendo control para departamento:', depto.nombre)
      this.departamentoSeleccionado = depto
      this.modalDepartamentoEmpleados = true
    },
    
    // async cerrarControl() {
    //   const result = await Swal.fire({
    //     title: '¿Cerrar control?',
    //     text: '¿Está seguro de cerrar este control? No se podrán realizar más registros.',
    //     icon: 'warning',
    //     showCancelButton: true,
    //     confirmButtonText: 'Sí, cerrar',
    //     cancelButtonText: 'Cancelar'
    //   })
      
    //   if (result.isConfirmed) {
    //     try {
    //       await sqliteApi.actualizarEstadoControl(this.control.id, 'CERRADO')
    //       await Swal.fire({
    //         title: 'Control cerrado',
    //         text: 'Control cerrado exitosamente',
    //         icon: 'success',
    //         timer: 2000,
    //         showConfirmButton: false
    //       })
    //       this.$emit('control-actualizado')
    //       this.cerrar()
    //     } catch (error) {
    //       console.error('Error al cerrar control:', error)
    //       Swal.fire({
    //         title: 'Error',
    //         text: 'Error al cerrar el control',
    //         icon: 'error'
    //       })
    //     }
    //   }
    // },
    
    // async anularControl() {
    //   const result = await Swal.fire({
    //     title: '¿Anular control?',
    //     text: '¿Está seguro de anular este control? Esta acción no se puede deshacer.',
    //     icon: 'error',
    //     showCancelButton: true,
    //     confirmButtonText: 'Sí, anular',
    //     cancelButtonText: 'Cancelar'
    //   })
      
    //   if (result.isConfirmed) {
    //     try {
    //       await sqliteApi.actualizarEstadoControl(this.control.id, 'ANULADO')
    //       await Swal.fire({
    //         title: 'Control anulado',
    //         text: 'Control anulado exitosamente',
    //         icon: 'success',
    //         timer: 2000,
    //         showConfirmButton: false
    //       })
    //       this.$emit('control-actualizado')
    //       this.cerrar()
    //     } catch (error) {
    //       console.error('Error al anular control:', error)
    //       Swal.fire({
    //         title: 'Error',
    //         text: 'Error al anular el control',
    //         icon: 'error'
    //       })
    //     }
    //   }
    // },
    


    async cerrarControl() {
      const result = await Swal.fire({
        title: '⚠️ ¿Cerrar control?',
        html: `
          <div class="text-left">
            <p>¿Está seguro de cerrar este control?</p>
            <p class="text-sm text-red-500 mt-2">
              <strong>⚠️ Advertencia:</strong> No se podrán realizar más registros después de cerrar.
            </p>
            <p class="text-sm text-gray-500 mt-2">
              Control #${this.control.id}<br>
              Estado actual: <strong class="text-green-600">ABIERTO</strong>
            </p>
          </div>
        `,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: '✅ Sí, cerrar control',
        cancelButtonText: '❌ Cancelar',
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6'
      })
      
      if (result.isConfirmed) {
        const toast = Swal.mixin({
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 2000,
          timerProgressBar: true
        })
        
        toast.fire({
          icon: 'info',
          title: 'Cerrando control...'
        })
        
        try {
          await sqliteApi.actualizarEstadoControl(this.control.id, 'CERRADO')
          
          Swal.fire({
            title: '✅ Control Cerrado',
            html: `
              <div class="text-center">
                <p>Control #${this.control.id} cerrado exitosamente</p>
                <p class="text-sm text-gray-500 mt-2">
                  Resumen final: ${this.resumen.presentes} presentes / ${this.resumen.total} total
                </p>
              </div>
            `,
            icon: 'success',
            timer: 2500,
            showConfirmButton: false,
            timerProgressBar: true
          })
          
          this.$emit('control-actualizado')
          this.cerrar()
        } catch (error) {
          console.error('Error al cerrar control:', error)
          Swal.fire({
            title: '❌ Error',
            text: 'Error al cerrar el control',
            icon: 'error',
            confirmButtonText: 'Aceptar'
          })
        }
      }
    },

    async anularControl() {
      const result = await Swal.fire({
        title: '🚫 ¿Anular control?',
        html: `
          <div class="text-left">
            <p>¿Está seguro de anular este control?</p>
            <p class="text-sm text-red-500 font-bold mt-2">
              ⚠️ ¡ADVERTENCIA! Esta acción no se puede deshacer.
            </p>
            <p class="text-sm text-gray-500 mt-2">
              Control #${this.control.id}<br>
              Todos los registros de este control quedarán anulados.
            </p>
          </div>
        `,
        icon: 'error',
        showCancelButton: true,
        confirmButtonText: '⚠️ Sí, anular control',
        cancelButtonText: '❌ Cancelar',
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6'
      })
      
      if (result.isConfirmed) {
        const toast = Swal.mixin({
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 2000,
          timerProgressBar: true
        })
        
        toast.fire({
          icon: 'info',
          title: 'Anulando control...'
        })
        
        try {
          await sqliteApi.actualizarEstadoControl(this.control.id, 'ANULADO')
          
          Swal.fire({
            title: '✅ Control Anulado',
            text: `Control #${this.control.id} ha sido anulado exitosamente`,
            icon: 'success',
            timer: 2500,
            showConfirmButton: false,
            timerProgressBar: true
          })
          
          this.$emit('control-actualizado')
          this.cerrar()
        } catch (error) {
          console.error('Error al anular control:', error)
          Swal.fire({
            title: '❌ Error',
            text: 'Error al anular el control',
            icon: 'error',
            confirmButtonText: 'Aceptar'
          })
        }
      }
    },








    actualizarDatos() {
      this.cargarResumen()
      this.cargarDepartamentosControl()
      this.$emit('control-actualizado')
    },
    
    getColorBg(estado) {
      const colores = {
        ABIERTO: 'bg-green-100',
        CERRADO: 'bg-gray-100',
        ANULADO: 'bg-red-100'
      }
      return colores[estado] || 'bg-blue-100'
    },
    
    getBadgeClass(estado) {
      const colores = {
        ABIERTO: 'bg-green-100 text-green-800',
        CERRADO: 'bg-gray-100 text-gray-800',
        ANULADO: 'bg-red-100 text-red-800'
      }
      return colores[estado] || 'bg-blue-100 text-blue-800'
    },
    
    getAlertClass(estado) {
      const colores = {
        ABIERTO: 'bg-blue-50',
        CERRADO: 'bg-yellow-50',
        ANULADO: 'bg-red-50'
      }
      return colores[estado] || 'bg-gray-50'
    },
    
    getAlertMessage(estado) {
      const mensajes = {
        ABIERTO: 'Control abierto - Puede realizar el registro de asistencia por departamento',
        CERRADO: 'Control cerrado - No se pueden realizar más registros',
        ANULADO: 'Control anulado - No se pueden realizar registros'
      }
      return mensajes[estado] || 'Estado desconocido'
    },
    
    cerrar() {
      this.dialogVisible = false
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
</style>