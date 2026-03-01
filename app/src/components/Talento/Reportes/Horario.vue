<script setup>
import { ref } from "vue"
import apiLocal from '../../../services/apiLocal'
import { RolePermissions } from '@/utils/rolePermissions';
const filtro = RolePermissions.getEmpleadosPermitidos();
if (filtro.modo === 'restringido') params.append('empleado_id', filtro.empleado_id);

const baseURL = apiLocal.defaults.baseURL

// Corrección: inicializar directamente el string del mes
const today = new Date()
const month = String(today.getMonth() + 1).padStart(2, '0')
const selectedMonth = ref(`${today.getFullYear()}-${month}`)

const search = ref("")
const loading = ref(false)

const excelHorarioPlanificado = async () => {
  try {
    loading.value = true
    const [anio, mes] = selectedMonth.value.split("-")

    const url = `${baseURL}/endpoints/horario-planificado?anio=${anio}&mes=${parseInt(mes)}`

    const response = await apiLocal.get(url, {
      responseType: "blob"
    })

    const blob = new Blob([response.data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    })
    const downloadUrl = URL.createObjectURL(blob)

    const a = document.createElement("a")
    a.href = downloadUrl
    a.download = `b1-reporte_planificado_${anio}_${mes}.xlsx`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(downloadUrl)
  } catch (err) {
    console.error("Error al descargar el Excel:", err)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="mx-auto p-4">

    <div class="flex flex-wrap gap-2 items-center mb-4">
      <!-- Mes/Año -->
      <input
        v-model="selectedMonth"
        type="month"
        class="border p-2 rounded w-[170px]"
      />

      <!-- Búsqueda -->
      <input
        v-model="search"
        type="text"
        placeholder="Buscar empleado..."
        class="border p-2 rounded w-full sm:w-64"
      />

      <!-- Botón de filtro -->
      <button
        @click="fetchReport"
        class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition"
      >
        Filtrar
      </button>

      <!-- Botón de descarga -->
      <button
        @click="excelHorarioPlanificado"
        :disabled="loading"
        class="cursor-pointer border border-green-400 bg-green-200 text-black px-4 py-2 rounded hover:bg-orange-600 hover:border-orange-600 hover:text-white transition"
      >
        <span v-if="loading">Descargando...</span>
        <span v-else>b1 | Planificado</span>
      </button>
    </div>

    <!-- Spinner de carga -->
    <div v-if="loading" class="flex justify-center items-center mt-6">
      <svg class="animate-spin h-6 w-6 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
      </svg>
      <span class="ml-2 text-blue-600 font-medium">Generando Excel...</span>
    </div>
  </div>
</template>
