<!-- src/components/Talento/Modales/ModalHistorialEmpleado.vue -->
<template>
  <div v-if="visible" class="fixed inset-0 z-50 overflow-y-auto">
    <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="cerrar"></div>
    
    <div class="fixed inset-0 z-10 overflow-y-auto">
      <div class="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
        <div class="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-4xl">
          <div class="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-purple-100 sm:mx-0 sm:h-10 sm:w-10">
                <svg class="h-6 w-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div class="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
                <div class="flex justify-between items-center">
                  <h3 class="text-lg font-semibold leading-6 text-gray-900">
                    Historial de Asistencia - Control Flash
                  </h3>
                  <button @click="cerrar" class="text-gray-400 hover:text-gray-500">
                    <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                
                <div class="mt-4">
                  <!-- Buscar por cédula -->
                  <div class="flex gap-2 mb-4">
                    <input
                      v-model="cedulaBuscar"
                      type="text"
                      placeholder="Ingrese cédula del empleado"
                      class="flex-1 rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500"
                      @keyup.enter="buscarHistorial"
                    />
                    <button
                      @click="buscarHistorial"
                      :disabled="cargando"
                      class="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50"
                    >
                      Buscar
                    </button>
                  </div>
                  
                  <!-- Información del empleado -->
                  <div v-if="empleado" class="bg-gray-50 p-4 rounded-lg mb-4">
                    <h4 class="font-semibold text-gray-900 mb-2">Información del Empleado</h4>
                    <div class="grid grid-cols-2 gap-2 text-sm">
                      <div><span class="text-gray-500">Nombre:</span> {{ empleado.nombre }} {{ empleado.apellido }}</div>
                      <div><span class="text-gray-500">Código:</span> {{ empleado.codigo_empleado }}</div>
                      <div><span class="text-gray-500">Departamento:</span> {{ empleado.departamento }}</div>
                      <div><span class="text-gray-500">Total registros:</span> {{ totalRegistros }}</div>
                    </div>
                  </div>
                  
                  <!-- Lista de registros -->
                  <div v-if="registros.length > 0" class="overflow-x-auto max-h-96">
                    <table class="min-w-full divide-y divide-gray-200">
                      <thead class="bg-gray-50 sticky top-0">
                        <tr>
                          <th class="px-4 py-2 text-left text-xs font-medium text-gray-500">Control #</th>
                          <th class="px-4 py-2 text-left text-xs font-medium text-gray-500">Fecha</th>
                          <th class="px-4 py-2 text-left text-xs font-medium text-gray-500">Hora</th>
                          <th class="px-4 py-2 text-left text-xs font-medium text-gray-500">Estado</th>
                          <th class="px-4 py-2 text-left text-xs font-medium text-gray-500">Registrado por</th>
                          <th class="px-4 py-2 text-left text-xs font-medium text-gray-500">Comentarios</th>
                        </tr>
                      </thead>
                      <tbody class="bg-white divide-y divide-gray-200">
                        <tr v-for="reg in registros" :key="reg.id" class="hover:bg-gray-50">
                          <td class="px-4 py-2 text-sm text-gray-900">#{{ reg.id_control }}<td>
                          <td class="px-4 py-2 text-sm text-gray-500">{{ formatFecha(reg.fecha_control) }}<td>
                          <td class="px-4 py-2 text-sm text-gray-500">{{ reg.hora_control || '--:--' }}<td>
                          <td class="px-4 py-2">
                            <span :class="reg.estado === 'PRESENTE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'" 
                                  class="px-2 py-1 text-xs font-semibold rounded-full">
                              {{ reg.estado }}
                            </span>
                          </td>
                          <td class="px-4 py-2 text-sm text-gray-500">{{ reg.controlador || '--' }}<td>
                          <td class="px-4 py-2 text-sm text-gray-500">{{ reg.comentarios || '--' }}<td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  
                  <div v-else-if="buscado && registros.length === 0" class="text-center py-8">
                    <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p class="text-gray-500 mt-2">No se encontraron registros para este empleado</p>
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
  </div>
</template>

<script>
import sqliteApi from '@/services/sqliteApi'
import Swal from 'sweetalert2'

export default {
  name: 'ModalHistorialEmpleado',
  props: {
    visible: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      cedulaBuscar: '',
      empleado: null,
      registros: [],
      totalRegistros: 0,
      cargando: false,
      buscado: false
    }
  },
  methods: {
    async buscarHistorial() {
      if (!this.cedulaBuscar || this.cedulaBuscar.length < 10) {
        Swal.fire({
          title: 'Cédula inválida',
          text: 'Ingrese una cédula válida (10 dígitos)',
          icon: 'warning',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 2000
        })
        return
      }
      
      this.cargando = true
      this.buscado = true
      
      try {
        const result = await sqliteApi.obtenerHistorialEmpleado(this.cedulaBuscar)
        
        if (result.empleado) {
          this.empleado = result.empleado
          this.registros = result.registros
          this.totalRegistros = result.total_registros
        } else {
          this.empleado = null
          this.registros = []
          this.totalRegistros = 0
          Swal.fire({
            title: 'Empleado no encontrado',
            text: `No se encontró un empleado con cédula ${this.cedulaBuscar}`,
            icon: 'info',
            confirmButtonText: 'Aceptar'
          })
        }
      } catch (error) {
        console.error('Error buscando historial:', error)
        Swal.fire({
          title: 'Error',
          text: 'Error al obtener el historial del empleado',
          icon: 'error',
          confirmButtonText: 'Aceptar'
        })
      } finally {
        this.cargando = false
      }
    },
    
    formatFecha(fecha) {
      if (!fecha) return ''
      const date = new Date(fecha)
      return date.toLocaleDateString('es-EC', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      })
    },
    
    cerrar() {
      this.$emit('close')
    }
  }
}
</script>