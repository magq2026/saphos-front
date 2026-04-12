<!-- src/components/Talento/Main/HistorialJustificaciones.vue -->
<template>
  <div class="container mx-auto p-4">
    <!-- Loader -->
    <div v-if="cargando" class="flex justify-center items-center h-64">
      <div class="loader-spinner"></div>
    </div>

    <div v-else>
      <!-- Header -->
      <div class="bg-white rounded-lg shadow-md p-6 mb-6">
        <div class="flex justify-between items-start">
          <div>
            <h1 class="text-2xl font-bold text-gray-800">Historial de Justificaciones</h1>
            <p class="text-gray-600 mt-1">Empleado: {{ empleado?.nombre_completo || 'Cargando...' }}</p>
            <p class="text-sm text-gray-500">Cédula: {{ empleado?.cedula || '---' }} | Departamento: {{ empleado?.departamento || '---' }}</p>
          </div>
          <div class="flex gap-2">
            <!-- Botón Exportar Excel -->
            <button
              @click="exportarExcel"
              :disabled="exportando"
              class="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
            >
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              {{ exportando ? 'Exportando...' : 'Exportar Excel' }}
            </button>
            
            <!-- Botón Exportar PDF -->
            <button
              @click="exportarPDF"
              :disabled="exportando"
              class="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50"
            >
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              {{ exportando ? 'Exportando...' : 'Exportar PDF' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Filtros -->
      <div class="bg-white rounded-lg shadow-md p-4 mb-6">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Fecha Desde</label>
            <input
              type="date"
              v-model="filtroFechaInicio"
              class="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Fecha Hasta</label>
            <input
              type="date"
              v-model="filtroFechaFin"
              class="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div class="flex items-end">
            <button
              @click="aplicarFiltros"
              class="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              🔍 Aplicar Filtros
            </button>
          </div>
        </div>
      </div>

      <!-- Tabla de justificaciones -->
      <div class="bg-white rounded-lg shadow-md overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">#</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">N° Memorando</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Justificado por</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha Justificación</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Observación</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="(item, index) in justificaciones" :key="item.just_id" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ index + 1 }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ formatFecha(item.fecha) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">{{ item.numero_memo }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ item.usuario_justifica }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatFechaHora(item.fecha_justificacion) }}</td>
                <td class="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{{ item.observacion || '---' }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span :class="[
                    'px-2 py-1 text-xs rounded-full',
                    item.estado === 'A' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  ]">
                    {{ item.estado === 'A' ? 'Activa' : 'Inactiva' }}
                  </span>
                </td>
              </tr>
              <tr v-if="justificaciones.length === 0">
                <td colspan="7" class="px-6 py-8 text-center text-gray-500">
                  No hay justificaciones registradas
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Resumen -->
      <div class="mt-4 text-sm text-gray-500 text-right">
        Total: {{ justificaciones.length }} justificaciones
      </div>
    </div>
  </div>
</template>


<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import apiMain from '@/services/api'
import Swal from 'sweetalert2'

const route = useRoute()

// Obtener el ID de la ruta correctamente
const empleadoId = ref(null)

// Función para obtener el ID de la ruta
const obtenerEmpleadoId = () => {
  const id = route.params.id
  if (id && id !== '0') {
    empleadoId.value = parseInt(id)
  } else {
    // Si no hay ID o es 0, obtener del usuario actual
    const user = localStorage.getItem('user')
    if (user) {
      try {
        const userData = JSON.parse(user)
        empleadoId.value = userData.empl_id || userData.id
      } catch (e) {
        console.error('Error parsing user data', e)
      }
    }
  }
  console.log('📌 empleadoId:', empleadoId.value)
}

const cargando = ref(true)
const exportando = ref(false)
const empleado = ref(null)
const justificaciones = ref([])
const filtroFechaInicio = ref('')
const filtroFechaFin = ref('')

const formatFecha = (fecha) => {
  if (!fecha) return ''
  // Si ya viene en formato DD/MM/YYYY
  if (fecha.includes('/')) return fecha
  // Si viene en formato YYYY-MM-DD
  const [year, month, day] = fecha.split('-')
  return `${day}/${month}/${year}`
}

const formatFechaHora = (fechaHora) => {
  if (!fechaHora) return ''
  const [fecha, hora] = fechaHora.split(' ')
  return `${formatFecha(fecha)} ${hora?.substring(0, 5) || ''}`
}

const cargarHistorial = async () => {
  if (!empleadoId.value) {
    cargando.value = false
    return
  }
  
  cargando.value = true
  try {
    // ✅ CORREGIDO
    let url = `/faltas/historial/${empleadoId.value}`
    const params = []
    if (filtroFechaInicio.value) params.push(`fecha_inicio=${filtroFechaInicio.value}`)
    if (filtroFechaFin.value) params.push(`fecha_fin=${filtroFechaFin.value}`)
    if (params.length) url += `?${params.join('&')}`
    
    console.log('📡 Llamando a:', url)
    const response = await apiMain.get(url)
    
    if (response.data.success) {
      empleado.value = response.data.empleado
      justificaciones.value = response.data.data || []
    }
  } catch (error) {
    console.error('Error cargando historial:', error)
    Swal.fire('Error', 'No se pudo cargar el historial de justificaciones', 'error')
  } finally {
    cargando.value = false
  }
}

const aplicarFiltros = () => {
  cargarHistorial()
}

const exportarExcel = async () => {
  if (!empleadoId.value) return
  
  exportando.value = true
  try {
    let url = `/faltas/exportar-excel/${empleadoId.value}`
    const params = []
    if (filtroFechaInicio.value) params.push(`fecha_inicio=${filtroFechaInicio.value}`)
    if (filtroFechaFin.value) params.push(`fecha_fin=${filtroFechaFin.value}`)
    if (params.length) url += `?${params.join('&')}`
    
    const response = await apiMain.get(url, { responseType: 'blob' })
    
    const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const urlBlob = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = urlBlob
    link.download = `justificaciones_${empleadoId.value}_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.xlsx`
    link.click()
    window.URL.revokeObjectURL(urlBlob)
    
    Swal.fire('Éxito', 'Archivo Excel descargado correctamente', 'success')
  } catch (error) {
    console.error('Error exportando Excel:', error)
    Swal.fire('Error', 'No se pudo exportar el archivo', 'error')
  } finally {
    exportando.value = false
  }
}

const exportarPDF = async () => {
  if (!empleadoId.value) return
  
  exportando.value = true
  try {
    let url = `/faltas/exportar-pdf/${empleadoId.value}`
    const params = []
    if (filtroFechaInicio.value) params.push(`fecha_inicio=${filtroFechaInicio.value}`)
    if (filtroFechaFin.value) params.push(`fecha_fin=${filtroFechaFin.value}`)
    if (params.length) url += `?${params.join('&')}`
    
    const response = await apiMain.get(url, { responseType: 'blob' })
    
    const blob = new Blob([response.data], { type: 'application/pdf' })
    const urlBlob = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = urlBlob
    link.download = `justificaciones_${empleadoId.value}_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.pdf`
    link.click()
    window.URL.revokeObjectURL(urlBlob)
    
    Swal.fire('Éxito', 'PDF descargado correctamente', 'success')
  } catch (error) {
    console.error('Error exportando PDF:', error)
    Swal.fire('Error', 'No se pudo exportar el PDF', 'error')
  } finally {
    exportando.value = false
  }
}

// Observar cambios en la ruta
watch(() => route.params.id, () => {
  obtenerEmpleadoId()
  cargarHistorial()
}, { immediate: false })

onMounted(() => {
  obtenerEmpleadoId()
  cargarHistorial()
})
</script>

<style scoped>
.loader-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #3B82F6;
  border-bottom-color: transparent;
  border-radius: 50%;
  display: inline-block;
  animation: rotation 1s linear infinite;
}

@keyframes rotation {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>