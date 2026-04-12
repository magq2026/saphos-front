<!-- src/components/Talento/HorasExtrasComp.vue - VERSIÓN CORREGIDA -->
<template>
  <div class="container mx-auto p-1 flex flex-col">
    <!-- Loader global -->
    <div v-if="cargandoGlobal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded-lg shadow-xl flex flex-col items-center">
        <div class="loader-spinner mb-4"></div>
        <p class="text-gray-700 font-semibold">Cargando reporte de horas extras...</p>
      </div>
    </div>

    <!-- Header con filtros -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 p-2 bg-white rounded-lg shadow-sm mb-4">
      
      <!-- Selector de Mes y Año -->
      <div class="col-span-1">
        <label class="block text-xs font-medium text-gray-700 mb-1">Mes y Año</label>
        <div class="relative">
          <input
            type="month"
            v-model="mesSeleccionado"
            class="h-8 w-full px-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200 appearance-none bg-white"
          />
          <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <span class="text-gray-400">📅</span>
          </div>
        </div>
        <div class="text-xs text-gray-500 mt-1">
          {{ mesFormateado }}
        </div>
      </div>

      <!-- Selector de Grupo de Contratación -->
      <div class="col-span-1">
        <label class="block text-xs font-medium text-gray-700 mb-1">Grupo de Contratación</label>
        <div class="relative">
          <select 
            v-model="grupoContratacion"
            class="h-8 w-full text-xs py-0 px-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200 appearance-none bg-white"
          >
            <option value="codigo_trabajo">📋 Código de Trabajo</option>
          </select>
          <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <span class="text-gray-400">🏢</span>
          </div>
        </div>
        <div v-if="grupoContratacion === 'codigo_trabajo'" class="text-xs text-blue-600 mt-1">
          📋 Código de Trabajo seleccionado
        </div>
        <div v-else-if="grupoContratacion === 'lose'" class="text-xs text-green-600 mt-1">
          📄 LOSEP seleccionado
        </div>
        <div v-else class="text-xs text-purple-600 mt-1">
          👥 Todos los grupos de contratación
        </div>
      </div>

      <!-- Botón Generar Reporte -->
      <div class="col-span-1">
        <div class="mb-2 pb-4"></div>
        <button
          @click="generarReporteHorasExtras"
          :disabled="!mesSeleccionado || generandoReporte"
          class="h-8 w-full bg-red-500 hover:bg-red-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center">
          <span v-if="generandoReporte" class="flex items-center">
            <div class="loader-spinner-small mr-2"></div>Generando...
          </span>
          <span v-else class="flex items-center">📊 Generar Reporte</span>
        </button>
      </div>

      <!-- Botón Exportar Excel -->
      <div class="col-span-1">
        <div class="mb-2 pb-4"></div>
        <button
          @click="exportarExcel"
          :disabled="!datosReporte || generandoExcel"
          class="h-8 w-full bg-green-500 hover:bg-green-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center">
          <span v-if="generandoExcel" class="flex items-center">
            <div class="loader-spinner-small mr-2"></div>Exportando...
          </span>
          <span v-else class="flex items-center">📈 Exportar Excel</span>
        </button>
      </div>
    </div>

    <!-- Resumen de Parámetros -->
    <div v-if="mesSeleccionado" class="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
        <div class="flex items-center">
          <span class="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs mr-2">📅</span>
          <span class="text-gray-700">Período:</span>
          <span class="font-semibold ml-2 text-blue-700">{{ mesFormateado }}</span>
        </div>
        <div class="flex items-center">
          <span class="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs mr-2">🏢</span>
          <span class="text-gray-700">Grupo:</span>
          <span class="font-semibold ml-2 text-blue-700">{{ grupoContratacionFormateado }}</span>
        </div>
        <div class="flex items-center">
          <span class="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs mr-2">👥</span>
          <span class="text-gray-700">Empleados:</span>
          <span class="font-semibold ml-2 text-blue-700">{{ totalEmpleados }}</span>
        </div>
      </div>
    </div>

    <!-- Contenido del Reporte -->
    <div v-if="datosReporte" class="flex-1">
      <!-- Sección de Estadísticas -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div class="bg-white rounded-lg shadow p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">Total Horas Nocturnas</p>
              <p class="text-2xl font-bold text-blue-700">{{ estadisticas.totalHorasNocturnas }}</p>
            </div>
            <div class="bg-blue-100 p-3 rounded-full">
              <span class="text-blue-600 text-xl">🌙</span>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">Total Horas Recargo</p>
              <p class="text-2xl font-bold text-green-700">{{ estadisticas.totalHorasRecargo }}</p>
            </div>
            <div class="bg-green-100 p-3 rounded-full">
              <span class="text-green-600 text-xl">⚡</span>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">Total Atrasos</p>
              <p class="text-2xl font-bold text-orange-700">{{ estadisticas.totalAtrasos }}</p>
            </div>
            <div class="bg-orange-100 p-3 rounded-full">
              <span class="text-orange-600 text-xl">⏰</span>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">Promedio por Empleado</p>
              <p class="text-2xl font-bold text-purple-700">{{ estadisticas.promedioHorasExtras }}</p>
            </div>
            <div class="bg-purple-100 p-3 rounded-full">
              <span class="text-purple-600 text-xl">📊</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Tabla de Resultados -->
      <div class="bg-white rounded-lg shadow overflow-hidden">
        <div class="px-4 py-3 border-b border-gray-200 flex justify-between items-center">
          <h2 class="text-lg font-semibold text-gray-800">📋 Detalle de Horas Extras por Empleado</h2>
          <div class="relative">
            <input
              v-model="filtroEmpleados"
              placeholder="Buscar empleado..."
              class="w-64 p-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
            />
            <div class="absolute left-3 top-2.5 text-gray-400">
              🔍
            </div>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Empleado</th>
                <th class="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">Departamento</th>
                <th class="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">Horas Nocturnas</th>
                <th class="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">Horas Recargo</th>
                <th class="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">Total Atrasos</th>
                <th class="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">Días Trabajados</th>
                <th class="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr 
                v-for="empleado in empleadosFiltrados" 
                :key="empleado.id"
                class="hover:bg-gray-50 transition-colors duration-150"
              >
                <td class="px-4 py-3">
                  <div class="flex items-center">
                    <div class="flex-shrink-0 h-8 w-8 bg-red-100 rounded-full flex items-center justify-center mr-3">
                      <span class="text-red-600 text-sm">👤</span>
                    </div>
                    <div>
                      <div class="text-sm font-medium text-gray-900">{{ empleado.nombre_completo }}</div>
                      <div class="text-xs text-gray-500">{{ empleado.cedula }}</div>
                      <div class="text-xs text-gray-400">{{ empleado.codigo_empleado }}</div>
                    </div>
                  </div>
                </td>
                
                <td class="px-4 py-3 text-center">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {{ empleado.departamento }}
                  </span>
                </td>
                
                <td class="px-4 py-3 text-center">
                  <span class="text-sm font-semibold text-blue-700">{{ empleado.horas_nocturnas || '00:00' }}</span>
                </td>
                
                <td class="px-4 py-3 text-center">
                  <span class="text-sm font-semibold text-green-700">{{ empleado.horas_recargo || '00:00' }}</span>
                </td>
                
                <td class="px-4 py-3 text-center">
                  <span class="text-sm font-semibold text-orange-700">{{ empleado.total_atrasos || '00:00' }}</span>
                </td>
                
                <td class="px-4 py-3 text-center">
                  <span class="text-sm font-semibold text-purple-700">{{ empleado.dias_trabajados || 0 }}</span>
                </td>
                
                <td class="px-4 py-3 text-center">
                  <button
                    @click="verDetalleEmpleado(empleado)"
                    class="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-200"
                  >
                    <span class="mr-1">👁️</span> Detalle
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
          
          <!-- Estado cuando no hay datos -->
          <div v-if="empleadosFiltrados.length === 0" class="text-center py-12">
            <div class="text-5xl mb-4 text-gray-300">📊</div>
            <h3 class="text-lg font-semibold text-gray-600 mb-2">No hay datos para mostrar</h3>
            <p class="text-gray-500">No se encontraron registros de horas extras para los filtros seleccionados</p>
          </div>
        </div>

        <!-- Paginación -->
        <div v-if="empleadosFiltrados.length > 0" class="px-4 py-3 border-t border-gray-200 flex items-center justify-between">
          <div class="text-sm text-gray-700">
            Mostrando <span class="font-medium">{{ empleadosFiltrados.length }}</span> de 
            <span class="font-medium">{{ datosReporte.length }}</span> empleados
          </div>
          <div class="flex space-x-2">
            <button
              @click="paginaActual--"
              :disabled="paginaActual === 1"
              class="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Anterior
            </button>
            <span class="px-3 py-1 text-sm text-gray-700">
              Página {{ paginaActual }} de {{ totalPaginas }}
            </span>
            <button
              @click="paginaActual++"
              :disabled="paginaActual === totalPaginas"
              class="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Siguiente
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Estado inicial -->
    <div v-else class="flex-1 flex items-center justify-center">
      <div class="text-center py-12">
        <div class="text-6xl mb-6 text-gray-300">⏰</div>
        <h3 class="text-xl font-semibold text-gray-600 mb-3">Reporte de Horas Extras</h3>
        <p class="text-gray-500 mb-6 max-w-md mx-auto">
          Seleccione un mes y año para generar el reporte detallado de horas extras, 
          horas nocturnas y recargos para todos los empleados.
        </p>
        <div class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg bg-gray-50">
          <span class="text-gray-500 mr-2">💡</span>
          <span class="text-sm text-gray-600">Por defecto: Código de Trabajo</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'  // AÑADIR watch A LA IMPORTACIÓN
