<template>
  <div class="container mx-auto p-1 flex flex-col">
    <!-- Loader global -->
    <div v-if="cargandoGlobal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded-lg shadow-xl flex flex-col items-center">
        <div class="loader-spinner mb-4"></div>
        <p class="text-gray-700 font-semibold">Cargando datos...</p>
      </div>
    </div>

    <!-- Header con filtros -->
    <div class="grid grid-cols-1 md:grid-cols-5 gap-4 p-2 border-b border-gray-300 mb-2">
    
      <div class="col-span-1 text-lg font-bold text-gray-800 text-center pb-4"> 📊 Reporte de Asistencias Individual</div>
      
      <div class="col-span-1"> <!-- Trabajador -->
        <label for="select-departamento" class="block text-sm font-medium text-gray-700 mb-1">Trabajador</label>
        <div class="relative">
          <select 
            v-model="empleadoSeleccionado"
            :disabled="cargandoEmpleados"
            class="h-8 w-full px-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 transition-all duration-200 appearance-none bg-white"
          >
            <option value="">Seleccionar empleado...</option>
            <option v-for="emp in empleados" :key="emp.empl_id" :value="emp">
              {{ emp.nombre_completo }} - {{ emp.cedula }}
            </option>
          </select>
          <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <span class="text-gray-400">👤</span>
          </div>
        </div>
        <div v-if="cargandoEmpleados" class="mt-1 text-sm text-blue-600 flex items-center">
          <div class="loader-spinner-tiny mr-1"></div>
          Cargando empleados...
        </div>
      </div>

      <div class="col-span-1"> <!-- Mes -->
          <label for="fecha-inicio" class="block text-sm font-medium text-gray-700 mb-1">Mes</label>
          <div class="relative">
            <input
              type="month"
              v-model="mesSeleccionado"
              :max="mesActual"
              class="h-8 w-full px-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white"
            />
            <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <span class="text-gray-400">📅</span>
            </div>
          </div>
      </div>

      <div class="col-span-1"> <!-- Enviar Correo ? -->
        <div class="mb-3 pb-3"></div>
        <label class="flex items-center cursor-pointer h-8 w-full px-2 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-all duration-200">
          <div class="relative mr-3">
            <input
              type="checkbox"
              v-model="enviarCorreo"
              class="sr-only"
            />
            <div class="block bg-gray-300 w-10 h-6 rounded-full transition-all duration-200"></div>
            <div class="dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-all duration-200"></div>
          </div>
          <span class="text-sm text-gray-700 font-medium">Enviar por correo</span>
        </label>
      </div>

      <div class="col-span-1 "> <!-- Botones de accion -->
        <div>Acciones</div>
        <div class="flex justify-between gap-2">
          <button
            @click="generarPreview"
            :disabled="!filtrosValidos || generandoPreview"
            class="flex-1 h-8 px-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center">
            <span v-if="generandoPreview" class="flex items-center"><div class="loader-spinner-small mr-2"></div> Procesando...</span>
            <span v-else class="flex items-center">👁️ Preview</span>
          </button>
          
          <button
            @click="exportarPDF"
            :disabled="!datosPreview || generandoPDF"
            class="flex-1 h-8 px-2 bg-green-500 hover:bg-green-600 text-white rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center">
            <span v-if="generandoPDF" class="flex items-center"><div class="loader-spinner-small mr-2"></div> Generando...</span>
            <span v-else class="flex items-center">📄 Exportar PDF</span>
          </button>
        </div>
      </div>
      
    </div>
    

    <!-- Contenido principal -->
    <div v-if="datosPreview" class="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4 min-h-0">
      <!-- Columna 1: Resumen general -->
      <div class="bg-white rounded-lg shadow-md p-4 overflow-hidden">
        <h2 class="text-lg font-semibold text-gray-800 mb-4">📈 Resumen General</h2>
        
        <div class="space-y-3">
          <div class="bg-blue-50 p-3 rounded-lg border border-blue-200">
            <div class="flex items-center justify-between">
              <span class="text-blue-700 font-medium">Días Trabajados</span>
              <span class="text-blue-900 font-bold text-xl">{{ datosPreview.totales.dias_trabajados }}</span>
            </div>
          </div>

          <div class="bg-green-50 p-3 rounded-lg border border-green-200">
            <div class="flex items-center justify-between">
              <span class="text-green-700 font-medium">Horas Trabajadas</span>
              <span class="text-green-900 font-bold text-xl">{{ datosPreview.totales.horas_trabajadas }}</span>
            </div>
          </div>

          <div class="bg-orange-50 p-3 rounded-lg border border-orange-200">
            <div class="flex items-center justify-between">
              <span class="text-orange-700 font-medium">Horas Nocturnas</span>
              <span class="text-orange-900 font-bold text-xl">{{ datosPreview.totales.horas_nocturnas }}</span>
            </div>
          </div>

          <div class="bg-purple-50 p-3 rounded-lg border border-purple-200">
            <div class="flex items-center justify-between">
              <span class="text-purple-700 font-medium">Horas Recargo</span>
              <span class="text-purple-900 font-bold text-xl">{{ datosPreview.totales.horas_recargo }}</span>
            </div>
          </div>

          <!-- Información del empleado -->
          <div class="bg-gray-50 p-3 rounded-lg border border-gray-200">
            <h3 class="font-semibold text-gray-800 mb-2">👤 Información del Empleado</h3>
            <p class="text-sm text-gray-700"><strong>Nombre:</strong> {{ datosPreview.empleado.nombre_completo }}</p>
            <p class="text-sm text-gray-700"><strong>Cédula:</strong> {{ datosPreview.empleado.cedula }}</p>
            <p class="text-sm text-gray-700"><strong>Cargo:</strong> {{ datosPreview.empleado.cargo }}</p>
            <p class="text-sm text-gray-700"><strong>Departamento:</strong> {{ datosPreview.empleado.departamento }}</p>
          </div>
        </div>

        <!-- Botón Cerrar Preview -->
        <button
          @click="cerrarPreview"
          class="w-full mt-4 p-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-all duration-200 flex items-center justify-center"
        >
          <span class="flex items-center">
            ❌ Cerrar Preview
          </span>
        </button>
      </div>

      <!-- Columna 2-4: Detalle diario -->
      <div class="lg:col-span-3 bg-white rounded-lg shadow-md p-4 overflow-hidden">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-800">
            📅 Detalle Diario
            <span class="text-sm font-normal text-gray-500 ml-2">
              ({{ datosPreview.datos_diarios.length }} días)
            </span>
          </h2>

          <div class="relative w-64">
            <input
              v-model="filtroDias"
              placeholder="Buscar por fecha o día..."
              class="w-full p-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <div class="absolute left-3 top-2.5 text-gray-400">
              🔍
            </div>
          </div>
        </div>

        <div class="max-h-96 overflow-y-auto custom-scrollbar">
          <div class="overflow-x-auto">
            <table class="min-w-full text-sm">
              <thead class="bg-gray-100 sticky top-0 z-10">
                <tr>
                  <th class="p-3 text-left font-semibold text-gray-700">Fecha</th>
                  <th class="p-3 text-center font-semibold text-gray-700">Entrada</th>
                  <th class="p-3 text-center font-semibold text-gray-700">Salida</th>
                  <th class="p-3 text-center font-semibold text-gray-700">Horas Trabajadas</th>
                  <th class="p-3 text-center font-semibold text-gray-700">Atraso</th>
                  <th class="p-3 text-center font-semibold text-gray-700">Observaciones</th>
                </tr>
              </thead>
              <tbody>
                <tr 
                  v-for="dia in diasFiltrados" 
                  :key="dia.fecha"
                  class="border-b hover:bg-gray-50 transition-colors duration-150"
                >
                  <td class="p-3">
                    <div class="flex items-center">
                      <div class="bg-blue-100 p-2 rounded-full mr-3">
                        <span class="text-blue-600">{{ obtenerEmojiDia(dia.dia_semana) }}</span>
                      </div>
                      <div>
                        <div class="font-medium text-gray-900">{{ formatFecha(dia.fecha) }}</div>
                        <div class="text-xs text-gray-500">{{ dia.dia_semana }}</div>
                      </div>
                    </div>
                  </td>
                  
                  <td class="p-3 text-center font-mono">
                    <span :class="{'text-green-600 font-bold': dia.entrada_real, 'text-gray-400': !dia.entrada_real}">
                      {{ dia.entrada_real || '-' }}
                    </span>
                  </td>
                  
                  <td class="p-3 text-center font-mono">
                    <span :class="{'text-red-600 font-bold': dia.salida_real, 'text-gray-400': !dia.salida_real}">
                      {{ dia.salida_real || '-' }}
                    </span>
                  </td>
                  
                  <td class="p-3 text-center font-mono">
                    <span class="text-blue-600 font-bold">
                      {{ dia.horas_trabajadas || '0.00' }}
                    </span>
                  </td>
                  
                  <td class="p-3 text-center">
                    <span v-if="dia.atraso" class="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full font-bold">
                      ⚠️ {{ dia.atraso }}
                    </span>
                    <span v-else class="text-gray-400">-</span>
                  </td>
                  
                  <td class="p-3 text-center text-xs max-w-[200px] truncate" :title="dia.observacion">
                    {{ dia.observacion || '-' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div v-if="diasFiltrados.length === 0" class="text-center py-8 text-gray-400">
            <div class="text-4xl mb-2">🔍</div>
            <p>No se encontraron días</p>
          </div>
        </div>

        <!-- Sección de Permisos y Vacaciones -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <!-- Permisos -->
          <div v-if="datosPreview.permisos.length > 0" class="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
            <h3 class="font-semibold text-yellow-800 mb-3 flex items-center">
              ⚠️ Permisos ({{ datosPreview.permisos.length }})
            </h3>
            <div class="space-y-2 max-h-40 overflow-y-auto custom-scrollbar">
              <div v-for="permiso in datosPreview.permisos" :key="permiso.id" class="text-sm p-2 bg-yellow-100 rounded">
                <div class="font-medium">{{ permiso.tipo }}</div>
                <div class="text-yellow-700">{{ formatFecha(permiso.fecha_desde) }} - {{ formatFecha(permiso.fecha_hasta) }}</div>
                <div class="text-xs text-yellow-600">{{ permiso.estado }} | {{ permiso.legalizado }}</div>
              </div>
            </div>
          </div>

          <!-- Vacaciones -->
          <div v-if="datosPreview.vacaciones.length > 0" class="bg-green-50 rounded-lg p-4 border border-green-200">
            <h3 class="font-semibold text-green-800 mb-3 flex items-center">
              🌴 Vacaciones ({{ datosPreview.vacaciones.length }})
            </h3>
            <div class="space-y-2 max-h-40 overflow-y-auto custom-scrollbar">
              <div v-for="vacacion in datosPreview.vacaciones" :key="vacacion.numero" class="text-sm p-2 bg-green-100 rounded">
                <div class="font-medium">Vacaciones {{ vacacion.numero }}</div>
                <div class="text-green-700">{{ formatFecha(vacacion.fecha_desde) }} - {{ formatFecha(vacacion.fecha_hasta) }}</div>
                <div class="text-xs text-green-600">{{ vacacion.autorizado }} | {{ vacacion.legalizado }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Estado inicial -->
    <div v-if="!datosPreview" class="flex-1 flex items-center justify-center pt-6">
      <div class="text-center text-gray-400">
        <div class="text-6xl mb-4">📊</div>
        <h3 class="text-xl font-semibold text-gray-600 mb-2">Reporte de Asistencias Individual</h3>
        <p class="text-gray-500">Selecciona un empleado y un mes para generar el reporte</p>
        <div class="mt-4 flex justify-center space-x-4">
          <div class="text-center">
            <div class="text-2xl mb-2">👤</div>
            <p class="text-sm">Empleado</p>
          </div>
          <div class="text-center">
            <div class="text-2xl mb-2">📅</div>
            <p class="text-sm">Mes</p>
          </div>
          <div class="text-center">
            <div class="text-2xl mb-2">👁️</div>
            <p class="text-sm">Generar Preview</p>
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
const empleados = ref([])
const empleadoSeleccionado = ref(null)
const mesSeleccionado = ref('')
const enviarCorreo = ref(false)
const filtroDias = ref('')
const datosPreview = ref(null)
const generandoPreview = ref(false)
const generandoPDF = ref(false)
const cargandoEmpleados = ref(false)
const cargandoGlobal = ref(false)

// Computed properties
const filtrosValidos = computed(() => {
  return empleadoSeleccionado.value && mesSeleccionado.value
})

const mesActual = computed(() => {
  const hoy = new Date()
  return hoy.toISOString().slice(0, 7)
})

const nombreMes = computed(() => {
  if (!mesSeleccionado.value) return ''
  
  const [anio, mes] = mesSeleccionado.value.split('-')
  const fecha = new Date(anio, mes - 1, 1)
  return fecha.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })
})

const diasDelMes = computed(() => {
  if (!mesSeleccionado.value) return 0
  const [anio, mes] = mesSeleccionado.value.split('-')
  return new Date(anio, mes, 0).getDate()
})

const diasFiltrados = computed(() => {
  if (!datosPreview.value?.datos_diarios) return []
  if (!filtroDias.value) return datosPreview.value.datos_diarios
  
  const filtro = filtroDias.value.toLowerCase()
  return datosPreview.value.datos_diarios.filter(dia =>
    formatFecha(dia.fecha).toLowerCase().includes(filtro) ||
    dia.dia_semana.toLowerCase().includes(filtro)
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

const mostrarConfirmacion = (titulo, mensaje) => {
  return Swal.fire({
    title: titulo,
    text: mensaje,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Sí, continuar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#3B82F6',
    cancelButtonColor: '#6B7280',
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

const obtenerDiaSemana = (fechaStr) => {
  if (!fechaStr) return ''
  try {
    const fecha = new Date(fechaStr)
    if (isNaN(fecha.getTime())) return ''
    const dias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
    return dias[fecha.getDay()]
  } catch {
    return ''
  }
}

const obtenerEmojiDia = (diaSemana) => {
  const emojis = {
    'Lun': '📅', 'Mar': '🔥', 'Mié': '🌊', 'Jue': '🎯', 
    'Vie': '🎉', 'Sáb': '🎨', 'Dom': '🌅'
  }
  return emojis[diaSemana] || '📌'
}

const generarPreview = async () => {
  if (!filtrosValidos.value) {
    mostrarAlerta('Faltan datos', 'Por favor, complete todos los filtros', 'warning')
    return
  }

  generandoPreview.value = true
  cargandoGlobal.value = true
  
  try {
    const [anio, mes] = mesSeleccionado.value.split('-')
    const fechaInicio = new Date(anio, mes - 1, 1)
    const fechaFin = new Date(anio, mes, 0)

    const params = {
      empleado_id: empleadoSeleccionado.value.empl_id,
      fecha_inicio: fechaInicio.toISOString().split('T')[0],
      fecha_fin: fechaFin.toISOString().split('T')[0]
    }

    const response = await apiLocal.get('/preview-reporte/', { params })
    
    const datosProcesados = {
      ...response.data,
      datos_diarios: response.data.datos_diarios?.map(dia => ({
        ...dia,
        dia_semana: obtenerDiaSemana(dia.fecha)
      })) || []
    }
    
    datosPreview.value = datosProcesados
    mostrarAlerta('¡Preview generado!', `Reporte de ${empleadoSeleccionado.value.nombre_completo} generado correctamente.`)
    
  } catch (error) {
    console.error('Error generando preview:', error)
    mostrarAlerta('Error', 'No se pudo generar el preview: ' + (error.response?.data?.detail || error.message), 'error')
  } finally {
    generandoPreview.value = false
    cargandoGlobal.value = false
  }
}

const exportarPDF = async () => {
  if (!datosPreview.value) return

  const confirmacion = await mostrarConfirmacion(
    'Generar PDF', 
    `¿Desea generar el reporte PDF${enviarCorreo.value ? ' y enviarlo por correo' : ''}?`
  )
  
  if (!confirmacion.isConfirmed) return

  generandoPDF.value = true
  cargandoGlobal.value = true
  
  try {
    const [anio, mes] = mesSeleccionado.value.split('-')
    const fechaInicio = new Date(anio, mes - 1, 1)
    const fechaFin = new Date(anio, mes, 0)

    const params = {
      empleado_id: empleadoSeleccionado.value.empl_id,
      fecha_inicio: fechaInicio.toISOString().split('T')[0],
      fecha_fin: fechaFin.toISOString().split('T')[0],
      enviar_correo: enviarCorreo.value
    }

    const response = await apiLocal.get('/generar-reporte-pdf-individual/', { 
      params,
      responseType: 'blob'
    })

    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `reporte_${empleadoSeleccionado.value.nombre_completo}_${mesSeleccionado.value}.pdf`)
    document.body.appendChild(link)
    link.click()
    link.remove()

    if (enviarCorreo.value) {
      mostrarAlerta('¡Éxito!', 'PDF generado y enviado por correo exitosamente')
    } else {
      mostrarAlerta('¡Éxito!', 'PDF generado exitosamente')
    }
    
  } catch (error) {
    console.error('Error generando PDF:', error)
    mostrarAlerta('Error', 'No se pudo generar el PDF: ' + (error.response?.data?.detail || error.message), 'error')
  } finally {
    generandoPDF.value = false
    cargandoGlobal.value = false
  }
}

const cerrarPreview = () => {
  datosPreview.value = null
  filtroDias.value = ''
}

const cargarEmpleados = async () => {
  cargandoEmpleados.value = true
  try {
    const response = await apiLocal.get('/empleados-activos/')
    empleados.value = response.data
  } catch (error) {
    console.error('Error al cargar empleados:', error)
    mostrarAlerta('Error', 'No se pudieron cargar los empleados', 'error')
  } finally {
    cargandoEmpleados.value = false
  }
}

const inicializarMes = () => {
  const hoy = new Date()
  const mes = hoy.getMonth() + 1
  const anio = hoy.getFullYear()
  mesSeleccionado.value = `${anio}-${mes.toString().padStart(2, '0')}`
}

onMounted(() => {
  inicializarMes()
  cargarEmpleados()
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

.loader-spinner-tiny {
  width: 0.75rem;
  height: 0.75rem;
  border: 2px solid transparent;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.loader-spinner {
  width: 2.5rem;
  height: 2.5rem;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3b82f6;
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

/* Estilos para el input month */
input[type="month"] {
  appearance: none;
  -webkit-appearance: none;
}

/* Toggle switch mejorado */
input:checked ~ .dot {
  transform: translateX(100%);
  background-color: #3b82f6;
}

input:checked ~ .block {
  background-color: #3b82f6;
}

/* Transiciones suaves */
.transition-all {
  transition: all 0.3s ease;
}

.hover\:scale-105:hover {
  transform: scale(1.05);
}

.container {
  max-width: 100%;
}
</style>