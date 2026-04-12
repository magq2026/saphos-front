<template>
  <div class="container mx-auto p-1 flex flex-col ">
    <!-- Loader global -->
    <div v-if="cargandoGlobal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded-lg shadow-xl flex flex-col items-center">
        <div class="loader-spinner mb-4"></div>
        <p class="text-gray-700 font-semibold">Cargando datos...</p>
      </div>
    </div>

    <!-- Header con filtros -->
    <div class="grid grid-cols-1 md:grid-cols-5 gap-4 p-2">
    
      <div class="col-span-1 text-lg font-bold text-gray-800 text-center mb-2"> ⏰ Reporte de Atrasos y <br>Salidas Anticipadas</div>
      
      <div class="col-span-1">
          <label for="select-departamento" class="block text-sm font-medium text-gray-700 mb-1">Departamento</label>
          <div class="relative">
              <select 
                  id="select-departamento"
                  v-model="departamentoSeleccionado"
                  :disabled="cargandoDepartamentos"
                  class="h-8 w-full py-0 pl-3 pr-10 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 transition-all duration-200 appearance-none bg-white"
              >
                  <option value="">Seleccionar departamento...</option>
                  <option v-for="depto in departamentos" :key="depto.id" :value="depto">
                      {{ depto.nombre }}
                  </option>
              </select>
              <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <span class="text-gray-400">🏢</span>
              </div>
          </div>
      </div>

      <div class="col-span-1">
          <label for="fecha-inicio" class="block text-sm font-medium text-gray-700 mb-1">Fecha de Inicio</label>
          <div class="relative">
              <input
                  id="fecha-inicio"
                  type="date"
                  v-model="fechaInicio"
                  class="h-8 w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white"
              />
              <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <span class="text-gray-400">📅</span>
              </div>
          </div>
      </div>

      <div class="col-span-1">
          <label for="fecha-fin" class="block text-sm font-medium text-gray-700 mb-1">Fecha de Fin</label>
          <div class="relative">
              <input
                  id="fecha-fin"
                  type="date"
                  v-model="fechaFin"
                  class="h-8 w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white"
              />
              <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <span class="text-gray-400">📅</span>
              </div>
          </div>
      </div>

      <div class="col-span-1 flex flex-col justify-center">
        <div class="pb-2 mb-2"></div>
        <div>
          <button
              @click="generarReporteDepartamento"
              :disabled="!filtrosValidos || generandoReporte"
              class="h-8 w-full py-2 px-4 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center text-sm">
              <span v-if="generandoReporte" class="flex items-center">
                  <div class="loader-spinner-small mr-2"></div>Generando...
              </span>
              <span v-else class="flex items-center">📊 Generar Reporte</span>
          </button>
        </div>
      </div>

      <div class="col-span-full text-xs text-gray-600 pt-1 border-t border-gray-300 text-end"> 
          Período Seleccionado | Del {{ formatFecha(fechaInicio) }} al {{ formatFecha(fechaFin) }}
          <span class="text-blue-600 font-semibold">({{ diasPeriodo }} días)</span>
      </div>

    </div>

    <!-- Contenido principal -->
    <div v-if="datosReporte" class="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4 min-h-0">
      <!-- Columna 1: Resumen general -->
      <div class="bg-white rounded-md p-4 overflow-hidden border border-gray-300">
        <h2 class="text-lg font-semibold text-gray-800 mb-4">📈 Resumen General</h2>
        
        <div class="space-y-3">
          <div class="bg-blue-50 p-3 rounded-lg border border-blue-200">
            <div class="flex items-center justify-between">
              <span class="text-blue-700 font-medium">Total Horas Trabajadas</span>
              <span class="text-blue-900 font-bold text-xl">{{ datosReporte.resumen.total_horas_trabajadas_formateado }}</span>
            </div>
          </div>

          <div class="bg-green-50 p-3 rounded-lg border border-green-200">
            <div class="flex items-center justify-between">
              <span class="text-green-700 font-medium">Total Horas Planificadas</span>
              <span class="text-green-900 font-bold text-xl">{{ datosReporte.resumen.total_horas_planificadas_formateado }}</span>
            </div>
          </div>

          <div class="bg-orange-50 p-3 rounded-lg border border-orange-200">
            <div class="flex items-center justify-between">
              <span class="text-orange-700 font-medium">Diferencia de Horas</span>
              <span class="text-orange-900 font-bold text-xl">{{ datosReporte.resumen.diferencia_horas_formateado }}</span>
            </div>
          </div>

          <div class="bg-red-50 p-3 rounded-lg border border-red-200">
            <div class="flex items-center justify-between">
              <span class="text-red-700 font-medium">Total Atraso</span>
              <span class="text-red-900 font-bold text-xl">{{ datosReporte.resumen.total_atraso_formateado }}</span>
            </div>
          </div>

          <div class="bg-purple-50 p-3 rounded-lg border border-purple-200">
            <div class="flex items-center justify-between">
              <span class="text-purple-700 font-medium">Total Salida Anticipada</span>
              <span class="text-purple-900 font-bold text-xl">{{ datosReporte.resumen.total_salida_anticipada_formateado }}</span>
            </div>
          </div>

          <div class="bg-gray-50 p-3 rounded-lg border border-gray-200">
            <div class="flex items-center justify-between">
              <span class="text-gray-700 font-medium">Promedio Atraso/Empleado</span>
              <span class="text-gray-900 font-bold text-xl">{{ datosReporte.resumen.promedio_atraso_formateado }}</span>
            </div>
          </div>

          <div class="bg-teal-50 p-3 rounded-lg border border-teal-200">
            <div class="flex items-center justify-between">
              <span class="text-teal-700 font-medium">Empleados Procesados</span>
              <span class="text-teal-900 font-bold text-xl">
                {{ datosReporte.resumen.empleados_con_registros }}/{{ datosReporte.total_empleados }}
              </span>
            </div>
          </div>
        </div>

        <!-- Botón Exportar PDF -->
        <button
          @click="exportarPDF"
          :disabled="generandoPDF"
          class="w-full mt-4 p-3 bg-green-500 hover:bg-green-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
        >
          <span v-if="generandoPDF" class="flex items-center">
            <div class="loader-spinner-small mr-2"></div>
            Generando PDF...
          </span>
          <span v-else class="flex items-center">
            📄 Exportar PDF
          </span>
        </button>
      </div>

      <!-- Columna 2-4: Detalle de empleados -->
      <div class="lg:col-span-3 bg-white rounded-md p-4 overflow-hidden border border-gray-300">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-800">👥 Detalle por Empleado
            <span class="text-sm font-normal text-gray-500 ml-2">({{ datosReporte.detalles.length }} empleados)</span>
          </h2>

          <div class="relative w-64">
            <input
              v-model="filtroEmpleados"
              placeholder="Buscar empleado..."
              class="w-full p-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"/>
            <div class="absolute left-3 top-2.5 text-gray-400">🔍</div>
          </div>
        </div>

        <div class="max-h-[500px] overflow-y-auto">
          <div class="overflow-x-auto">
            <table class="min-w-full text-sm">
              <thead class="bg-gray-100 sticky top-0 z-10">
                <tr>
                  <th class="p-3 text-left font-semibold text-gray-700">Empleado</th>
                  <th class="p-3 text-center font-semibold text-gray-700">Horas Trabajadas</th>
                  <th class="p-3 text-center font-semibold text-gray-700">Horas Planificadas</th>
                  <th class="p-3 text-center font-semibold text-gray-700">Diferencia</th>
                  <th class="p-3 text-center font-semibold text-gray-700">Atraso</th>
                  <th class="p-3 text-center font-semibold text-gray-700">Salida Anticipada</th>
                  <th class="p-3 text-center font-semibold text-gray-700">Estado</th>
                </tr>
              </thead>
              <tbody>
                <tr 
                  v-for="detalle in empleadosFiltrados" 
                  :key="detalle.empleado.empl_id"
                  class="border-b hover:bg-gray-50 transition-colors duration-150"
                >
                  <td class="p-3">
                    <div class="flex items-center">
                      <div class="bg-blue-100 p-2 rounded-full mr-3">
                        <span class="text-blue-600">👤</span>
                      </div>
                      <div>
                        <div class="font-medium text-gray-900">{{ detalle.empleado.nombre_completo }}</div>
                        <div class="text-xs text-gray-500">{{ detalle.empleado.cargo }}</div>
                        <div class="text-xs text-gray-400">ID: {{ detalle.empleado.cedula }}</div>
                      </div>
                    </div>
                  </td>
                  
                  <td class="p-3 text-center font-mono">
                    <span v-if="detalle.estado === 'completado'" class="text-green-600 font-bold">
                      {{ detalle.reporte.totales.total_horas_trabajadas_formateado || '00:00' }}
                    </span>
                    <span v-else class="text-gray-400">N/A</span>
                  </td>
                  
                  <td class="p-3 text-center font-mono">
                    <span v-if="detalle.estado === 'completado'" class="text-blue-600">
                      {{ detalle.reporte.totales.total_horas_planificadas_formateado || '00:00' }}
                    </span>
                    <span v-else class="text-gray-400">N/A</span>
                  </td>
                  
                  <td class="p-3 text-center font-mono">
                    <span v-if="detalle.estado === 'completado'" 
                          :class="{'text-red-600': detalle.reporte.totales.diferencia_horas < 0, 'text-green-600': detalle.reporte.totales.diferencia_horas >= 0}">
                      {{ detalle.reporte.totales.diferencia_horas_formateado || '00:00' }}
                    </span>
                    <span v-else class="text-gray-400">N/A</span>
                  </td>
                  
                  <td class="p-3 text-center">
                    <span v-if="detalle.estado === 'completado'" class="text-red-600 font-bold">
                      {{ detalle.reporte.totales.total_atraso || '00:00' }}
                    </span>
                    <span v-else class="text-gray-400">N/A</span>
                  </td>
                  
                  <td class="p-3 text-center">
                    <span v-if="detalle.estado === 'completado'" class="text-purple-600 font-bold">
                      {{ detalle.reporte.totales.total_salida_anticipada || '00:00' }}
                    </span>
                    <span v-else class="text-gray-400">N/A</span>
                  </td>
                  
                  <td class="p-3 text-center">
                    <span v-if="detalle.estado === 'completado'" class="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                      ✅ Completado
                    </span>
                    <span v-else class="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                      ❌ Error: {{ detalle.error || 'Desconocido' }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div v-if="empleadosFiltrados.length === 0" class="text-center py-8 text-gray-400">
            <div class="text-4xl mb-2">🔍</div>
            <p>No se encontraron empleados</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Estado inicial -->
    <div v-if="!datosReporte" class="flex-1 flex items-center justify-center">
      <div class="text-center text-gray-400">
        <div class="text-6xl mb-4">⏰</div>
        <h3 class="text-xl font-semibold text-gray-600 mb-2">Reporte de Atrasos y Salidas Anticipadas</h3>
        <p class="text-gray-500">Selecciona un departamento y un rango de fechas para generar el reporte</p>
        <div class="mt-4 flex justify-center space-x-4">
          <div class="text-center">
            <div class="text-2xl mb-2">🏢</div>
            <p class="text-sm">Departamento</p>
          </div>
          <div class="text-center">
            <div class="text-2xl mb-2">📅</div>
            <p class="text-sm">Fecha Inicio</p>
          </div>
          <div class="text-center">
            <div class="text-2xl mb-2">📅</div>
            <p class="text-sm">Fecha Fin</p>
          </div>
          <div class="text-center">
            <div class="text-2xl mb-2">📊</div>
            <p class="text-sm">Generar Reporte</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import apiLocal from '../../../services/apiLocal2'