import apiLocal from '@/services/apiLocal'
import Swal from 'sweetalert2'

// Estados reactivos
const mesSeleccionado = ref('')
const grupoContratacion = ref('codigo_trabajo')
const datosReporte = ref(null)
const generandoReporte = ref(false)
const generandoExcel = ref(false)
const cargandoGlobal = ref(false)
const filtroEmpleados = ref('')
const paginaActual = ref(1)
const itemsPorPagina = ref(20)

// Computed properties
const mesFormateado = computed(() => {
  if (!mesSeleccionado.value) return ''
  const [anio, mes] = mesSeleccionado.value.split('-')
  const meses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ]
  return `${meses[parseInt(mes) - 1]} ${anio}`
})

const grupoContratacionFormateado = computed(() => {
  const grupos = {
    'codigo_trabajo': 'Código de Trabajo',
    'lose': 'LOSEP',
    'todos': 'Todos los Grupos'
  }
  return grupos[grupoContratacion.value] || grupoContratacion.value
})

const totalEmpleados = computed(() => {
  return datosReporte.value ? datosReporte.value.length : 0
})

const empleadosFiltrados = computed(() => {
  if (!datosReporte.value) return []
  
  let filtrados = datosReporte.value
  
  // Aplicar filtro de búsqueda
  if (filtroEmpleados.value) {
    const busqueda = filtroEmpleados.value.toLowerCase()
    filtrados = filtrados.filter(emp => 
      emp.nombre_completo?.toLowerCase().includes(busqueda) ||
      emp.cedula?.toLowerCase().includes(busqueda) ||
      emp.codigo_empleado?.toLowerCase().includes(busqueda) ||
      emp.departamento?.toLowerCase().includes(busqueda)
    )
  }
  
  // Paginación
  const inicio = (paginaActual.value - 1) * itemsPorPagina.value
  const fin = inicio + itemsPorPagina.value
  
  return filtrados.slice(inicio, fin)
})

