<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold mb-6">Panel de Permisos</h1>
    
    <!-- Selector de usuario -->
    <div class="mb-6 bg-white p-4 rounded-lg shadow">
      <label class="block text-sm font-medium mb-2">Seleccionar Usuario</label>
      <select v-model="selectedUserId" @change="cargarPermisosUsuario" class="w-full p-2 border rounded">
        <option value="">-- Seleccione un usuario --</option>
        <option v-for="u in usuarios" :key="u.id" :value="u.id">
          {{ u.nombre }} {{ u.apellido }} ({{ u.rol }})
        </option>
      </select>
    </div>
    
    <!-- Información del usuario -->
    <div v-if="usuarioSeleccionado" class="bg-white p-4 rounded-lg shadow mb-6">
      <h3 class="font-bold text-lg mb-2">{{ usuarioSeleccionado.nombre }} {{ usuarioSeleccionado.apellido }}</h3>
      <p class="text-gray-600">Rol: {{ usuarioSeleccionado.rol }}</p>
      <p class="text-gray-600">Cédula: {{ usuarioSeleccionado.cedula }}</p>
    </div>
    
    <!-- Permisos del usuario -->
    <div v-if="selectedUserId" class="bg-white rounded-lg shadow overflow-hidden">
      <div class="bg-gray-100 px-4 py-3 font-bold border-b">
        Permisos del Usuario
      </div>
      
      <div class="divide-y">
        <div v-for="permiso in todosPermisos" :key="permiso.codigo" 
             class="flex justify-between items-center px-4 py-3 hover:bg-gray-50">
          <div>
            <div class="font-medium">{{ permiso.nombre }}</div>
            <div class="text-sm text-gray-500">{{ permiso.descripcion }}</div>
            <div class="text-xs text-gray-400">Módulo: {{ permiso.modulo }}</div>
          </div>
          <div class="flex items-center gap-3">
            <span v-if="permiso.tiene" class="text-green-600 text-sm">
              ✓ Activo
              <span v-if="permiso.tipo === 'specific'" class="text-xs text-gray-500">(personalizado)</span>
            </span>
            <button 
              v-if="!permiso.tiene"
              @click="asignarPermiso(permiso.codigo)"
              class="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
            >
              Asignar
            </button>
            <button 
              v-else-if="permiso.tipo === 'specific'"
              @click="revocarPermiso(permiso.codigo)"
              class="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
            >
              Revocar
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Logs de auditoría -->
    <div class="mt-8 bg-white rounded-lg shadow overflow-hidden">
      <div class="bg-gray-100 px-4 py-3 font-bold border-b">
        Logs de Auditoría
      </div>
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-2 text-left text-xs">Fecha</th>
              <th class="px-4 py-2 text-left text-xs">Usuario</th>
              <th class="px-4 py-2 text-left text-xs">Acción</th>
              <th class="px-4 py-2 text-left text-xs">Detalles</th>
              <th class="px-4 py-2 text-left text-xs">IP</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr v-for="log in logs" :key="log.id">
              <td class="px-4 py-2 text-sm">{{ formatFecha(log.created_at) }}</td>
              <td class="px-4 py-2 text-sm">{{ log.usuario_nombre }}</td>
              <td class="px-4 py-2 text-sm">
                <span :class="log.accion === 'GRANT' ? 'text-green-600' : 'text-red-600'">
                  {{ log.accion }}
                </span>
              </td>
              <td class="px-4 py-2 text-sm">{{ log.detalles }}</td>
              <td class="px-4 py-2 text-sm">{{ log.ip_address }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>

  import { ref, onMounted } from 'vue'
  import axios from 'axios'
  import Swal from 'sweetalert2'

  const API_URL = import.meta.env.VITE_API_URL || 'http://192.168.91.21:8080'

  const usuarios = ref([])
  const selectedUserId = ref('')
  const usuarioSeleccionado = ref(null)
  const todosPermisos = ref([])
  const logs = ref([])

  const getToken = () => localStorage.getItem('auth_token')

  const cargarUsuarios = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/auth/admin/usuarios`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      })
      usuarios.value = res.data.usuarios || []
    } catch (error) {
      console.error('Error cargando usuarios:', error)
    }
  }

  const cargarPermisosUsuario = async () => {
    if (!selectedUserId.value) return
    
    try {
      // Cargar todos los permisos disponibles
      const resPermisos = await axios.get(`${API_URL}/api/auth/v2/permisos/`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      })
      
      // Cargar permisos del usuario
      const resUsuario = await axios.get(`${API_URL}/api/auth/v2/permisos/usuario/${selectedUserId.value}`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      })
      
      const permisosUsuario = resUsuario.data.permisos || []
      const permisosMap = new Map()
      permisosUsuario.forEach(p => {
        permisosMap.set(p.codigo, { tiene: true, tipo: p.tipo })
      })
      
      todosPermisos.value = (resPermisos.data.permisos || []).map(p => ({
        ...p,
        tiene: permisosMap.has(p.codigo),
        tipo: permisosMap.get(p.codigo)?.tipo || 'default'
      }))
      
      // Buscar información del usuario
      usuarioSeleccionado.value = usuarios.value.find(u => u.id === parseInt(selectedUserId.value))
      
    } catch (error) {
      console.error('Error cargando permisos:', error)
    }
  }

  const asignarPermiso = async (permisoCodigo) => {
    const result = await Swal.fire({
      title: 'Asignar Permiso',
      text: `¿Desea asignar el permiso a este usuario?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, asignar',
      cancelButtonText: 'Cancelar'
    })
    
    if (result.isConfirmed) {
      try {
        await axios.post(`${API_URL}/api/auth/v2/permisos/asignar`, {
          usuario_id: parseInt(selectedUserId.value),
          permiso_codigo: permisoCodigo
        }, {
          headers: { Authorization: `Bearer ${getToken()}` }
        })
        
        Swal.fire('Éxito', 'Permiso asignado correctamente', 'success')
        cargarPermisosUsuario()
      } catch (error) {
        Swal.fire('Error', error.response?.data?.detail || 'Error al asignar permiso', 'error')
      }
    }
  }

  const revocarPermiso = async (permisoCodigo) => {
    const result = await Swal.fire({
      title: 'Revocar Permiso',
      text: `¿Desea revocar este permiso?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, revocar',
      cancelButtonText: 'Cancelar'
    })
    
    if (result.isConfirmed) {
      try {
        await axios.delete(`${API_URL}/api/auth/v2/permisos/revocar`, {
          params: {
            usuario_id: parseInt(selectedUserId.value),
            permiso_codigo: permisoCodigo
          },
          headers: { Authorization: `Bearer ${getToken()}` }
        })
        
        Swal.fire('Éxito', 'Permiso revocado correctamente', 'success')
        cargarPermisosUsuario()
      } catch (error) {
        Swal.fire('Error', error.response?.data?.detail || 'Error al revocar permiso', 'error')
      }
    }
  }

  const formatFecha = (fecha) => {
    if (!fecha) return ''
    return new Date(fecha).toLocaleString()
  }

  onMounted(() => {
    cargarUsuarios()
  })
  
</script>
