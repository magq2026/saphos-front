<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold mb-4">Dashboard del Sistema</h1>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="bg-white p-4 rounded-lg shadow">
        <h3 class="font-bold">Usuarios Activos</h3>
        <p class="text-2xl">{{ usuariosCount }}</p>
      </div>
      <div class="bg-white p-4 rounded-lg shadow">
        <h3 class="font-bold">Módulos</h3>
        <p class="text-2xl">2</p>
      </div>
      <div class="bg-white p-4 rounded-lg shadow">
        <h3 class="font-bold">Permisos Activos</h3>
        <p class="text-2xl">{{ permisosCount }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const usuariosCount = ref(0)
const permisosCount = ref(0)

onMounted(async () => {
  try {
    const res = await axios.get('/api/auth/admin/usuarios', {
      headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` }
    })
    usuariosCount.value = res.data.usuarios?.length || 0
  } catch (e) {}
})
</script>