const totalPaginas = computed(() => {
  if (!datosReporte.value) return 1
  
  let filtrados = datosReporte.value
  if (filtroEmpleados.value) {
    const busqueda = filtroEmpleados.value.toLowerCase()
    filtrados = filtrados.filter(emp => 
      emp.nombre_completo?.toLowerCase().includes(busqueda) ||
      emp.cedula?.toLowerCase().includes(busqueda) ||
      emp.codigo_empleado?.toLowerCase().includes(busqueda) ||
      emp.departamento?.toLowerCase().includes(busqueda)
    )
  }
  
  return Math.ceil(filtrados.length / itemsPorPagina.value)
})

const estadisticas = computed(() => {
  if (!datosReporte.value || datosReporte.value.length === 0) {
    return {
      totalHorasNocturnas: '00:00',
      totalHorasRecargo: '00:00',
      totalAtrasos: '00:00',
      promedioHorasExtras: '00:00'
    }
  }
  
  // Calcular estadísticas
  let totalNocturnasMin = 0
  let totalRecargoMin = 0
  let totalAtrasosMin = 0
  
  datosReporte.value.forEach(emp => {
    totalNocturnasMin += tiempoAMinutos(emp.horas_nocturnas || '00:00')
    totalRecargoMin += tiempoAMinutos(emp.horas_recargo || '00:00')
    totalAtrasosMin += tiempoAMinutos(emp.total_atrasos || '00:00')
  })
  
  const promedioExtrasMin = Math.round((totalNocturnasMin + totalRecargoMin) / datosReporte.value.length)
  
  return {
    totalHorasNocturnas: minutosATiempo(totalNocturnasMin),
    totalHorasRecargo: minutosATiempo(totalRecargoMin),
    totalAtrasos: minutosATiempo(totalAtrasosMin),
    promedioHorasExtras: minutosATiempo(promedioExtrasMin)
  }
})

