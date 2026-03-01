<!-- src/components/Talento/Reportes/Usuarios.vue -->

<template>
  <div class="p-6 w-full">
    <h2 class="text-2xl font-bold mb-4">Listado de Usuarios</h2>

    <div v-if="loading" class="text-blue-500">Cargando usuarios...</div>
    <div v-if="error" class="text-red-500">Error al cargar los usuarios: {{ error }}</div>

    <div v-if="usuarios.length" class="overflow-x-auto">
      <table class="min-w-full bg-white border border-gray-300 rounded-lg shadow">
        <thead class="bg-gray-100">
        <tr>
          <th class="py-2 px-4 border-b">ID</th>
          <th class="py-2 px-4 border-b">Usuario</th>
          <th class="py-2 px-4 border-b">Fecha de Creación</th>
          <th class="py-2 px-4 border-b">Estado</th>
          <th class="py-2 px-4 border-b">Fecha de Vencimiento</th>
        </tr>
        </thead>
        <tbody>
        <tr v-for="usuario in usuarios" :key="usuario.id" class="hover:bg-gray-50">
          <td class="py-2 px-4 border-b text-center">{{ usuario.id }}</td>
          <td class="py-2 px-4 border-b">{{ usuario.usuario }}</td>
          <td class="py-2 px-4 border-b text-center">{{ formatDate(usuario.fecha_creacion) }}</td>
          <td class="py-2 px-4 border-b text-center">{{ usuario.estado }}</td>
          <td class="py-2 px-4 border-b text-center">{{ formatDate(usuario.fecha_vencimiento) }}</td>
        </tr>
        </tbody>
      </table>
    </div>

    <div v-if="!usuarios.length && !loading && !error" class="text-gray-500">
      No hay usuarios registrados.
    </div>
  </div>
</template>

<script setup>
  import { ref, onMounted } from 'vue'
  import apiLocal from '../../../services/apiLocal'

  const usuarios = ref([])
  const loading = ref(false)
  const error = ref(null)

  const obtenerUsuarios = async () => {
    loading.value = true
    try {
      const response = await apiLocal.get('/endpoints/test') 
      usuarios.value = response.data
    } catch (err) {
      console.error('Error al obtener usuarios:', err)
      error.value = 'No se pudo cargar la lista de usuarios.'
    } finally {
      loading.value = false
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const options = { year: 'numeric', month: 'long', day: 'numeric' }
    return new Date(dateString).toLocaleDateString('es-ES', options)
  }

  onMounted(() => {
    obtenerUsuarios()
  })
</script>