<template>
  <div class="p-6 max-w-2xl mx-auto">
    <h1 class="text-2xl font-bold mb-6">Editar Usuario</h1>
    
    <form @submit.prevent="actualizarUsuario" class="space-y-4">
      <div>
        <label class="block text-sm font-medium mb-1">Cédula</label>
        <input
          v-model="form.cedula"
          type="text"
          disabled
          class="w-full p-2 border rounded bg-gray-100"
        />
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-1">Nombre</label>
        <input
          v-model="form.nombre"
          type="text"
          required
          class="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
        />
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-1">Apellido</label>
        <input
          v-model="form.apellido"
          type="text"
          required
          class="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
        />
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-1">Email</label>
        <input
          v-model="form.email"
          type="email"
          required
          class="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
        />
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-1">Rol</label>
        <select v-model="form.rol" class="w-full p-2 border rounded">
          <option value="USER">Usuario</option>
          <option value="STAFF">Staff</option>
          <option value="HOD">Jefe de Departamento</option>
          <option value="SUPER_HOD">Super Jefe</option>
          <option value="SUPERVISOR">Supervisor</option>
          <option value="ADMIN">Administrador</option>
          <option value="SUPER_ADMIN">Super Administrador</option>
        </select>
      </div>
      
      <div class="flex gap-3 pt-4">
        <button
          type="button"
          @click="$router.back()"
          class="px-4 py-2 border rounded hover:bg-gray-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          :disabled="cargando"
          class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {{ cargando ? 'Guardando...' : 'Guardar Cambios' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import Swal from 'sweetalert2'

const route = useRoute()
const router = useRouter()
const cargando = ref(false)

const form = ref({
  cedula: '',
  nombre: '',
  apellido: '',
  email: '',
  rol: 'USER'
})

const cargarUsuario = async () => {
  try {
    const token = localStorage.getItem('auth_token')
    const res = await axios.get(`/api/auth/admin/usuarios/${route.params.id}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    form.value = res.data.usuario
  } catch (error) {
    Swal.fire('Error', 'Error al cargar usuario', 'error')
    router.push('/sistema/usuarios')
  }
}

const actualizarUsuario = async () => {
  cargando.value = true
  try {
    const token = localStorage.getItem('auth_token')
    await axios.put(`/api/auth/admin/usuarios/${route.params.id}`, form.value, {
      headers: { Authorization: `Bearer ${token}` }
    })
    
    Swal.fire('Éxito', 'Usuario actualizado correctamente', 'success')
    router.push('/sistema/usuarios')
  } catch (error) {
    Swal.fire('Error', error.response?.data?.mensaje || 'Error al actualizar', 'error')
  } finally {
    cargando.value = false
  }
}

onMounted(() => {
  cargarUsuario()
})
</script>