// Funciones auxiliares
const tiempoAMinutos = (tiempo) => {
  if (!tiempo || tiempo === '00:00') return 0
  const [horas, minutos] = tiempo.split(':').map(Number)
  return horas * 60 + minutos
}

const minutosATiempo = (minutos) => {
  if (minutos <= 0) return '00:00'
  const horas = Math.floor(minutos / 60)
  const mins = minutos % 60
  return `${horas.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`
}

const mostrarAlerta = (titulo, mensaje, tipo = 'success') => {
  Swal.fire({
    title: titulo,
    text: mensaje,
    icon: tipo,
    confirmButtonText: 'Aceptar',
    confirmButtonColor: '#EF4444',
    timer: tipo === 'success' ? 3000 : undefined,
    timerProgressBar: tipo === 'success',
  })
}

// Función principal para generar el reporte
const generarReporteHorasExtras = async () => {
  if (!mesSeleccionado.value) {
    mostrarAlerta('Seleccione un mes', 'Por favor, seleccione un mes y año para generar el reporte', 'warning')
    return
  }
  
  generandoReporte.value = true
  cargandoGlobal.value = true
  datosReporte.value = null
  
  try {
    const [anio, mes] = mesSeleccionado.value.split('-')
    
    // Llamar al endpoint de horas extras
    // const response = await apiLocal.get('/endpoints/horas-extras-codigo/', {
    //   params: {
    //     anio: parseInt(anio),
    //     mes: parseInt(mes),
    //     grupo_contratacion: grupoContratacion.value === 'todos' ? null : grupoContratacion.value
    //   }
    // })

    const response = await apiLocal.get('/endpoints/horas-extras-codigo-json/', {
    params: {
        anio: parseInt(anio),
        mes: parseInt(mes),
        grupo_contratacion: grupoContratacion.value === 'todos' ? null : grupoContratacion.value
    }
    })

    
    if (response.data && Array.isArray(response.data)) {
      datosReporte.value = response.data
      mostrarAlerta('¡Reporte generado!', `Se generó el reporte de horas extras para ${mesFormateado.value}`, 'success')
    } else {
      throw new Error('Formato de respuesta inválido')
    }
    
  } catch (error) {
    const mensajeError = error.response?.data?.detail || error.response?.data?.message || error.message
    mostrarAlerta('Error', `No se pudo generar el reporte: ${mensajeError}`, 'error')
  } finally {
    generandoReporte.value = false
    cargandoGlobal.value = false
  }
}