import Swal from 'sweetalert2'

// Estados reactivos
const departamentos = ref([])
const departamentoSeleccionado = ref(null)
const fechaInicio = ref('')
const fechaFin = ref('')
const filtroEmpleados = ref('')
const datosReporte = ref(null)
const generandoReporte = ref(false)
const generandoPDF = ref(false)
const cargandoDepartamentos = ref(false)
const cargandoGlobal = ref(false)

// Computed properties
const filtrosValidos = computed(() => {
  return departamentoSeleccionado.value && fechaInicio.value && fechaFin.value
})

const diasPeriodo = computed(() => {
  if (!fechaInicio.value || !fechaFin.value) return 0
  const start = new Date(fechaInicio.value)
  const end = new Date(fechaFin.value)
  const diffTime = Math.abs(end - start)
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
})

const empleadosFiltrados = computed(() => {
  if (!datosReporte.value) return []
  if (!filtroEmpleados.value) return datosReporte.value.detalles
  
  const filtro = filtroEmpleados.value.toLowerCase()
  return datosReporte.value.detalles.filter(detalle =>
    detalle.empleado.nombre_completo.toLowerCase().includes(filtro) ||
    detalle.empleado.cedula.toLowerCase().includes(filtro) ||
    detalle.empleado.cargo.toLowerCase().includes(filtro)
  )
})

