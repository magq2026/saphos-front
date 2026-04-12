<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold mb-4">Logs del Sistema</h1>
    <div class="bg-white rounded-lg shadow overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-4 py-2 text-left">Fecha</th>
            <th class="px-4 py-2 text-left">Usuario</th>
            <th class="px-4 py-2 text-left">Acción</th>
            <th class="px-4 py-2 text-left">IP</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200">
          <tr v-for="log in logs" :key="log.id">
            <td class="px-4 py-2">{{ formatFecha(log.created_at) }}</td>
            <td class="px-4 py-2">{{ log.usuario_nombre }}</td>
            <td class="px-4 py-2">{{ log.accion }}</td>
            <td class="px-4 py-2">{{ log.ip_address }}</td>
          </tr>
          <tr v-if="logs.length === 0">
            <td colspan="4" class="px-4 py-8 text-center text-gray-500">No hay logs registrados</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const logs = ref([])

const formatFecha = (fecha) => {
  if (!fecha) return ''
  return new Date(fecha).toLocaleString()
}
</script>
