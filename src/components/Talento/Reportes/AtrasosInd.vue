<!-- src/components/Reportes/AtrasosHosp.vue -->
<template>
  <div class="container mx-auto p-4">
    <!-- Loader global -->
    <div v-if="cargandoGlobal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded-lg shadow-xl flex flex-col items-center">
        <div class="loader-spinner mb-4"></div>
        <p class="text-gray-700 font-semibold">Generando reporte hospitalario...</p>
      </div>
    </div>

    <!-- Header con filtros -->
    <div class="bg-white rounded-lg shadow-md p-6 mb-6">
      <div class="flex items-center mb-4">
        <div class="p-3 bg-blue-600 rounded-lg mr-4">
          <svg class="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        </div>
        <div>
          <h1 class="text-2xl font-bold text-gray-800">Reporte Hospitalario de Atrasos</h1>
          <p class="text-gray-600">Consolidado de atrasos por departamento en el período seleccionado</p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Fecha Inicio</label>
          <input
            type="date"
            v-model="fechaInicio"
            class="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Fecha Fin</label>
          <input
            type="date"
            v-model="fechaFin"
            class="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div class="flex items-end">
          <button
            @click="generarReporte"
            :disabled="!fechaInicio || !fechaFin || generandoReporte"
            class="w-full p-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
          >
            <svg v-if="generandoReporte" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {{ generandoReporte ? 'Generando...' : 'Generar Reporte' }}
          </button>
        </div>

        <div class="flex items-end">
          <button
            v-if="datosReporte"
            @click="exportarPDF"
            :disabled="generandoPDF"
            class="w-full p-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
          >
            <svg v-if="generandoPDF" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {{ generandoPDF ? 'Exportando...' : '📄 Exportar PDF' }}
          </button>
        </div>
      </div>

      <div v-if="fechaInicio && fechaFin" class="mt-2 text-sm text-gray-600 text-right">
        Período: Del {{ formatFecha(fechaInicio) }} al {{ formatFecha(fechaFin) }}
        <span class="text-blue-600 font-semibold ml-2">({{ diasPeriodo }} días)</span>
      </div>
    </div>

    <!-- Resumen General del Hospital -->
    <div v-if="datosReporte" class="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg shadow-md p-6 mb-6 border border-blue-200">
      <h2 class="text-xl font-bold text-blue-800 mb-4 flex items-center">
        <svg class="h-6 w-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        Resumen General del Hospital
      </h2>
      
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="bg-white p-4 rounded-lg shadow-sm">
          <p class="text-sm text-gray-600">Total Departamentos</p>
          <p class="text-2xl font-bold text-gray-900">{{ datosReporte.resumen_hospital.total_departamentos }}</p>
          <p class="text-xs text-green-600">{{ datosReporte.resumen_hospital.departamentos_con_atrasos }} con atrasos</p>
        </div>

        <div class="bg-white p-4 rounded-lg shadow-sm">
          <p class="text-sm text-gray-600">Total Empleados</p>
          <p class="text-2xl font-bold text-gray-900">{{ datosReporte.resumen_hospital.total_empleados }}</p>
          <p class="text-xs text-orange-600">{{ datosReporte.resumen_hospital.empleados_con_atrasos }} con atrasos</p>
        </div>

        <div class="bg-white p-4 rounded-lg shadow-sm">
          <p class="text-sm text-gray-600">Total Atrasos</p>
          <p class="text-2xl font-bold text-red-600">{{ datosReporte.resumen_hospital.total_atrasos_formateado }}</p>
          <p class="text-xs text-gray-500">en el período</p>
        </div>

        <div class="bg-white p-4 rounded-lg shadow-sm">
          <p class="text-sm text-gray-600">Promedio por Empleado</p>
          <p class="text-2xl font-bold text-purple-600">{{ datosReporte.resumen_hospital.promedio_atraso_por_empleado }}</p>
          <p class="text-xs text-gray-500">de atraso</p>
        </div>
      </div>
    </div>

    <!-- Tabla de Departamentos -->
    <div v-if="datosReporte" class="bg-white rounded-lg shadow-md overflow-hidden">
      <div class="p-4 border-b border-gray-200 bg-gray-50">
        <h2 class="text-lg font-semibold text-gray-800">📊 Departamentos</h2>
      </div>

      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-100">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">#</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Departamento</th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">Total Empleados</th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">Con Atrasos</th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">%</th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">Total Atrasos</th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">Detalle</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="(depto, index) in datosReporte.departamentos" :key="depto.departamento.id" 
                :class="{'bg-red-50': depto.total_atrasos_minutos > 0, 'hover:bg-gray-50': true}">
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ index + 1 }}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">{{ depto.departamento.nombre }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-700">{{ depto.total_empleados }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-center">
                <span :class="depto.empleados_con_atrasos > 0 ? 'text-orange-600 font-medium' : 'text-gray-500'">
                  {{ depto.empleados_con_atrasos }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-center">
                <span v-if="depto.porcentaje_con_atrasos > 0" 
                      :class="{'text-green-600': depto.porcentaje_con_atrasos < 10,
                               'text-yellow-600': depto.porcentaje_con_atrasos >= 10 && depto.porcentaje_con_atrasos < 20,
                               'text-red-600': depto.porcentaje_con_atrasos >= 20}">
                  {{ depto.porcentaje_con_atrasos }}%
                </span>
                <span v-else class="text-gray-400">-</span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-center font-mono font-bold"
                  :class="depto.total_atrasos_minutos > 0 ? 'text-red-600' : 'text-gray-400'">
                {{ depto.total_atrasos_formateado }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-center">
                <button
                  @click="toggleDetalle(depto.departamento.id)"
                  class="text-blue-600 hover:text-blue-800"
                >
                  {{ deptoExpandido === depto.departamento.id ? '▼ Ocultar' : '▶ Ver' }}
                </button>
              </td>
            </tr>
            
            <!-- Fila de detalle (empleados) -->
            <tr v-if="deptoExpandido && datosReporte">
              <td colspan="7" class="px-6 py-4 bg-gray-50">
                <div class="p-4">
                  <h4 class="font-semibold text-gray-700 mb-3">Detalle de empleados con atrasos</h4>
                  <div class="overflow-x-auto">
                    <table class="min-w-full text-sm">
                      <thead>
                        <tr class="bg-gray-200">
                          <th class="px-3 py-2 text-left">Empleado</th>
                          <th class="px-3 py-2 text-left">Cédula</th>
                          <th class="px-3 py-2 text-left">Cargo</th>
                          <th class="px-3 py-2 text-center">Atraso</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="emp in empleadosConAtrasos(deptoExpandido)" :key="emp.empl_id"
                            class="border-b hover:bg-gray-100">
                          <td class="px-3 py-2">{{ emp.nombre_completo }}</td>
                          <td class="px-3 py-2">{{ emp.cedula }}</td>
                          <td class="px-3 py-2">{{ emp.cargo || 'N/A' }}</td>
                          <td class="px-3 py-2 text-center font-mono text-red-600">{{ emp.atraso_formateado }}</td>
                        </tr>
                        <tr v-if="empleadosConAtrasos(deptoExpandido).length === 0">
                          <td colspan="4" class="px-3 py-4 text-center text-gray-500">
                            No hay empleados con atrasos en este departamento
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Estado inicial -->
    <div v-if="!datosReporte && !cargandoGlobal" class="text-center py-12">
      <div class="text-6xl mb-4">🏥</div>
      <h3 class="text-xl font-semibold text-gray-600 mb-2">Reporte Hospitalario de Atrasos</h3>
      <p class="text-gray-500">Selecciona un período para generar el reporte consolidado de todo el hospital</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import apiLocal from '@/services/apiLocal2'
import Swal from 'sweetalert2'

// Estados
const fechaInicio = ref('')
const fechaFin = ref('')
const datosReporte = ref(null)
const generandoReporte = ref(false)
const generandoPDF = ref(false)
const cargandoGlobal = ref(false)
const deptoExpandido = ref(null)

// Computed
const diasPeriodo = computed(() => {
  if (!fechaInicio.value || !fechaFin.value) return 0
  const start = new Date(fechaInicio.value)
  const end = new Date(fechaFin.value)
  const diffTime = Math.abs(end - start)
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
})

// Funciones
const formatFecha = (fechaStr) => {
  if (!fechaStr) return ''
  const [year, month, day] = fechaStr.split('-')
  return `${day}/${month}/${year}`
}

const empleadosConAtrasos = (deptoId) => {
  if (!datosReporte.value) return []
  const depto = datosReporte.value.departamentos.find(d => d.departamento.id === deptoId)
  return depto?.detalle_empleados?.filter(e => e.atraso_minutos > 0) || []
}

const toggleDetalle = (deptoId) => {
  deptoExpandido.value = deptoExpandido.value === deptoId ? null : deptoId
}

const generarReporte = async () => {
  if (!fechaInicio.value || !fechaFin.value) {
    Swal.fire('Error', 'Debe seleccionar ambas fechas', 'warning')
    return
  }

  if (new Date(fechaInicio.value) > new Date(fechaFin.value)) {
    Swal.fire('Error', 'La fecha de inicio debe ser anterior a la fecha de fin', 'error')
    return
  }

  generandoReporte.value = true
  cargandoGlobal.value = true

  try {
    const params = {
      fecha_inicio: fechaInicio.value,
      fecha_fin: fechaFin.value
    }

    const response = await apiLocal.get('/reporte-atrasos-hospital/', { params })
    datosReporte.value = response.data
    deptoExpandido.value = null

    Swal.fire({
      title: 'Reporte Generado',
      text: 'Reporte hospitalario generado correctamente',
      icon: 'success',
      timer: 2000,
      showConfirmButton: false
    })

  } catch (error) {
    console.error('Error:', error)
    Swal.fire('Error', error.response?.data?.detail || 'No se pudo generar el reporte', 'error')
  } finally {
    generandoReporte.value = false
    cargandoGlobal.value = false
  }
}

const exportarPDF = async () => {
  if (!datosReporte.value) return

  generandoPDF.value = true
  cargandoGlobal.value = true

  try {
    const params = {
      fecha_inicio: fechaInicio.value,
      fecha_fin: fechaFin.value
    }

    const response = await apiLocal.get('/generar-reporte-hospital-pdf/', {
      params,
      responseType: 'blob'
    })

    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `reporte_hospital_atrasos_${fechaInicio.value}_${fechaFin.value}.pdf`)
    document.body.appendChild(link)
    link.click()
    link.remove()

    Swal.fire('Éxito', 'PDF generado exitosamente', 'success')

  } catch (error) {
    console.error('Error PDF:', error)
    Swal.fire('Error', 'No se pudo generar el PDF', 'error')
  } finally {
    generandoPDF.value = false
    cargandoGlobal.value = false
  }
}

// Inicializar fechas por defecto (mes actual)
const inicializarFechas = () => {
  const hoy = new Date()
  const primerDiaMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1)
  const ultimoDiaMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0)
  
  fechaInicio.value = primerDiaMes.toISOString().split('T')[0]
  fechaFin.value = ultimoDiaMes.toISOString().split('T')[0]
}

inicializarFechas()
</script>

<style scoped>
.loader-spinner {
  width: 2rem;
  height: 2rem;
  border: 3px solid #e2e8f0;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>