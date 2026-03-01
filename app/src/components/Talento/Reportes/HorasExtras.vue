<!-- frontend/src/components/Talento/Reportes/HorasExtras.vue -->
<script setup>
import { ref, onMounted, watch, computed } from "vue"
import apiLocal from '../../../services/apiLocal2'

const baseURL = apiLocal.defaults.baseURL
const mostrarOrganigrama = ref(false)
const jefes = ref([])
const cedulaEmpleado = ref('')
const fechaMes = ref('')
const mostrarFiltrosHorasExtra = ref(false)
const empleadosActivos = ref([])
const empleadoSeleccionado = ref(null)
const cargando = ref(false)
const enviarCorreo = ref(true)
const buscarTexto = ref('') // Para búsqueda dentro del select

// Empleados filtrados por búsqueda
const empleadosFiltrados = computed(() => {
  if (!buscarTexto.value) return empleadosActivos.value
  
  const query = buscarTexto.value.toLowerCase()
  return empleadosActivos.value.filter(empleado => 
    empleado.nombre_completo.toLowerCase().includes(query) ||
    empleado.cedula.includes(query) ||
    empleado.codigo_empleado.toLowerCase().includes(query)
  )
})

// Función para cargar empleados activos
const cargarEmpleadosActivos = async () => {
  try {
    const response = await apiLocal.get('/empleados-activos/')
    empleadosActivos.value = response.data
  } catch (error) {
    console.error('Error al cargar empleados activos:', error)
    alert('Error al cargar la lista de empleados')
  }
}

// Función para generar reporte de horas extra
const generarReporteHorasExtra = async () => {
  if (!cedulaEmpleado.value || !fechaMes.value) {
    alert('Por favor, complete todos los campos')
    return
  }
  
  // Convertir el mes seleccionado a fecha_inicio y fecha_fin
  const [anio, mes] = fechaMes.value.split('-')
  const fechaInicio = new Date(anio, mes - 1, 1)
  const fechaFin = new Date(anio, mes, 0)
  
  cargando.value = true
  
  try {
    const params = new URLSearchParams({
      cedula: cedulaEmpleado.value,
      fecha_inicio: fechaInicio.toISOString().split('T')[0],
      fecha_fin: fechaFin.toISOString().split('T')[0],
      enviar_correo: enviarCorreo.value
    })
    
    const url = `${baseURL}/generar-reporte-horas-extra/?${params.toString()}`
    
    // Abrir en nueva pestaña para descargar el PDF
    window.open(url, '_blank')
    
  } catch (error) {
    console.error('Error al generar reporte:', error)
    alert('Error al generar el reporte de horas extra: ' + (error.response?.data?.detail || error.message))
  } finally {
    cargando.value = false
  }
}

// Función para verificar jornadas (JSON)
const verificarJornadas = async () => {
  if (!cedulaEmpleado.value || !fechaMes.value) {
    alert('Por favor, complete todos los campos')
    return
  }
  
  const [anio, mes] = fechaMes.value.split('-')
  const fechaInicio = new Date(anio, mes - 1, 1)
  const fechaFin = new Date(anio, mes, 0)
  
  cargando.value = true
  
  try {
    const params = new URLSearchParams({
      cedula: cedulaEmpleado.value,
      fecha_inicio: fechaInicio.toISOString().split('T')[0],
      fecha_fin: fechaFin.toISOString().split('T')[0]
    })
    
    const response = await apiLocal.get(`/verificar-jornadas/?${params.toString()}`)
    console.log('Resultados de verificación:', response.data)
    alert(`Verificación completada. Se procesaron ${response.data.total_dias_procesados} días.`)
    
  } catch (error) {
    console.error('Error al verificar jornadas:', error)
    alert('Error al verificar jornadas: ' + (error.response?.data?.detail || error.message))
  } finally {
    cargando.value = false
  }
}

