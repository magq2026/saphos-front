<!-- frontend/src/components/Talento/Reportes/modals/ModalTimbres.vue -->
<template>
  <div v-if="show" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div class="bg-white rounded-lg shadow-xl w-11/12 md:w-3/4 lg:w-2/3 max-h-90vh overflow-hidden">
      <div class="flex justify-between items-center p-4 border-b">
        <h3 class="text-lg font-semibold">Timbres de {{ empleado.nombre_completo }}</h3>
        <button @click="$emit('close')" class="text-gray-500 hover:text-gray-700">
          ✕
        </button>
      </div>
      
      <div class="p-4 overflow-y-auto max-h-96">
        <div class="mb-4">
          <p><strong>Período:</strong> {{ fechaInicio }} - {{ fechaFin }}</p>
          <p><strong>Cédula:</strong> {{ empleado.cedula }}</p>
        </div>
        
        <div v-if="timbres.length > 0" class="overflow-x-auto">
          <table class="min-w-full">
            <thead class="bg-gray-100">
              <tr>
                <th class="py-2 px-3 text-left">Fecha</th>
                <th class="py-2 px-3 text-left">Hora</th>
                <th class="py-2 px-3 text-left">Acción</th>
                <th class="py-2 px-3 text-left">Reloj</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="timbre in timbres" :key="timbre.id" class="border-b">
                <td class="py-2 px-3">{{ timbre.fecha }}</td>
                <td class="py-2 px-3">{{ timbre.hora }}</td>
                <td class="py-2 px-3">
                  <span :class="getBadgeClass(timbre.accion)">
                    {{ getAccionText(timbre.accion) }}
                  </span>
                </td>
                <td class="py-2 px-3">{{ timbre.codigo_reloj || 'N/A' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div v-else class="text-center py-8 text-gray-500">
          No hay timbres registrados en este período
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
const timbres = ref([])

// Cargar timbres cuando el modal se abre
watch(() => props.show, async (isVisible) => {
  if (isVisible && props.empleado) {
    await cargarTimbres()
  }
})

const cargarTimbres = async () => {
  try {
    const params = {
      codigo_empleado: props.empleado.codigo_empleado,
      fecha_inicio: props.fechaInicio,
      fecha_fin: props.fechaFin
    }
    
    const response = await apiLocal.get('/timbres-empleado/', { params })
    timbres.value = response.data
  } catch (error) {
    console.error('Error al cargar timbres:', error)
    timbres.value = []
  }
}

const getAccionText = (accion) => {
  const acciones = {
    '0': 'Entrada',
    '1': 'Salida',
    '2': 'Fin Alimentación',
    '3': 'Inicio Alimentación'
  }
  return acciones[accion] || accion
}

const getBadgeClass = (accion) => {
  const classes = {
    '0': 'bg-green-100 text-green-800 px-2 py-1 rounded text-xs',
    '1': 'bg-red-100 text-red-800 px-2 py-1 rounded text-xs',
    '2': 'bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs',
    '3': 'bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs'
  }
  return classes[accion] || 'bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs'
}
</script>