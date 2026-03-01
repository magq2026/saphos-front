<script setup>
import { ref, onMounted } from "vue"
import apiLocal from '../../../services/apiLocal'
import OrganigramaJefes from './OrganigramaJefes.vue'

const baseURL = apiLocal.defaults.baseURL
const mostrarOrganigrama = ref(false)
const jefes = ref([])
const cedulaEmpleado = ref('')  // Cambiado de codigoEmpleado a cedulaEmpleado
const fechaInicio = ref('')
const fechaFin = ref('')
const mostrarFiltrosHorasExtra = ref(false)

const exportToExcelEmpleados = () => {
  const url = `${baseURL}/endpoints/empleado`
  window.open(url)
}

const excelUsuarioRoles = () => {
  const url = `${baseURL}/endpoints/usuarios-roles/exportar`
  window.open(url)
}

// Función para generar reporte de horas extra por cédula
const generarReporteHorasExtra = async () => {
  if (!cedulaEmpleado.value || !fechaInicio.value || !fechaFin.value) {
    alert('Por favor, complete todos los campos')
    return
  }
  
  try {
    // Construir URL con parámetros - ahora usando cedula
    const params = new URLSearchParams({
      cedula: cedulaEmpleado.value,  // Cambiado de codigo_empleado a cedula
      fecha_inicio: fechaInicio.value,
      fecha_fin: fechaFin.value
    })
    
    const url = `${baseURL}/endpoints/generar-reporte-horas-extra/?${params.toString()}`
    
    // Abrir en nueva pestaña para descargar el PDF
    window.open(url)
  } catch (error) {
    console.error('Error al generar reporte:', error)
    alert('Error al generar el reporte de horas extra')
  }
}

const cargarOrganigrama = async () => {
  try {
    const response = await apiLocal.get('/endpoints/organigrama')
    jefes.value = response.data
    mostrarOrganigrama.value = true
  } catch (error) {
    console.error('Error al cargar organigrama:', error)
    alert('Error al cargar el organigrama')
  }
}

// Establecer fechas por defecto (mes actual)
const establecerFechasPorDefecto = () => {
  const hoy = new Date()
  const primerDiaMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1)
  const ultimoDiaMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0)
  
  fechaInicio.value = primerDiaMes.toISOString().split('T')[0]
  fechaFin.value = ultimoDiaMes.toISOString().split('T')[0]
}

// Función para validar que solo sean números (para cédula)
const validarCedula = () => {
  cedulaEmpleado.value = cedulaEmpleado.value.replace(/[^\d]/g, '')
}

onMounted(() => {
  establecerFechasPorDefecto()
})
</script>

<template>
  <div class="mx-auto p-4">
    <div class="flex justify-start gap-2 mb-4 flex-wrap">
      <button @click="exportToExcelEmpleados" class="cursor-pointer border border-green-400 bg-green-200 text-black px-4 py-2 rounded hover:bg-orange-600 hover:border-orange-600 hover:text-white transition">a1 | Empleados</button>
      <button @click="excelUsuarioRoles" class="cursor-pointer border border-green-400 bg-green-200 text-black px-4 py-2 rounded hover:bg-orange-600 hover:border-orange-600 hover:text-white transition">a2 | Usuario - Roles</button>
      <button @click="mostrarFiltrosHorasExtra = !mostrarFiltrosHorasExtra" class="cursor-pointer border border-blue-400 bg-blue-200 text-black px-4 py-2 rounded hover:bg-orange-600 hover:border-orange-600 hover:text-white transition">a4 | Horas Extra</button>
      <button @click="cargarOrganigrama" class="cursor-pointer border border-green-400 bg-green-200 text-black px-4 py-2 rounded hover:bg-orange-600 hover:border-orange-600 hover:text-white transition">a3 | Organigrama</button>
    </div>

    <!-- Filtros para reporte de horas extra -->
    <div v-if="mostrarFiltrosHorasExtra" class="bg-gray-100 p-4 rounded mb-4">
      <h3 class="font-bold mb-3">Generar Reporte de Horas Extra xxx</h3>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
        <div class="flex space-y-4">
          <div>
            <label class="block text-sm font-medium mb-1">Cédula del Empleado: xxx</label>
            <input 
              type="text" 
              v-model="cedulaEmpleado" 
              @input="validarCedula"
              placeholder="Ej: 1712371994" 
              class="w-full p-2 border rounded"
              maxlength="10"
            >
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Fecha Inicio:</label>
            <input type="date" v-model="fechaInicio" class="w-full p-2 border rounded">
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Fecha Fin:</label>
            <input type="date" v-model="fechaFin" class="w-full p-2 border rounded">
          </div>
        </div>
        
      </div>
      <button @click="generarReporteHorasExtra" class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition">
        Generar Reporte
      </button>
    </div>

    <OrganigramaJefes v-if="mostrarOrganigrama" :jefes="jefes" />
  </div>
</template>