// Funciones
const mostrarAlerta = (titulo, mensaje, tipo = 'success') => {
  Swal.fire({
    title: titulo,
    text: mensaje,
    icon: tipo,
    confirmButtonText: 'Aceptar',
    confirmButtonColor: '#3B82F6',
    timer: tipo === 'success' ? 3000 : undefined,
    timerProgressBar: tipo === 'success',
  })
}

const formatFecha = (fechaStr) => {
  if (!fechaStr) return ''
  try {
    const fecha = new Date(fechaStr)
    if (isNaN(fecha.getTime())) return fechaStr
    const dia = fecha.getDate().toString().padStart(2, '0')
    const mes = (fecha.getMonth() + 1).toString().padStart(2, '0')
    const anio = fecha.getFullYear()
    return `${dia}/${mes}/${anio}`
  } catch {
    return fechaStr
  }
}

// const cargarDepartamentos = async () => {
//   cargandoDepartamentos.value = true
//   try {
//     const response = await apiLocal.get('/departamentos-individual/')
//     // Normalizar la estructura de departamentos para que coincida con el otro componente
//     departamentos.value = response.data.map(depto => ({
//       id: depto.depa_id || depto.id,
//       nombre: depto.descripcion || depto.nombre,
//       // Mantener todas las propiedades originales
//       ...depto
//     }))
//   } catch (error) {
//     console.error('Error al cargar departamentos:', error)
//     mostrarAlerta('Error', 'No se pudieron cargar los departamentos', 'error')
//   } finally {
//     cargandoDepartamentos.value = false
//   }
// }



