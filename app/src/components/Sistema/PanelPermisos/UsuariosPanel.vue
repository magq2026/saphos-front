<template>
  <div class="space-y-6">
    <!-- Header con estadísticas -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div class="flex items-center">
          <div class="p-3 bg-blue-100 rounded-xl">
            <i class="fas fa-users text-blue-600 text-lg"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-500">Total Usuarios</p>
            <p class="text-2xl font-bold text-gray-800">{{ stats.total }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div class="flex items-center">
          <div class="p-3 bg-green-100 rounded-xl">
            <i class="fas fa-user-check text-green-600 text-lg"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-500">Activos</p>
            <p class="text-2xl font-bold text-green-600">{{ stats.activos }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div class="flex items-center">
          <div class="p-3 bg-red-100 rounded-xl">
            <i class="fas fa-user-times text-red-600 text-lg"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-500">Inactivos</p>
            <p class="text-2xl font-bold text-red-600">{{ stats.inactivos }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div class="flex items-center">
          <div class="p-3 bg-purple-100 rounded-xl">
            <i class="fas fa-user-shield text-purple-600 text-lg"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-500">Administradores</p>
            <p class="text-2xl font-bold text-purple-600">{{ stats.administradores }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Filtros y búsqueda -->
    <div class="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
      <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div>
          <label class="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
            <i class="fas fa-search mr-1"></i> Buscar
          </label>
          <input
            v-model="filters.search"
            type="text"
            placeholder="Cédula o apellido..."
            class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            @input="applyFilters"
          />
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
            <i class="fas fa-tag mr-1"></i> Rol
          </label>
          <select
            v-model="filters.rol"
            class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            @change="applyFilters"
          >
            <option value="">Todos los roles</option>
            <option v-for="rol in roles" :key="rol" :value="rol">{{ rol }}</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
            <i class="fas fa-circle mr-1"></i> Estado
          </label>
          <select
            v-model="filters.activo"
            class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            @change="applyFilters"
          >
            <option value="">Todos</option>
            <option :value="true">Activos</option>
            <option :value="false">Inactivos</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
            <i class="fas fa-layer-group mr-1"></i> Filas por página
          </label>
          <select
            v-model="pageSize"
            class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            @change="currentPage = 1"
          >
            <option :value="10">10</option>
            <option :value="25">25</option>
            <option :value="50">50</option>
            <option :value="100">100</option>
          </select>
        </div>
        <div class="flex items-end gap-2">
          <button
            @click="clearFilters"
            class="flex-1 px-4 py-2 text-sm bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-all"
          >
            <i class="fas fa-eraser mr-1"></i> Limpiar
          </button>
          <button
            @click="openCreateModal"
            class="flex-1 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
          >
            <i class="fas fa-plus mr-1"></i> Nuevo
          </button>
        </div>
      </div>
    </div>

    <!-- Tabla de usuarios -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gradient-to-r from-gray-50 to-gray-100">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider w-16">ID</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider w-28">Cédula</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider w-36">Apellido</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider w-36">Nombre</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider w-28">Rol</th>
              <th class="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider w-24">Estado</th>
              <th class="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider w-40">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200 bg-white">
            <tr v-if="loading">
              <td colspan="7" class="px-4 py-12 text-center">
                <div class="flex flex-col items-center justify-center">
                  <i class="fas fa-spinner fa-spin text-3xl text-blue-500 mb-3"></i>
                  <p class="text-gray-500">Cargando usuarios...</p>
                </div>
              </td>
            </tr>
            <tr v-else-if="filteredUsers.length === 0">
              <td colspan="7" class="px-4 py-12 text-center">
                <div class="flex flex-col items-center justify-center">
                  <i class="fas fa-users text-4xl text-gray-300 mb-3"></i>
                  <p class="text-gray-500">No se encontraron usuarios</p>
                  <p class="text-xs text-gray-400 mt-1">Total en sistema: {{ users.length }} usuarios</p>
                </div>
              </td>
            </tr>
            <tr v-else v-for="user in paginatedUsers" :key="user.id" class="hover:bg-gray-50 transition-colors">
              <td class="px-4 py-3 text-sm font-medium text-gray-900">{{ user.id }}</td>
              <td class="px-4 py-3 text-sm text-gray-700 font-mono">{{ user.cedula || '-' }}</td>
              <td class="px-4 py-3 text-sm text-gray-900 font-medium">{{ user.apellido || '-' }}</td>
              <td class="px-4 py-3 text-sm text-gray-800">{{ user.nombre || '-' }}</td>
              <td class="px-4 py-3">
                <span :class="getRolBadgeClass(user.rol)" class="inline-flex px-2.5 py-1 text-xs font-semibold rounded-full">
                  <i :class="getRolIcon(user.rol)" class="mr-1 text-xs"></i>
                  {{ user.rol }}
                </span>
              </td>
              <td class="px-4 py-3 text-center">
                <button
                  @click="toggleUserStatus(user)"
                  class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium transition-all"
                  :class="user.activo ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-100 text-red-700 hover:bg-red-200'"
                >
                  <i :class="user.activo ? 'fas fa-check-circle' : 'fas fa-times-circle'" class="mr-1"></i>
                  {{ user.activo ? 'Activo' : 'Inactivo' }}
                </button>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center justify-center gap-2">
                  <!-- Botón Ver Info -->
                  <button
                    @click="viewUser(user)"
                    class="group relative w-8 h-8 flex items-center justify-center bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-all"
                    title="Ver información"
                  >
                    <i class="fas fa-eye text-sm"></i>
                    <span class="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      Ver info
                    </span>
                  </button>
                  <!-- Botón Editar -->
                  <button
                    @click="editUser(user)"
                    class="group relative w-8 h-8 flex items-center justify-center bg-yellow-50 hover:bg-yellow-100 text-yellow-600 rounded-lg transition-all"
                    title="Editar usuario"
                  >
                    <i class="fas fa-edit text-sm"></i>
                    <span class="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      Editar
                    </span>
                  </button>
                  <!-- Botón Cambiar Rol -->
                  <button
                    @click="openChangeRoleModal(user)"
                    class="group relative w-8 h-8 flex items-center justify-center bg-purple-50 hover:bg-purple-100 text-purple-600 rounded-lg transition-all"
                    title="Cambiar rol"
                  >
                    <i class="fas fa-user-tag text-sm"></i>
                    <span class="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      Cambiar rol
                    </span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Paginación y acciones -->
      <div class="bg-gray-50 px-4 py-3 border-t border-gray-200">
        <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div class="flex gap-2">
            <button
              @click="exportToExcel"
              :disabled="filteredUsers.length === 0"
              class="inline-flex items-center px-3 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-all"
            >
              <i class="fas fa-file-excel mr-1"></i> Excel
            </button>
            <button
              @click="exportToPDF"
              :disabled="filteredUsers.length === 0"
              class="inline-flex items-center px-3 py-1.5 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-all"
            >
              <i class="fas fa-file-pdf mr-1"></i> PDF
            </button>
          </div>
          <div class="text-sm text-gray-500">
            Mostrando {{ ((currentPage - 1) * pageSize) + 1 }} - {{ Math.min(currentPage * pageSize, filteredUsers.length) }} de {{ filteredUsers.length }} usuarios
          </div>
          <div class="flex items-center gap-2">
            <button
              @click="prevPage"
              :disabled="currentPage === 1"
              class="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 transition-all"
            >
              <i class="fas fa-chevron-left mr-1"></i> Anterior
            </button>
            <div class="flex gap-1">
              <button
                v-for="page in visiblePages"
                :key="page"
                @click="currentPage = page"
                :class="[
                  'px-3 py-1.5 text-sm rounded-lg transition-all',
                  currentPage === page 
                    ? 'bg-blue-600 text-white' 
                    : 'border border-gray-300 hover:bg-gray-100'
                ]"
              >
                {{ page }}
              </button>
            </div>
            <button
              @click="nextPage"
              :disabled="currentPage === totalPages || totalPages === 0"
              class="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 transition-all"
            >
              Siguiente <i class="fas fa-chevron-right ml-1"></i>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Ver Usuario (Info) -->
    <div v-if="showModal && !isEditing" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click.self="closeModal">
      <div class="bg-white rounded-xl w-full max-w-md mx-4 shadow-2xl animate-fadeIn">
        <div class="p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-xl font-bold text-gray-800">
              <i class="fas fa-user-circle text-blue-600 mr-2"></i>
              Información del Usuario
            </h3>
            <button @click="closeModal" class="text-gray-400 hover:text-gray-600">
              <i class="fas fa-times text-xl"></i>
            </button>
          </div>
          <div class="space-y-4">
            <div class="border-b pb-3">
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Cédula</label>
              <p class="text-sm text-gray-900 font-mono">{{ selectedUser.cedula || '-' }}</p>
            </div>
            <div class="border-b pb-3">
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Nombre Completo</label>
              <p class="text-sm text-gray-900">{{ selectedUser.apellido || '-' }}, {{ selectedUser.nombre || '-' }}</p>
            </div>
            <div class="border-b pb-3">
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Rol Actual</label>
              <span :class="getRolBadgeClass(selectedUser.rol)" class="inline-flex px-3 py-1 text-sm font-semibold rounded-full">
                <i :class="getRolIcon(selectedUser.rol)" class="mr-1"></i>
                {{ selectedUser.rol || '-' }}
              </span>
            </div>
            <div class="border-b pb-3">
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Estado</label>
              <p class="text-sm" :class="selectedUser.activo ? 'text-green-600' : 'text-red-600'">
                <i :class="selectedUser.activo ? 'fas fa-check-circle' : 'fas fa-times-circle'" class="mr-1"></i>
                {{ selectedUser.activo ? 'Activo' : 'Inactivo' }}
              </p>
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">ID Sistema</label>
              <p class="text-sm text-gray-900 font-mono">{{ selectedUser.id || '-' }}</p>
            </div>
          </div>
          <div class="flex justify-end mt-6">
            <button @click="closeModal" class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all">
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Editar Usuario -->
    <div v-if="showModal && isEditing" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click.self="closeModal">
      <div class="bg-white rounded-xl w-full max-w-md mx-4 shadow-2xl">
        <div class="p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-xl font-bold text-gray-800">
              <i class="fas fa-edit text-yellow-600 mr-2"></i>
              {{ selectedUser.id ? 'Editar Usuario' : 'Nuevo Usuario' }}
            </h3>
            <button @click="closeModal" class="text-gray-400 hover:text-gray-600">
              <i class="fas fa-times text-xl"></i>
            </button>
          </div>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Cédula</label>
              <input v-model="selectedUser.cedula" type="text" :disabled="!!selectedUser.id"
                class="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                :class="{ 'bg-gray-100': selectedUser.id }" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Apellido</label>
              <input v-model="selectedUser.apellido" type="text"
                class="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
              <input v-model="selectedUser.nombre" type="text"
                class="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Rol</label>
              <select v-model="selectedUser.rol"
                class="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                <option v-for="rol in roles" :key="rol" :value="rol">{{ rol }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Estado</label>
              <select v-model="selectedUser.activo"
                class="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                <option :value="true">Activo</option>
                <option :value="false">Inactivo</option>
              </select>
            </div>
          </div>
          <div class="flex justify-end gap-3 mt-6">
            <button @click="closeModal" class="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-all">
              Cancelar
            </button>
            <button @click="saveUser" class="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-all">
              <i class="fas fa-save mr-1"></i>
              {{ selectedUser.id ? 'Actualizar' : 'Crear' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal para cambiar rol -->
    <div v-if="showRoleModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click.self="closeRoleModal">
      <div class="bg-white rounded-xl w-full max-w-md mx-4 shadow-2xl">
        <div class="p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-xl font-bold text-gray-800">
              <i class="fas fa-user-tag text-purple-600 mr-2"></i>
              Cambiar Rol del Usuario
            </h3>
            <button @click="closeRoleModal" class="text-gray-400 hover:text-gray-600">
              <i class="fas fa-times text-xl"></i>
            </button>
          </div>

          <div v-if="roleUser" class="mb-5 p-4 bg-gray-50 rounded-lg">
            <div class="text-sm text-gray-700 space-y-2">
              <p><strong class="text-gray-800">Usuario:</strong> {{ roleUser.apellido || '-' }}, {{ roleUser.nombre || '-' }}</p>
              <p><strong class="text-gray-800">Cédula:</strong> <span class="font-mono">{{ roleUser.cedula }}</span></p>
              <p><strong class="text-gray-800">Rol actual:</strong>
                <span :class="getRolBadgeClass(roleUser.rol)" class="inline-flex px-2 py-0.5 text-xs font-semibold rounded-full ml-2">
                  <i :class="getRolIcon(roleUser.rol)" class="mr-1"></i>
                  {{ roleUser.rol || 'USER' }}
                </span>
              </p>
            </div>
          </div>

          <div class="space-y-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Nuevo Rol</label>
              <select
                v-model="newRole"
                class="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              >
                <option v-for="rol in roles" :key="rol" :value="rol" :disabled="rol === roleUser?.rol">
                  {{ rol }}
                </option>
              </select>
              <p class="text-xs text-gray-500 mt-1">
                Selecciona el nuevo rol para este usuario
              </p>
            </div>
          </div>

          <div class="flex justify-end gap-3 mt-6">
            <button @click="closeRoleModal" class="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-all">
              Cancelar
            </button>
            <button
              @click="changeUserRole"
              :disabled="!newRole || newRole === roleUser?.rol"
              class="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <i class="fas fa-save mr-1"></i>
              Cambiar Rol
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import Swal from 'sweetalert2'
import api from '@/services/api'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import 'jspdf-autotable'

const users = ref([])
const roles = ref(['USER', 'STAFF', 'HOD', 'SUPER_HOD', 'SUPERVISOR', 'ADMIN', 'SUPER_ADMIN'])
const loading = ref(false)
const showModal = ref(false)
const selectedUser = ref({})
const isEditing = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const showRoleModal = ref(false)
const roleUser = ref(null)
const newRole = ref('')

const filters = ref({ search: '', rol: '', activo: '' })

const stats = computed(() => {
  const total = users.value.length
  const activos = users.value.filter(u => u.activo).length
  return {
    total,
    activos,
    inactivos: total - activos,
    administradores: users.value.filter(u => ['ADMIN', 'SUPER_ADMIN'].includes(u.rol)).length
  }
})

const filteredUsers = computed(() => {
  let filtered = [...users.value]
  if (filters.value.search) {
    const s = filters.value.search.toLowerCase()
    filtered = filtered.filter(u => 
      u.cedula?.toLowerCase().includes(s) || 
      u.apellido?.toLowerCase().includes(s) ||
      u.nombre?.toLowerCase().includes(s)
    )
  }
  if (filters.value.rol) filtered = filtered.filter(u => u.rol === filters.value.rol)
  if (filters.value.activo !== '') filtered = filtered.filter(u => u.activo === filters.value.activo)
  return filtered
})

const paginatedUsers = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredUsers.value.slice(start, start + pageSize.value)
})

const totalPages = computed(() => Math.ceil(filteredUsers.value.length / pageSize.value))

const visiblePages = computed(() => {
  const delta = 2
  const range = []
  const rangeWithDots = []
  let l

  for (let i = 1; i <= totalPages.value; i++) {
    if (i === 1 || i === totalPages.value || (i >= currentPage.value - delta && i <= currentPage.value + delta)) {
      range.push(i)
    }
  }

  range.forEach((i) => {
    if (l) {
      if (i - l === 2) {
        rangeWithDots.push(l + 1)
      } else if (i - l !== 1) {
        rangeWithDots.push('...')
      }
    }
    rangeWithDots.push(i)
    l = i
  })

  return rangeWithDots
})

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
  return classes[rol] || classes['USER']
}

const getRolIcon = (rol) => {
  const icons = {
    'SUPER_ADMIN': 'fas fa-crown',
    'ADMIN': 'fas fa-shield-alt',
    'SUPERVISOR': 'fas fa-clipboard-list',
    'HOD': 'fas fa-chart-line',
    'SUPER_HOD': 'fas fa-chart-bar',
    'STAFF': 'fas fa-users',
    'USER': 'fas fa-user'
  }
  return icons[rol] || 'fas fa-user'
}

const loadUsers = async () => {
  loading.value = true
  try {
    const response = await api.get('/permisos_sistema/usuarios/')
    console.log('API Response:', response.data)
    
    let userData = []
    if (response.data && Array.isArray(response.data.usuarios)) {
      userData = response.data.usuarios
    } else if (Array.isArray(response.data)) {
      userData = response.data
    }
    
    users.value = userData.map(user => ({
      id: user.id,
      cedula: user.cedula || '',
      nombre: user.nombre || 'N/A',
      apellido: user.apellido || 'N/A',
      rol: user.rol || 'USER',
      activo: user.activo !== undefined ? user.activo : true,
      empl_id: user.empl_id
    }))
    
    console.log('Usuarios cargados:', users.value.length)
  } catch (error) {
    console.error('Error cargando usuarios:', error)
    Swal.fire('Error', 'No se pudieron cargar los usuarios', 'error')
    users.value = []
  } finally {
    loading.value = false
  }
}

const applyFilters = () => { currentPage.value = 1 }
const clearFilters = () => { filters.value = { search: '', rol: '', activo: '' }; currentPage.value = 1 }
const prevPage = () => { if (currentPage.value > 1) currentPage.value-- }
const nextPage = () => { if (currentPage.value < totalPages.value) currentPage.value++ }

const toggleUserStatus = async (user) => {
  const result = await Swal.fire({
    title: `¿${user.activo ? 'Desactivar' : 'Activar'} usuario?`,
    text: `Usuario: ${user.apellido}, ${user.nombre}`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí',
    cancelButtonText: 'Cancelar'
  })
  
  if (result.isConfirmed) {
    try {
      const response = await api.put(`/permisos_sistema/usuarios/${user.id}/estado?activo=${!user.activo}`)
      if (response.data.success) {
        user.activo = !user.activo
        Swal.fire('Éxito', response.data.mensaje, 'success')
      }
    } catch (error) {
      console.error('Error cambiando estado:', error)
      Swal.fire('Error', 'No se pudo cambiar el estado del usuario', 'error')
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
  selectedUser.value = { id: null, cedula: '', nombre: '', apellido: '', rol: 'USER', activo: true }
  isEditing.value = true
  showModal.value = true
}

const saveUser = async () => {
  try {
    if (selectedUser.value.id) {
      await api.put(`/permisos_sistema/usuarios/${selectedUser.value.id}`, selectedUser.value)
      Swal.fire('Éxito', 'Usuario actualizado correctamente', 'success')
    } else {
      await api.post('/permisos_sistema/usuarios', selectedUser.value)
      Swal.fire('Éxito', 'Usuario creado correctamente', 'success')
    }
    closeModal()
    loadUsers()
  } catch (error) {
    console.error('Error guardando usuario:', error)
    Swal.fire('Error', 'No se pudo guardar el usuario', 'error')
  }
}

const closeModal = () => {
  showModal.value = false
  selectedUser.value = {}
}

const openChangeRoleModal = (user) => {
  roleUser.value = { ...user }
  newRole.value = user.rol || 'USER'
  showRoleModal.value = true
}

const closeRoleModal = () => {
  showRoleModal.value = false
  roleUser.value = null
  newRole.value = ''
}

const changeUserRole = async () => {
  if (!roleUser.value || !newRole.value || newRole.value === roleUser.value.rol) return

  const result = await Swal.fire({
    title: '¿Cambiar rol del usuario?',
    html: `
      <div class="text-left">
        <p><strong>Usuario:</strong> ${roleUser.value.apellido || '-'}, ${roleUser.value.nombre || '-'}</p>
        <p><strong>Rol actual:</strong> ${roleUser.value.rol || 'USER'}</p>
        <p><strong>Nuevo rol:</strong> ${newRole.value}</p>
      </div>
    `,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Sí, cambiar rol',
    cancelButtonText: 'Cancelar'
  })

  if (result.isConfirmed) {
    try {
      await api.put(`/permisos_sistema/usuarios/${roleUser.value.id}/rol?rol_nombre=${newRole.value}`)

      const userIndex = users.value.findIndex(u => u.id === roleUser.value.id)
      if (userIndex !== -1) {
        users.value[userIndex].rol = newRole.value
      }

      closeRoleModal()
      Swal.fire('Éxito', 'Rol del usuario actualizado correctamente', 'success')
    } catch (error) {
      console.error('Error cambiando rol:', error)
      Swal.fire('Error', 'No se pudo cambiar el rol del usuario', 'error')
    }
  }
}

const exportToExcel = () => {
  if (filteredUsers.value.length === 0) {
    Swal.fire('Info', 'No hay datos para exportar', 'info')
    return
  }

  const exportData = filteredUsers.value.map(user => ({
    'ID': user.id,
    'Cédula': user.cedula,
    'Apellido': user.apellido,
    'Nombre': user.nombre,
    'Rol': user.rol,
    'Estado': user.activo ? 'Activo' : 'Inactivo'
  }))

  const ws = XLSX.utils.json_to_sheet(exportData)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Usuarios')
  XLSX.writeFile(wb, `usuarios_${new Date().toISOString().split('T')[0]}.xlsx`)
  
  Swal.fire('Éxito', 'Exportación completada', 'success')
}

const exportToPDF = () => {
  if (filteredUsers.value.length === 0) {
    Swal.fire('Info', 'No hay datos para exportar', 'info')
    return
  }

  const doc = new jsPDF()
  
  doc.text('Reporte de Usuarios', 14, 15)
  doc.text(`Generado: ${new Date().toLocaleString()}`, 14, 25)
  doc.text(`Total: ${filteredUsers.value.length} usuarios`, 14, 35)

  const tableData = filteredUsers.value.map(user => [
    user.id,
    user.cedula,
    user.apellido,
    user.nombre,
    user.rol,
    user.activo ? 'Activo' : 'Inactivo'
  ])

  doc.autoTable({
    head: [['ID', 'Cédula', 'Apellido', 'Nombre', 'Rol', 'Estado']],
    body: tableData,
    startY: 45,
    theme: 'striped',
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [41, 128, 185], textColor: 255 }
  })

  doc.save(`usuarios_${new Date().toISOString().split('T')[0]}.pdf`)
  Swal.fire('Éxito', 'Exportación completada', 'success')
}

watch(() => filters.value, () => { currentPage.value = 1 }, { deep: true })
watch(pageSize, () => { currentPage.value = 1 })

onMounted(() => { 
  console.log('UsuariosPanel mounted')
  loadUsers() 
})
</script>

<style scoped>
.animate-fadeIn {
  animation: fadeIn 0.2s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>