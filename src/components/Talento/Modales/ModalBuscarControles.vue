<!-- src/components/Talento/Modales/ModalBuscarControles.vue -->
<template>
  <div v-if="visible" class="fixed inset-0 z-50 overflow-y-auto">
    <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="cerrar"></div>
    
    <div class="fixed inset-0 z-10 overflow-y-auto">
      <div class="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
        <div class="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-5xl">
          <div class="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100 sm:mx-0 sm:h-10 sm:w-10">
                <svg class="h-6 w-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <div class="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
                <div class="flex justify-between items-center">
                  <h3 class="text-lg font-semibold leading-6 text-gray-900">
                    Buscar Controles Flash
                  </h3>
                  <button @click="cerrar" class="text-gray-400 hover:text-gray-500">
                    <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                
                <div class="mt-4">
                  <!-- Filtros -->
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label class="block text-sm font-medium text-gray-700">Fecha Desde</label>
                      <input
                        type="date"
                        v-model="filtros.fechaInicio"
                        class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-gray-700">Fecha Hasta</label>
                      <input
                        type="date"
                        v-model="filtros.fechaFin"
                        class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-gray-700">ID Control</label>
                      <input
                        type="number"
                        v-model="filtros.controlId"
                        placeholder="Ej: 123"
                        class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-gray-700">Estado</label>
                      <select
                        v-model="filtros.estado"
                        class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      >
                        <option value="">Todos</option>
                        <option value="ABIERTO">ABIERTO</option>
                        <option value="CERRADO">CERRADO</option>
                        <option value="ANULADO">ANULADO</option>
                      </select>
                    </div>
                  </div>
                  
                  <div class="flex justify-end space-x-2 mb-6">
                    <button
                      @click="limpiarFiltros"
                      class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                      Limpiar
                    </button>
                    <button
                      @click="buscar"
                      :disabled="buscando"
                      class="px-4 py-2 bg-indigo-600 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                    >
                      <svg v-if="buscando" class="animate-spin inline h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Buscar
                    </button>
                  </div>
                  
                  <!-- Resultados -->
                  <div v-if="resultados.controles && resultados.controles.length > 0">
                    <div class="flex justify-between items-center mb-3">
                      <h4 class="text-md font-medium text-gray-900">
                        Resultados ({{ resultados.total }} controles encontrados)
                      </h4>
                    </div>
                    
                    <div class="overflow-x-auto max-h-96">
                      <table class="min-w-full divide-y divide-gray-200">
                        <thead class="bg-gray-50 sticky top-0">
                          <tr>
                            <th class="px-4 py-2 text-left text-xs font-medium text-gray-500">ID</th>
                            <th class="px-4 py-2 text-left text-xs font-medium text-gray-500">Fecha</th>
                            <th class="px-4 py-2 text-left text-xs font-medium text-gray-500">Estado</th>
                            <th class="px-4 py-2 text-left text-xs font-medium text-gray-500">Creado por</th>
                            <th class="px-4 py-2 text-left text-xs font-medium text-gray-500" colspan="3">Acciones</th>
                           </tr>
                        </thead>
                        <tbody class="bg-white divide-y divide-gray-200">
                          <tr v-for="control in resultados.controles" :key="control.id" class="hover:bg-gray-50">
                            <td class="px-4 py-2 text-sm text-gray-900">#{{ control.id }}</td>
                            <td class="px-4 py-2 text-sm text-gray-500">{{ formatFecha(control.fecha_creacion) }}</td>
                            <td class="px-4 py-2">
                              <span :class="getEstadoClass(control.estado)" class="px-2 py-1 text-xs font-semibold rounded-full">
                                {{ control.estado }}
                              </span>
                            </td>
                            <td class="px-4 py-2 text-sm text-gray-500">{{ control.creado_por_nombre }}</td>
                            <td class="px-4 py-2">
                              <button
                                @click="verControl(control)"
                                class="text-blue-600 hover:text-blue-800 mr-2"
                                title="Ver detalles"
                              >
                                👁️ Ver
                              </button>
                            </td>
                            <td class="px-4 py-2">
                              <button
                                v-if="control.estado === 'ABIERTO'"
                                @click="gestionarControl(control)"
                                class="text-green-600 hover:text-green-800 mr-2"
                                title="Gestionar control"
                              >
                                ⚙️ Gestionar
                              </button>
                            </td>
                            <td class="px-4 py-2 whitespace-nowrap">
                              <button
                                @click="exportarExcel(control.id)"
                                class="text-green-600 hover:text-green-800 mr-2"
                                title="Exportar a Excel"
                              >
                                📊 Excel
                              </button>
                              <button
                                @click="exportarPDF(control.id)"
                                class="text-red-600 hover:text-red-800"
                                title="Exportar a PDF"
                              >
                                📄 PDF
                              </button>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                  
                  <div v-else-if="buscado && resultados.controles && resultados.controles.length === 0" class="text-center py-8">
                    <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p class="text-gray-500 mt-2">No se encontraron controles con los filtros seleccionados</p>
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
  name: 'ModalBuscarControles',
  props: {
    visible: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      filtros: {
        fechaInicio: '',
        fechaFin: '',
        controlId: '',
        estado: ''
      },
      resultados: {
        controles: [],
        total: 0
      },
      buscando: false,
      buscado: false,
      exportando: false
    }
  },
  methods: {
    async buscar() {
      this.buscando = true
      this.buscado = true
      
      try {
        const filtros = {}
        if (this.filtros.fechaInicio) filtros.fechaInicio = this.filtros.fechaInicio
        if (this.filtros.fechaFin) filtros.fechaFin = this.filtros.fechaFin
        if (this.filtros.controlId) filtros.controlId = parseInt(this.filtros.controlId)
        if (this.filtros.estado) filtros.estado = this.filtros.estado
        
        const result = await sqliteApi.buscarControles(filtros)
        this.resultados = result
        
        if (result.controles.length === 0) {
          Swal.fire({
            title: 'Sin resultados',
            text: 'No se encontraron controles con los filtros seleccionados',
            icon: 'info',
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 2000
          })
        }
      } catch (error) {
        console.error('Error en búsqueda:', error)
        Swal.fire({
          title: 'Error',
          text: 'Error al buscar controles',
          icon: 'error',
          confirmButtonText: 'Aceptar'
        })
      } finally {
        this.buscando = false
      }
    },
    
    limpiarFiltros() {
      this.filtros = {
        fechaInicio: '',
        fechaFin: '',
        controlId: '',
        estado: ''
      }
      this.resultados = { controles: [], total: 0 }
      this.buscado = false
    },
    
    async exportarExcel(idControl) {
      const toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true
      })
      
      toast.fire({
        icon: 'info',
        title: 'Generando Excel...'
      })
      
      try {
        await sqliteApi.exportarControlExcel(idControl)
        toast.fire({
          icon: 'success',
          title: `Control #${idControl} exportado a Excel`
        })
      } catch (error) {
        console.error('Error exportando a Excel:', error)
        Swal.fire({
          title: 'Error',
          text: 'No se pudo exportar el control a Excel',
          icon: 'error',
          confirmButtonText: 'Aceptar'
        })
      }
    },
    
    async exportarPDF(idControl) {
      const toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true
      })
      
      toast.fire({
        icon: 'info',
        title: 'Generando PDF...'
      })
      
      try {
        await sqliteApi.exportarControlPDF(idControl)
        toast.fire({
          icon: 'success',
          title: `Control #${idControl} exportado a PDF`
        })
      } catch (error) {
        console.error('Error exportando a PDF:', error)
        Swal.fire({
          title: 'Error',
          text: 'No se pudo exportar el control a PDF',
          icon: 'error',
          confirmButtonText: 'Aceptar'
        })
      }
    },
    
    verControl(control) {
      this.$emit('ver-control', control)
      this.cerrar()
    },
    
    gestionarControl(control) {
      this.$emit('gestionar-control', control)
      this.cerrar()
    },
    
    formatFecha(fecha) {
      if (!fecha) return ''
      const date = new Date(fecha)
      return date.toLocaleString('es-EC', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    },
    
    getEstadoClass(estado) {
      const clases = {
        ABIERTO: 'bg-green-100 text-green-800',
        CERRADO: 'bg-gray-100 text-gray-800',
        ANULADO: 'bg-red-100 text-red-800'
      }
      return clases[estado] || 'bg-gray-100 text-gray-800'
    },
    
    cerrar() {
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