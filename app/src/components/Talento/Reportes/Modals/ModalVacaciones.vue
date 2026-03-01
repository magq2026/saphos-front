<!-- frontend/src/components/Talento/Reportes/modals/ModalVacaciones.vue -->
<template>
  <div v-if="show" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div class="bg-white rounded-lg shadow-xl w-11/12 md:w-3/4 lg:w-2/3 max-h-90vh overflow-hidden">
      <div class="flex justify-between items-center p-4 border-b">
        <h3 class="text-lg font-semibold">Vacaciones de {{ empleado.nombre_completo }}</h3>
        <button @click="$emit('close')" class="text-gray-500 hover:text-gray-700">
          ✕
        </button>
      </div>
      
      <div class="p-4 overflow-y-auto max-h-96">
        <div class="mb-4">
          <p><strong>Período:</strong> {{ fechaInicio }} - {{ fechaFin }}</p>
          <p><strong>Cédula:</strong> {{ empleado.cedula }}</p>
        </div>
        
        <div v-if="vacaciones.length > 0" class="overflow-x-auto">
          <table class="min-w-full">
            <thead class="bg-gray-100">
              <tr>
                <th class="py-2 px-3 text-left">Número</th>
                <th class="py-2 px-3 text-left">Fecha Desde</th>
                <th class="py-2 px-3 text-left">Fecha Hasta</th>
                <th class="py-2 px-3 text-left">Días</th>
                <th class="py-2 px-3 text-left">Estado</th>
                <th class="py-2 px-3 text-left">Legalizado</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="vacacion in vacaciones" :key="vacacion.id" class="border-b">
                <td class="py-2 px-3">{{ vacacion.numero }}</td>
                <td class="py-2 px-3">{{ formatFecha(vacacion.fecha_desde) }}</td>
                <td class="py-2 px-3">{{ formatFecha(vacacion.fecha_hasta) }}</td>
                <td class="py-2 px-3">{{ calcularDias(vacacion.fecha_desde, vacacion.fecha_hasta) }}</td>
                <td class="py-2 px-3">
                  <span :class="getEstadoClass(vacacion.estado)">
                    {{ vacacion.estado }}
                  </span>
                </td>
                <td class="py-2 px-3">
                  <span :class="vacacion.legalizado ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'" 
                        class="px-2 py-1 rounded text-xs">
                    {{ vacacion.legalizado ? 'Sí' : 'No' }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div v-else class="text-center py-8 text-gray-500">
          No hay vacaciones registradas en este período
        </div>
      </div>
      
      <div class="p-4 border-t flex justify-end">
        <button @click="$emit('close')" class="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded">
          Cerrar
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import apiLocal from '../../../../services/apiLocal2'

const props = defineProps({
  show: Boolean,
  empleado: Object,
  fechaInicio: String,
  fechaFin: String
})

const emit = defineEmits(['close'])
const vacaciones = ref([])

watch(() => props.show, async (isVisible) => {
  if (isVisible && props.empleado) {
    await cargarVacaciones()
  }
})

const cargarVacaciones = async () => {
  try {
    const params = {
      empl_id: props.empleado.empl_id,
      fecha_inicio: props.fechaInicio,
      fecha_fin: props.fechaFin
    }
    
    const response = await apiLocal.get('/vacaciones-empleado/', { params })
    vacaciones.value = response.data
  } catch (error) {
    console.error('Error al cargar vacaciones:', error)
    vacaciones.value = []
  }
}

const formatFecha = (fecha) => {
  return new Date(fecha).toLocaleDateString('es-ES')
}

const calcularDias = (fechaDesde, fechaHasta) => {
  const desde = new Date(fechaDesde)
  const hasta = new Date(fechaHasta)
  const diffTime = Math.abs(hasta - desde)
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
}

const getEstadoClass = (estado) => {
  const clases = {
    'Autorizado': 'bg-green-100 text-green-800 px-2 py-1 rounded text-xs',
    'Pendiente': 'bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs',
    'No Autorizado': 'bg-red-100 text-red-800 px-2 py-1 rounded text-xs'
  }
  return clases[estado] || 'bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs'
}
</script>