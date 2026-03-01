<template>
  <div class="p-6">
    <h2 class="text-2xl font-bold mb-4">Reporte Laboral Consolidado</h2>

    <div class="mb-4">
      <label for="empl_id" class="block text-sm font-medium text-gray-700">Código del Empleado</label>
      <input
        v-model.number="empl_id"
        type="number"
        id="empl_id"
        class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring focus:ring-indigo-200"
      />
      <button
        @click="obtenerReporte"
        class="mt-2 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
      >
        Cargar Reporte
      </button>
    </div>

    <div v-if="loading" class="text-blue-500">Cargando reporte...</div>
    <div v-if="error" class="text-red-500">{{ error }}</div>

    <div v-if="reporte.length" class="overflow-x-auto">
      <table class="min-w-full bg-white border border-gray-300 rounded-lg shadow">
        <thead class="bg-gray-100">
        <tr>
          <th class="py-2 px-4 border-b">Fecha</th>
          <th class="py-2 px-4 border-b">Horario</th>
          <th class="py-2 px-4 border-b">Estado</th>
          <th class="py-2 px-4 border-b">Atraso</th>
          <th class="py-2 px-4 border-b">Salida Anticipada</th>
          <th class="py-2 px-4 border-b">Horas Reales</th>
        </tr>
        </thead>
        <tbody>
        <tr v-for="fila in reporte" :key="fila.codigo_empleado + fila.fecha_trabajo">
          <td class="py-2 px-4 border-b text-center">{{ formatDate(fila.fecha_trabajo) }}</td>
          <td class="py-2 px-4 border-b">{{ fila.codigo_horario }}</td>
          <td class="py-2 px-4 border-b">{{ fila.estado_dia }}</td>
          <td class="py-2 px-4 border-b text-center">{{ fila.atraso }}</td>
          <td class="py-2 px-4 border-b text-center">{{ fila.salida_anticipada }}</td>
          <td class="py-2 px-4 border-b text-center">{{ fila.horas_trabajadas_reales }}</td>
        </tr>
        </tbody>
      </table>
    </div>

    <div v-if="!reporte.length && !loading && !error" class="text-gray-500 mt-4">
      No hay datos para mostrar.
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import apiLocal from '../../../services/apiLocal'

const empl_id = ref(null)
const reporte = ref([])
const loading = ref(false)
const error = ref(null)

const obtenerReporte = async () => {
  if (!empl_id.value) {
    error.value = 'Por favor ingresa un código de empleado'
    return
  }

  loading.value = true
  error.value = null

  try {
    const response = await apiLocal.get(`/endpoints/reportes/consolidado/${empl_id.value}`)
    reporte.value = response.data
  } catch (err) {
    console.error('Error al obtener reporte:', err)
    error.value = 'No se pudo cargar el reporte.'
  } finally {
    loading.value = false
  }
}

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  const options = { year: 'numeric', month: 'long', day: 'numeric' }
  return new Date(dateString).toLocaleDateString('es-ES', options)
}
</script>