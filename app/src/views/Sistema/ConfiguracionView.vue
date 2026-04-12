<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold mb-4">Configuración del Sistema</h1>
    <div class="bg-white p-6 rounded-lg shadow max-w-md">
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Tema</label>
        <select v-model="tema" class="w-full p-2 border rounded">
          <option value="light">Claro</option>
          <option value="dark">Oscuro</option>
        </select>
      </div>
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Idioma</label>
        <select v-model="idioma" class="w-full p-2 border rounded">
          <option value="es">Español</option>
          <option value="en">Inglés</option>
        </select>
      </div>
      <button @click="guardarConfig" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
        Guardar Cambios
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Swal from 'sweetalert2'

const tema = ref(localStorage.getItem('tema') || 'light')
const idioma = ref(localStorage.getItem('idioma') || 'es')

const guardarConfig = () => {
  localStorage.setItem('tema', tema.value)
  localStorage.setItem('idioma', idioma.value)
  Swal.fire('Éxito', 'Configuración guardada', 'success')
}
</script>