// Función para seleccionar empleado del select
const seleccionarEmpleado = (event) => {
  const cedulaSeleccionada = event.target.value
  if (cedulaSeleccionada) {
    const empleado = empleadosActivos.value.find(emp => emp.cedula === cedulaSeleccionada)
    empleadoSeleccionado.value = empleado
    cedulaEmpleado.value = cedulaSeleccionada
  } else {
    empleadoSeleccionado.value = null
    cedulaEmpleado.value = ''
  }
}

// Función para buscar empleado por cédula manualmente
const buscarPorCedula = () => {
  if (!cedulaEmpleado.value) return
  
  const empleado = empleadosActivos.value.find(emp => emp.cedula === cedulaEmpleado.value)
  if (empleado) {
    empleadoSeleccionado.value = empleado
    // También seleccionar en el dropdown
    document.getElementById('empleado-select').value = cedulaEmpleado.value
  } else {
    empleadoSeleccionado.value = null
    document.getElementById('empleado-select').value = ''
    alert('Empleado no encontrado en la lista de activos')
  }
}

// Establecer mes por defecto (mes actual)
const establecerMesPorDefecto = () => {
  const hoy = new Date()
  const mesActual = hoy.toISOString().slice(0, 7)
  fechaMes.value = mesActual
}

// Función para validar que solo sean números (para cédula)
const validarCedula = () => {
  cedulaEmpleado.value = cedulaEmpleado.value.replace(/[^\d]/g, '')
}

// Watch para mostrar el rango de fechas seleccionado
const rangoFechas = ref('')
watch(fechaMes, (newVal) => {
  if (newVal) {
    const [anio, mes] = newVal.split('-')
    const fechaInicio = new Date(anio, mes - 1, 1)
    const fechaFin = new Date(anio, mes, 0)
    
    const options = { day: '2-digit', month: '2-digit', year: 'numeric' }
    rangoFechas.value = `${fechaInicio.toLocaleDateString('es-ES', options)} - ${fechaFin.toLocaleDateString('es-ES', options)}`
  } else {
    rangoFechas.value = ''
  }
})

onMounted(() => {
  establecerMesPorDefecto()
  cargarEmpleadosActivos()
})
</script>