const cargarDepartamentos = async () => {
  cargandoDepartamentos.value = true
  try {
    console.log('🔍 Cargando TODOS los departamentos...')
    
    // Intentar primero con el parámetro todos=true
    const response = await apiLocal.get('/departamentos-individual/', { 
      params: { todos: true }
    }).catch(async (error) => {
      // Si falla, intentar sin el parámetro (por compatibilidad)
      console.warn('⚠️ Falló con todos=true, intentando sin parámetro...')
      return await apiLocal.get('/departamentos-individual/')
    })
    
    console.log('✅ Respuesta departamentos:', response.data)
    
    // Si la respuesta es un array vacío, mostrar mensaje
    if (!response.data || response.data.length === 0) {
      console.warn('⚠️ No se encontraron departamentos')
      mostrarAlerta('Información', 'No hay departamentos disponibles', 'info')
      departamentos.value = []
      return
    }
    
    // Normalizar la estructura
    departamentos.value = response.data.map(depto => ({
      id: depto.id || depto.depa_id,
      nombre: depto.nombre || depto.descripcion || 'Sin nombre',
      ...depto
    }))
    
    console.log('📋 Departamentos cargados:', departamentos.value.length)
    
  } catch (error) {
    console.error('❌ Error al cargar departamentos:', error)
    
    let mensajeError = 'No se pudieron cargar los departamentos'
    if (error.response?.data?.detail) {
      mensajeError = error.response.data.detail
    } else if (error.message) {
      mensajeError = error.message
    }
    
    mostrarAlerta('Error', mensajeError, 'error')
    departamentos.value = [] // Asegurar que sea un array vacío
  } finally {
    cargandoDepartamentos.value = false
  }
}



