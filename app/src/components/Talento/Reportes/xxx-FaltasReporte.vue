<template>
  <div class="p-6">
    <h2 class="text-xl font-bold mb-4">Exportar Horario Planificado</h2>

    <form @submit.prevent="generarReporte" class="space-y-4">
      <div>
        <label class="block mb-1">Cédula del empleado</label>
        <input
          v-model="cedula"
          type="text"
          class="border px-3 py-2 w-full"
          required
        />
      </div>

      <div>
        <label class="block mb-1">Desde</label>
        <input
          v-model="desde"
          type="date"
          class="border px-3 py-2 w-full"
          required
        />
      </div>

      <div>
        <label class="block mb-1">Hasta</label>
        <input
          v-model="hasta"
          type="date"
          class="border px-3 py-2 w-full"
          required
        />
      </div>

      <button
        type="submit"
        class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
      >
        Descargar Excel
      </button>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const cedula = ref('')
const desde = ref('')
const hasta = ref('')

const generarReporte = async () => {
  if (!cedula.value || !desde.value || !hasta.value) {
    alert('Todos los campos son obligatorios.')
    return
  }

  // URL correcta de la API de FastAPI
  const url = `http://localhost:8000/api/v1/endpoints/falta?cedula=${cedula.value}&desde=${desde.value}&hasta=${hasta.value}`;

  try {
    const response = await fetch(url)
    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Error ${response.status}: ${errorText}`)
    }

    const blob = await response.blob()
    const downloadUrl = window.URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = downloadUrl
    // La extensión del archivo debe ser .xlsx
    const filename = `reporte_asistencias_${cedula.value}_${desde.value}_al_${hasta.value}.xlsx`
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(downloadUrl)
    
  } catch (error) {
    console.error('Error al generar el reporte:', error)
    alert(`No se pudo generar el reporte. Detalle: ${error.message}`)
  }
}
</script>