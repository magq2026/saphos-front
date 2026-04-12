<template>
  <div>
    <!-- Barra de búsqueda y acciones -->
    <div class="flex justify-between items-center mb-4 flex-wrap gap-2">
      <div class="flex space-x-4">
        <div class="relative">
          <input
            v-model="searchTerm"
            type="text"
            placeholder="Buscar por apellido o cédula..."
            class="pl-10 pr-4 py-2 border rounded-lg w-80 focus:outline-none focus:ring-2 focus:ring-blue-500"
            @keyup.enter="searchUsers"
          />
          <i class="fas fa-search absolute left-3 top-3 text-gray-400"></i>
        </div>
        <button
          @click="searchUsers"
          class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          Buscar
        </button>
      </div>
      <div class="flex space-x-2">
        <button
          @click="exportToExcel"
          class="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
        >
          <i class="fas fa-file-excel mr-2"></i>Excel
        </button>
        <button
          @click="exportToPDF"
          class="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
        >
          <i class="fas fa-file-pdf mr-2"></i>PDF
        </button>
        <button
          @click="openCreateModal"
          class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          <i class="fas fa-plus mr-2"></i>Nuevo Usuario
        </button>
      </div>
    </div>

    <!-- DataTable -->
    <div class="overflow-x-auto">
      <table class="min-w-full bg-white border">
        <thead class="bg-gray-100">
          <tr>
            <th class="px-4 py-2 border">ID</th>
            <th class="px-4 py-2 border">Cédula</th>
            <th class="px-4 py-2 border">Nombre</th>
            <th class="px-4 py-2 border">Apellido</th>
            <th class="px-4 py-2 border">Rol</th>
            <th class="px-4 py-2 border">Estado</th>
            <th class="px-4 py-2 border">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td colspan="7" class="text-center py-4">
              <i class="fas fa-spinner fa-spin mr-2"></i>Cargando...
            </td>
          </tr>
          <tr v-else-if="users.length === 0">
            <td colspan="7" class="text-center py-4 text-gray-500">
              No hay usuarios registrados
            </td>
          </tr>
          <tr v-for="user in users" :key="user.id" class="hover:bg-gray-50">
            <td class="px-4 py-2 border text-center">{{ user.id }}</td>
            <td class="px-4 py-2 border">{{ user.cedula }}</td>
            <td class="px-4 py-2 border">{{ user.nombre }}</td>
            <td class="px-4 py-2 border">{{ user.apellido }}</td>
            <td class="px-4 py-2 border">
              <span :class="getRolBadgeClass(user.rol)">
                {{ user.rol }}
              </span>
            </td>
            <td class="px-4 py-2 border text-center">
              <button
                @click="toggleUserStatus(user)"
                :class="user.activo ? 'text-green-500' : 'text-red-500'"
                class="px-2 py-1 rounded hover:opacity-70"
              >
                <i :class="user.activo ? 'fas fa-check-circle' : 'fas fa-times-circle'"></i>
                {{ user.activo ? 'Activo' : 'Inactivo' }}
              </button>
            </td>
            <td class="px-4 py-2 border text-center">
              <button
                @click="viewUser(user)"
                class="text-blue-500 hover:text-blue-700 mr-2"
                title="Ver"
              >
                <i class="fas fa-eye"></i>
              </button>
              <button
                @click="editUser(user)"
                class="text-yellow-500 hover:text-yellow-700 mr-2"
                title="Editar"
              >
                <i class="fas fa-edit"></i>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Paginación -->
    <div class="flex justify-between items-center mt-4">
      <div class="text-sm text-gray-500">
        Mostrando {{ (currentPage - 1) * pageSize + 1 }} a {{ Math.min(currentPage * pageSize, total) }} de {{ total }} usuarios
      </div>
      <div class="flex space-x-2">
        <button
          @click="prevPage"
          :disabled="currentPage === 1"
          class="px-3 py-1 border rounded disabled:opacity-50"
        >
          Anterior
        </button>
        <span class="px-3 py-1">{{ currentPage }} / {{ totalPages }}</span>
        <button
          @click="nextPage"
          :disabled="currentPage === totalPages"
          class="px-3 py-1 border rounded disabled:opacity-50"
        >
          Siguiente
        </button>
      </div>
    </div>

    <!-- Modal Ver/Editar Usuario -->
    <div v-if="showModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg w-96 max-w-md p-6">
        <h2 class="text-xl font-bold mb-4">{{ isEditing ? 'Editar Usuario' : 'Ver Usuario' }}</h2>
        
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">Cédula</label>
            <input
              v-model="selectedUser.cedula"
              type="text"
              :disabled="!isEditing"
              class="mt-1 block w-full border rounded-md px-3 py-2"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Nombre</label>
            <input
              v-model="selectedUser.nombre"
              type="text"
              :disabled="!isEditing"
              class="mt-1 block w-full border rounded-md px-3 py-2"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Apellido</label>
            <input
              v-model="selectedUser.apellido"
              type="text"
              :disabled="!isEditing"
              class="mt-1 block w-full border rounded-md px-3 py-2"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Rol</label>
            <select
              v-model="selectedUser.rol"
              :disabled="!isEditing"
              class="mt-1 block w-full border rounded-md px-3 py-2"
            >
              <option v-for="rol in roles" :key="rol" :value="rol">{{ rol }}</option>
            </select>
          </div>
        </div>

        <div class="flex justify-end space-x-3 mt-6">
          <button
            @click="closeModal"
            class="px-4 py-2 border rounded-lg hover:bg-gray-100"
          >
            Cancelar
          </button>
          <button
            v-if="isEditing"
            @click="saveUser"
            class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import Swal from 'sweetalert2'