const generarReporteDepartamento = async () => {
  if (!filtrosValidos.value) {
    mostrarAlerta('Faltan datos', 'Por favor, complete todos los filtros', 'warning')
    return
  }

  // Validar que fecha inicio sea anterior a fecha fin
  if (new Date(fechaInicio.value) > new Date(fechaFin.value)) {
    mostrarAlerta('Error en fechas', 'La fecha de inicio debe ser anterior a la fecha de fin', 'error')
    return
  }

  generandoReporte.value = true
  cargandoGlobal.value = true
  
  try {
    const params = {
      depa_id: departamentoSeleccionado.value.id || departamentoSeleccionado.value.depa_id,
      fecha_inicio: fechaInicio.value,
      fecha_fin: fechaFin.value
    }

    console.log('Parámetros enviados:', params) // Para debug

    const response = await apiLocal.get('/reporte-asistencias-departamento-individual/', { params })
    
    // Agregar nombre del departamento a los datos
    const datosProcesados = {
      ...response.data,
      departamento_nombre: departamentoSeleccionado.value.nombre || departamentoSeleccionado.value.descripcion
    }
    
    datosReporte.value = datosProcesados
    mostrarAlerta('¡Reporte generado!', `Reporte del departamento ${departamentoSeleccionado.value.nombre || departamentoSeleccionado.value.descripcion} generado correctamente.`)
    
  } catch (error) {
    console.error('Error generando reporte:', error)
    console.log('Error response:', error.response?.data) // Para debug
    mostrarAlerta('Error', 'No se pudo generar el reporte: ' + (error.response?.data?.detail || error.message), 'error')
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
      depa_id: departamentoSeleccionado.value.id || departamentoSeleccionado.value.depa_id,
      fecha_inicio: fechaInicio.value,
      fecha_fin: fechaFin.value
    }

    console.log('Parámetros PDF:', params) // Para debug

    const response = await apiLocal.get('/generar-reporte-departamento-pdf-individual/', { 
      params,
      responseType: 'blob'
    })

    // Crear enlace de descarga
    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `reporte_atrasos_${departamentoSeleccionado.value.nombre || departamentoSeleccionado.value.descripcion}_${fechaInicio.value}_${fechaFin.value}.pdf`)
    document.body.appendChild(link)
    link.click()
    link.remove()

    mostrarAlerta('¡Éxito!', 'PDF generado exitosamente')
    
  } catch (error) {
    console.error('Error generando PDF:', error)
    console.log('Error response PDF:', error.response?.data) // Para debug
    mostrarAlerta('Error', 'No se pudo generar el PDF: ' + (error.response?.data?.detail || error.message), 'error')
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

onMounted(() => {
  inicializarFechas()
  cargarDepartamentos()
})
</script>

<style scoped>
/* MEJORA: Ajustes de scrollbar y animaciones para un estilo más moderno */
.custom-scrollbar::-webkit-scrollbar {
  width: 8px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: #f8fafc;
  border-radius: 4px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 4px;
  border: 2px solid #f8fafc;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background-color: #94a3b8;
}

/* MEJORA: Estilos para el spinner de carga en los botones */
.loader-spinner-small {
  width: 1rem;
  height: 1rem;
  border: 2px solid transparent;
  border-top-color: currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>