// Función para exportar a Excel
const exportarExcel = async () => {
  if (!datosReporte.value || datosReporte.value.length === 0) {
    mostrarAlerta('No hay datos', 'No hay datos para exportar', 'warning')
    return
  }
  
  generandoExcel.value = true
  cargandoGlobal.value = true
  
  try {
    const [anio, mes] = mesSeleccionado.value.split('-')
    
    const response = await apiLocal.get('/endpoints/horas-extras-codigo/', {
      params: {
        anio: parseInt(anio),
        mes: parseInt(mes),
        grupo_contratacion: grupoContratacion.value === 'todos' ? null : grupoContratacion.value
      },
      responseType: 'blob'
    })
    
    // Crear el blob y descargar el archivo
    const blob = new Blob([response.data], { 
      type: response.headers['content-type'] || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    })
    
    // Crear URL para el blob
    const url = window.URL.createObjectURL(blob)
    
    // Crear elemento link para descarga
    const link = document.createElement('a')
    link.href = url
    
    // Generar nombre del archivo
    const nombreArchivo = `horas_extras_${mesFormateado.value.replace(/ /g, '_')}_${grupoContratacion.value}.xlsx`
    
    link.setAttribute('download', nombreArchivo)
    document.body.appendChild(link)
    
    // Simular click para descargar
    link.click()
    
    // Limpiar
    link.remove()
    window.URL.revokeObjectURL(url)

    mostrarAlerta('¡Éxito!', 'Excel generado y descargado exitosamente')
    
  } catch (error) {
    const mensajeError = error.response?.data?.detail || error.response?.data?.message || error.message
    mostrarAlerta('Error', `No se pudo exportar el Excel: ${mensajeError}`, 'error')
  } finally {
    generandoExcel.value = false
    cargandoGlobal.value = false
  }
}

// Función para ver detalle de un empleado
const verDetalleEmpleado = (empleado) => {
  Swal.fire({
    title: `📊 Detalle de ${empleado.nombre_completo}`,
    html: `
      <div class="text-left">
        <div class="grid grid-cols-2 gap-4 mb-4">
          <div>
            <strong class="text-gray-700">Cédula:</strong>
            <p class="text-gray-900">${empleado.cedula}</p>
          </div>
          <div>
            <strong class="text-gray-700">Código Empleado:</strong>
            <p class="text-gray-900">${empleado.codigo_empleado}</p>
          </div>
        </div>
        <div class="mb-4">
          <strong class="text-gray-700">Departamento:</strong>
          <p class="text-gray-900">${empleado.departamento}</p>
        </div>
        <div class="grid grid-cols-3 gap-4 mb-4">
          <div class="bg-blue-50 p-3 rounded-lg">
            <strong class="text-blue-700">Horas Nocturnas:</strong>
            <p class="text-xl font-bold text-blue-900">${empleado.horas_nocturnas || '00:00'}</p>
          </div>
          <div class="bg-green-50 p-3 rounded-lg">
            <strong class="text-green-700">Horas Recargo:</strong>
            <p class="text-xl font-bold text-green-900">${empleado.horas_recargo || '00:00'}</p>
          </div>
          <div class="bg-orange-50 p-3 rounded-lg">
            <strong class="text-orange-700">Total Atrasos:</strong>
            <p class="text-xl font-bold text-orange-900">${empleado.total_atrasos || '00:00'}</p>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div class="bg-purple-50 p-3 rounded-lg">
            <strong class="text-purple-700">Días Trabajados:</strong>
            <p class="text-xl font-bold text-purple-900">${empleado.dias_trabajados || 0}</p>
          </div>
          <div class="bg-gray-50 p-3 rounded-lg">
            <strong class="text-gray-700">Grupo Contratación:</strong>
            <p class="text-lg font-semibold text-gray-900">${empleado.grupo_contratacion || 'No especificado'}</p>
          </div>
        </div>
      </div>
    `,
    width: 600,
    confirmButtonText: 'Cerrar',
    confirmButtonColor: '#EF4444',
  })
}

// Inicializar con el mes actual
const inicializarMesActual = () => {
  const hoy = new Date()
  const mes = (hoy.getMonth() + 1).toString().padStart(2, '0')
  const anio = hoy.getFullYear()
  mesSeleccionado.value = `${anio}-${mes}`
}

// Watchers
watch(filtroEmpleados, () => {
  paginaActual.value = 1
})

onMounted(() => {
  inicializarMesActual()
})
</script>

<style scoped>
.loader-spinner-small {
  width: 16px;
  height: 16px;
  border: 2px solid #ffffff;
  border-bottom-color: transparent;
  border-radius: 50%;
  display: inline-block;
  animation: rotation 1s linear infinite;
}

.loader-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #EF4444;
  border-bottom-color: transparent;
  border-radius: 50%;
  display: inline-block;
  animation: rotation 1s linear infinite;
}

@keyframes rotation {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>