import api from '@/services/api'

const users = ref([])
const roles = ref(['USER', 'STAFF', 'HOD', 'SUPER_HOD', 'SUPERVISOR', 'ADMIN', 'SUPER_ADMIN'])
const searchTerm = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const loading = ref(false)
const showModal = ref(false)
const selectedUser = ref({})
const isEditing = ref(false)

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

const getRolBadgeClass = (rol) => {
  const classes = {
    'SUPER_ADMIN': 'bg-red-100 text-red-800',
    'ADMIN': 'bg-orange-100 text-orange-800',
    'SUPERVISOR': 'bg-blue-100 text-blue-800',
    'HOD': 'bg-green-100 text-green-800',
    'SUPER_HOD': 'bg-purple-100 text-purple-800',
    'STAFF': 'bg-yellow-100 text-yellow-800',
    'USER': 'bg-gray-100 text-gray-800'
  }
  const clase = classes[rol] || classes['USER']
  return 'px-2 py-1 rounded text-xs font-medium ' + clase
}

const loadUsers = async () => {
  loading.value = true
  try {
    const response = await api.get('/auth/admin/usuarios', {
      params: {
        page: currentPage.value,
        limit: pageSize.value,
        search: searchTerm.value
      }
    })
    users.value = response.data.usuarios || []
    total.value = response.data.total || 0
  } catch (error) {
    console.error('Error loading users:', error)
    Swal.fire('Error', 'No se pudieron cargar los usuarios', 'error')
  } finally {
    loading.value = false
  }
}

const searchUsers = () => {
  currentPage.value = 1
  loadUsers()
}

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
    loadUsers()
  }
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
    loadUsers()
  }
}

const toggleUserStatus = async (user) => {
  const result = await Swal.fire({
    title: (user.activo ? 'Desactivar' : 'Activar') + ' usuario?',
    text: '¿Estás seguro de ' + (user.activo ? 'desactivar' : 'activar') + ' a ' + user.nombre + ' ' + user.apellido + '?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí',
    cancelButtonText: 'Cancelar'
  })
  
  if (result.isConfirmed) {
    try {
      await api.put('/auth/admin/usuarios/' + user.id + '/estado', {
        activo: !user.activo
      })
      user.activo = !user.activo
      Swal.fire('Éxito', 'Usuario ' + (user.activo ? 'activado' : 'desactivado') + ' correctamente', 'success')
    } catch (error) {
      Swal.fire('Error', 'No se pudo cambiar el estado', 'error')
    }
  }
}

const viewUser = (user) => {
  selectedUser.value = { ...user }
  isEditing.value = false
  showModal.value = true
}

const editUser = (user) => {
  selectedUser.value = { ...user }
  isEditing.value = true
  showModal.value = true
}

const openCreateModal = () => {
  selectedUser.value = {
    id: null,
    cedula: '',
    nombre: '',
    apellido: '',
    rol: 'USER',
    activo: true
  }
  isEditing.value = true
  showModal.value = true
}

const saveUser = async () => {
  try {
    if (selectedUser.value.id) {
      await api.put('/auth/admin/usuarios/' + selectedUser.value.id, selectedUser.value)
      Swal.fire('Éxito', 'Usuario actualizado correctamente', 'success')
    } else {
      await api.post('/auth/admin/usuarios', selectedUser.value)
      Swal.fire('Éxito', 'Usuario creado correctamente', 'success')
    }
    closeModal()
    loadUsers()
  } catch (error) {
    Swal.fire('Error', 'No se pudo guardar el usuario', 'error')
  }
}

const closeModal = () => {
  showModal.value = false
  selectedUser.value = {}
}

const exportToExcel = async () => {
  try {
    const response = await api.get('/auth/admin/usuarios/export/excel', {
      responseType: 'blob'
    })
    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'usuarios.xlsx')
    document.body.appendChild(link)
    link.click()
    link.remove()
    Swal.fire('Éxito', 'Archivo Excel generado', 'success')
  } catch (error) {
    Swal.fire('Error', 'No se pudo exportar', 'error')
  }
}

const exportToPDF = async () => {
  try {
    const response = await api.get('/auth/admin/usuarios/export/pdf', {
      responseType: 'blob'
    })
    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'usuarios.pdf')
    document.body.appendChild(link)
    link.click()
    link.remove()
    Swal.fire('Éxito', 'Archivo PDF generado', 'success')
  } catch (error) {
    Swal.fire('Error', 'No se pudo exportar', 'error')
  }
}

onMounted(() => {
  loadUsers()
})
</script>