<template>
  <div class="mx-auto p-4">
    <div class="flex justify-start gap-2 mb-4 flex-wrap">
      <button 
        @click="mostrarFiltrosHorasExtra = !mostrarFiltrosHorasExtra" 
        class="cursor-pointer border border-blue-400 bg-blue-200 text-black px-4 py-2 rounded hover:bg-orange-600 hover:border-orange-600 hover:text-white transition"
      >
        📊 Reporte Horas Extra
      </button>
    </div>

    <!-- Filtros para reporte de horas extra -->
    <div v-if="mostrarFiltrosHorasExtra" class="bg-gray-100 p-4 rounded mb-4">
      <h3 class="font-bold mb-3 text-lg">Generar Reporte de Horas Extra</h3>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <!-- Selección de empleado mediante dropdown -->
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Seleccionar Empleado:
            </label>
            
            <!-- Búsqueda dentro del select -->
            <div class="mb-2">
              <input
                type="text"
                v-model="buscarTexto"
                placeholder="Buscar por nombre, cédula o código..."
                class="w-full p-2 border border-gray-300 rounded-md text-sm"
              >
            </div>
            
            <select
              id="empleado-select"
              @change="seleccionarEmpleado"
              class="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">-- Seleccione un empleado --</option>
              <option 
                v-for="empleado in empleadosFiltrados" 
                :key="empleado.empl_id"
                :value="empleado.cedula"
                :selected="empleadoSeleccionado?.cedula === empleado.cedula"
              >
                {{ empleado.nombre_completo }} - {{ empleado.cedula }} - {{ empleado.codigo_empleado }}
              </option>
            </select>
            
            <div class="text-xs text-gray-500 mt-1">
              {{ empleadosFiltrados.length }} empleado(s) encontrado(s)
            </div>
          </div>

          <!-- Entrada manual de cédula -->
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              O ingresar cédula manualmente:
            </label>
            <div class="flex gap-2">
              <input 
                type="text" 
                v-model="cedulaEmpleado" 
                @input="validarCedula"
                placeholder="Ej: 1712371994" 
                class="flex-1 p-2 border border-gray-300 rounded-md"
                maxlength="10"
              >
              <button 
                @click="buscarPorCedula"
                class="bg-gray-500 text-white px-3 py-2 rounded hover:bg-gray-600 transition"
              >
                Buscar
              </button>
            </div>
            <div class="text-xs text-gray-500 mt-1">Ingrese solo números</div>
          </div>
          
          <!-- Selección de mes -->
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">Mes:</label>
            <input 
              type="month" 
              v-model="fechaMes" 
              class="w-full p-2 border border-gray-300 rounded-md"
            >
            <div v-if="rangoFechas" class="text-xs text-gray-500 mt-1">
              {{ rangoFechas }}
            </div>
          </div>

          <!-- Botón de generación -->
          <div class="mb-4">
            <button 
              @click="generarReporteHorasExtra" 
              :disabled="cargando || !cedulaEmpleado || !fechaMes"
              class="w-full bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{ cargando ? 'Generando...' : '📄 Generar PDF' }}
            </button>
          </div>

          <!-- CHECKBOX PARA ENVÍO DE CORREO -->
          <div class="mt-3">
            <label class="flex items-center">
              <input 
                type="checkbox" 
                v-model="enviarCorreo" 
                class="mr-2"
              >
              <span class="text-sm">📧 Enviar reporte por correo electrónico</span>
            </label>
          </div>
        </div>
        
        <!-- Información del empleado seleccionado -->
        <div v-if="empleadoSeleccionado" class="bg-green-50 p-4 rounded-lg border border-green-200">
          <h4 class="font-semibold text-green-800 mb-3">Empleado seleccionado:</h4>
          <div class="space-y-2">
            <p class="text-sm">
              <span class="font-medium">Nombre:</span> {{ empleadoSeleccionado.nombre_completo }}
            </p>
            <p class="text-sm">
              <span class="font-medium">Cédula:</span> {{ empleadoSeleccionado.cedula }}
            </p>
            <p class="text-sm">
              <span class="font-medium">Código:</span> {{ empleadoSeleccionado.codigo_empleado }}
            </p>
            <p class="text-sm" v-if="empleadoSeleccionado.correo">
              <span class="font-medium">Email:</span> {{ empleadoSeleccionado.correo }}
            </p>
            <p class="text-sm" v-if="empleadoSeleccionado.departamento">
              <span class="font-medium">Departamento:</span> {{ empleadoSeleccionado.departamento }}
            </p>
            <p class="text-sm" v-if="empleadoSeleccionado.cargo">
              <span class="font-medium">Cargo:</span> {{ empleadoSeleccionado.cargo }}
            </p>
          </div>
        </div>

        <div v-else class="bg-gray-50 p-4 rounded-lg border border-gray-200 flex items-center justify-center">
          <p class="text-gray-500 text-sm">No hay empleado seleccionado</p>
        </div>
      </div>

      <!-- Botones adicionales -->
      <div class="flex gap-2 mt-4">
        <button 
          @click="verificarJornadas" 
          :disabled="cargando || !cedulaEmpleado || !fechaMes"
          class="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 transition disabled:opacity-50"
        >
          🔍 Verificar Jornadas
        </button>
      </div>
    </div>

    <!-- Mensaje de carga -->
    <div v-if="cargando" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded-lg shadow-lg">
        <p class="text-center">Procesando, por favor espere...</p>
        <div class="mt-3 flex justify-center">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Estilos para el dropdown */
select {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 0.5rem center;
  background-repeat: no-repeat;
  background-size: 1.5em 1.5em;
  padding-right: 2.5rem;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
</style>