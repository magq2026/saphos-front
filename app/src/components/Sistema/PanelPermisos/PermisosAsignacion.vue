<template>
  <div class="space-y-6">
    <!-- Header con estadísticas -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div class="flex items-center">
          <div class="p-3 bg-indigo-100 rounded-xl">
            <i class="fas fa-key text-indigo-600 text-lg"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-500">Total Permisos</p>
            <p class="text-2xl font-bold text-gray-800">{{ stats.total }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div class="flex items-center">
          <div class="p-3 bg-green-100 rounded-xl">
            <i class="fas fa-folder-open text-green-600 text-lg"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-500">Módulos</p>
            <p class="text-2xl font-bold text-green-600">{{ stats.modulos }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div class="flex items-center">
          <div class="p-3 bg-yellow-100 rounded-xl">
            <i class="fas fa-chart-line text-yellow-600 text-lg"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-500">Niveles</p>
            <p class="text-2xl font-bold text-yellow-600">{{ stats.niveles }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div class="flex items-center">
          <div class="p-3 bg-purple-100 rounded-xl">
            <i class="fas fa-shield-alt text-purple-600 text-lg"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-500">Alto Nivel (5+)</p>
            <p class="text-2xl font-bold text-purple-600">{{ stats.altoNivel }}</p>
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
            placeholder="Código o nombre..."
            class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            @input="applyFilters"
          />
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
            <i class="fas fa-cube mr-1"></i> Módulo
          </label>
          <select
            v-model="filters.modulo"
            class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            @change="applyFilters"
          >
            <option value="">Todos los módulos</option>
            <option v-for="modulo in modulosUnicos" :key="modulo" :value="modulo">{{ modulo }}</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
            <i class="fas fa-layer-group mr-1"></i> Nivel
          </label>
          <select
            v-model="filters.nivel"
            class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            @change="applyFilters"
          >
            <option value="">Todos los niveles</option>
            <option v-for="nivel in nivelesUnicos" :key="nivel" :value="nivel">Nivel {{ nivel }}</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
            <i class="fas fa-sort-amount-down mr-1"></i> Filas por página
          </label>
          <select
            v-model="pageSize"
            class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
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
            class="flex-1 px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all"
          >
            <i class="fas fa-plus mr-1"></i> Nuevo
          </button>
        </div>
      </div>
    </div>

    <!-- Tabla de permisos -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gradient-to-r from-gray-50 to-gray-100">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider w-16">ID</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider w-32">Código</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Nombre</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider w-32">Módulo</th>
              <th class="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider w-20">Nivel</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider hidden md:table-cell">Descripción</th>
              <th class="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider w-32">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200 bg-white">
            <tr v-if="loading">
              <td colspan="7" class="px-4 py-12 text-center">
                <div class="flex flex-col items-center justify-center">
                  <i class="fas fa-spinner fa-spin text-3xl text-indigo-500 mb-3"></i>
                  <p class="text-gray-500">Cargando permisos...</p>
                </div>
              </td>
            </tr>
            <tr v-else-if="filteredPermisos.length === 0">
              <td colspan="7" class="px-4 py-12 text-center">
                <div class="flex flex-col items-center justify-center">
                  <i class="fas fa-key text-4xl text-gray-300 mb-3"></i>
                  <p class="text-gray-500">No se encontraron permisos</p>
                  <p class="text-xs text-gray-400 mt-1">Total en sistema: {{ permisos.length }} permisos</p>
                </div>
              </td>
            </tr>
            <tr v-else v-for="permiso in paginatedPermisos" :key="permiso.id" class="hover:bg-gray-50 transition-colors">
              <td class="px-4 py-3 text-sm font-medium text-gray-900">{{ permiso.id }}</td>
              <td class="px-4 py-3">
                <code class="text-xs font-mono bg-gray-100 px-2 py-1 rounded text-indigo-700">{{ permiso.codigo }}</code>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <i :class="getModuloIcon(permiso.modulo)" class="text-gray-400 text-sm"></i>
                  <span class="text-sm font-medium text-gray-800">{{ permiso.nombre }}</span>
                </div>
              </td>
              <td class="px-4 py-3">
                <span :class="getModuloBadgeClass(permiso.modulo)" class="inline-flex px-2.5 py-1 text-xs font-semibold rounded-full">
                  <i :class="getModuloIcon(permiso.modulo)" class="mr-1 text-xs"></i>
                  {{ permiso.modulo }}
                </span>
              </td>
              <td class="px-4 py-3 text-center">
                <div class="inline-flex items-center justify-center">
                  <div 
                    class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                    :class="getNivelClass(permiso.nivel)"
                  >
                    {{ permiso.nivel }}
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 text-sm text-gray-500 hidden md:table-cell max-w-xs truncate" :title="permiso.descripcion">
                {{ permiso.descripcion || 'Sin descripción' }}
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center justify-center gap-2">
                  <button
                    @click="viewPermiso(permiso)"
                    class="group relative w-8 h-8 flex items-center justify-center bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-all"
                    title="Ver detalles"
                  >
                    <i class="fas fa-eye text-sm"></i>
                    <span class="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      Ver detalles
                    </span>
                  </button>
                  <button
                    @click="editPermiso(permiso)"
                    class="group relative w-8 h-8 flex items-center justify-center bg-yellow-50 hover:bg-yellow-100 text-yellow-600 rounded-lg transition-all"
                    title="Editar permiso"
                  >
                    <i class="fas fa-edit text-sm"></i>
                    <span class="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      Editar
                    </span>
                  </button>
                  <button
                    @click="deletePermiso(permiso)"
                    class="group relative w-8 h-8 flex items-center justify-center bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-all"
                    title="Eliminar permiso"
                  >
                    <i class="fas fa-trash-alt text-sm"></i>
                    <span class="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      Eliminar
                    </span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Paginación -->
      <div class="bg-gray-50 px-4 py-3 border-t border-gray-200">
        <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div class="text-sm text-gray-500">
            Mostrando {{ ((currentPage - 1) * pageSize) + 1 }} - {{ Math.min(currentPage * pageSize, filteredPermisos.length) }} de {{ filteredPermisos.length }} permisos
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
                    ? 'bg-indigo-600 text-white' 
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

    <!-- Modal Ver Permiso -->
    <div v-if="showModal && !isEditing" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click.self="closeModal">
      <div class="bg-white rounded-xl w-full max-w-lg mx-4 shadow-2xl animate-fadeIn">
        <div class="p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-xl font-bold text-gray-800">
              <i class="fas fa-key text-indigo-600 mr-2"></i>
              Detalles del Permiso
            </h3>
            <button @click="closeModal" class="text-gray-400 hover:text-gray-600">
              <i class="fas fa-times text-xl"></i>
            </button>
          </div>
          <div class="space-y-4">
            <div class="border-b pb-3">
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">ID</label>
              <p class="text-sm text-gray-900 font-mono">{{ selectedPermiso.id }}</p>
            </div>
            <div class="border-b pb-3">
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Código</label>
              <code class="text-sm font-mono bg-gray-100 px-2 py-1 rounded text-indigo-700">{{ selectedPermiso.codigo }}</code>
            </div>
            <div class="border-b pb-3">
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Nombre</label>
              <p class="text-sm text-gray-900">{{ selectedPermiso.nombre }}</p>
            </div>
            <div class="border-b pb-3">
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Módulo</label>
              <span :class="getModuloBadgeClass(selectedPermiso.modulo)" class="inline-flex px-3 py-1 text-sm font-semibold rounded-full">
                <i :class="getModuloIcon(selectedPermiso.modulo)" class="mr-1"></i>
                {{ selectedPermiso.modulo }}
              </span>
            </div>
            <div class="border-b pb-3">
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Nivel</label>
              <div class="inline-flex items-center justify-center">
                <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold" :class="getNivelClass(selectedPermiso.nivel)">
                  {{ selectedPermiso.nivel }}
                </div>
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Descripción</label>
              <p class="text-sm text-gray-600">{{ selectedPermiso.descripcion || 'Sin descripción' }}</p>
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

    <!-- Modal Editar/Crear Permiso -->
    <div v-if="showModal && isEditing" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click.self="closeModal">
      <div class="bg-white rounded-xl w-full max-w-lg mx-4 shadow-2xl">
        <div class="p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-xl font-bold text-gray-800">
              <i class="fas fa-edit text-yellow-600 mr-2"></i>
              {{ selectedPermiso.id ? 'Editar Permiso' : 'Nuevo Permiso' }}
            </h3>
            <button @click="closeModal" class="text-gray-400 hover:text-gray-600">
              <i class="fas fa-times text-xl"></i>
            </button>
          </div>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Código *</label>
              <input v-model="selectedPermiso.codigo" type="text" :disabled="!!selectedPermiso.id"
                class="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono"
                :class="{ 'bg-gray-100': selectedPermiso.id }"
                placeholder="EJEMPLO_PERMISO" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
              <input v-model="selectedPermiso.nombre" type="text"
                class="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Nombre del permiso" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Módulo *</label>
              <select v-model="selectedPermiso.modulo"
                class="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500">
                <option value="USUARIOS">USUARIOS</option>
                <option value="FALTAS">FALTAS</option>
                <option value="HORARIOS">HORARIOS</option>
                <option value="REPORTES">REPORTES</option>
                <option value="SOLICITUDES">SOLICITUDES</option>
                <option value="SISTEMA">SISTEMA</option>
                <option value="VACACIONES">VACACIONES</option>
                <option value="HORAS_EXTRAS">HORAS_EXTRAS</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Nivel * (1-7)</label>
              <input v-model.number="selectedPermiso.nivel" type="number" min="1" max="7"
                class="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
              <textarea v-model="selectedPermiso.descripcion" rows="3"
                class="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Descripción del permiso..."></textarea>
            </div>
          </div>
          <div class="flex justify-end gap-3 mt-6">
            <button @click="closeModal" class="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-all">
              Cancelar
            </button>
            <button @click="savePermiso" class="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition-all">
              <i class="fas fa-save mr-1"></i>
              {{ selectedPermiso.id ? 'Actualizar' : 'Crear' }}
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

const permisos = ref([])
const loading = ref(false)
const showModal = ref(false)
const selectedPermiso = ref({})
const isEditing = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)

const filters = ref({ search: '', modulo: '', nivel: '' })

// Estadísticas
const stats = computed(() => {
  const total = permisos.value.length
  const modulos = [...new Set(permisos.value.map(p => p.modulo).filter(Boolean))].length
  const niveles = [...new Set(permisos.value.map(p => p.nivel).filter(Boolean))].length
  const altoNivel = permisos.value.filter(p => p.nivel >= 5).length
  
  return { total, modulos, niveles, altoNivel }
})

// Módulos únicos para filtro
const modulosUnicos = computed(() => {
  return [...new Set(permisos.value.map(p => p.modulo).filter(Boolean))].sort()
})

// Niveles únicos para filtro
const nivelesUnicos = computed(() => {
  return [...new Set(permisos.value.map(p => p.nivel).filter(Boolean))].sort((a, b) => a - b)
})

// Filtrar permisos
const filteredPermisos = computed(() => {
  let filtered = [...permisos.value]
  
  if (filters.value.search) {
    const s = filters.value.search.toLowerCase()
    filtered = filtered.filter(p => 
      p.codigo?.toLowerCase().includes(s) || 
      p.nombre?.toLowerCase().includes(s) ||
      p.descripcion?.toLowerCase().includes(s)
    )
  }
  
  if (filters.value.modulo) {
    filtered = filtered.filter(p => p.modulo === filters.value.modulo)
  }
  
  if (filters.value.nivel) {
    filtered = filtered.filter(p => p.nivel === parseInt(filters.value.nivel))
  }
  
  return filtered
})

// Paginación
const paginatedPermisos = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredPermisos.value.slice(start, start + pageSize.value)
})

const totalPages = computed(() => Math.ceil(filteredPermisos.value.length / pageSize.value))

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

// Clases y estilos
const getModuloBadgeClass = (modulo) => {
  const classes = {
    'USUARIOS': 'bg-blue-100 text-blue-800',
    'FALTAS': 'bg-red-100 text-red-800',
    'HORARIOS': 'bg-green-100 text-green-800',
    'REPORTES': 'bg-yellow-100 text-yellow-800',
    'SOLICITUDES': 'bg-purple-100 text-purple-800',
    'SISTEMA': 'bg-gray-100 text-gray-800',
    'VACACIONES': 'bg-teal-100 text-teal-800',
    'HORAS_EXTRAS': 'bg-orange-100 text-orange-800'
  }
  return classes[modulo] || 'bg-indigo-100 text-indigo-800'
}

const getModuloIcon = (modulo) => {
  const icons = {
    'USUARIOS': 'fas fa-users',
    'FALTAS': 'fas fa-calendar-times',
    'HORARIOS': 'fas fa-clock',
    'REPORTES': 'fas fa-chart-bar',
    'SOLICITUDES': 'fas fa-file-alt',
    'SISTEMA': 'fas fa-server',
    'VACACIONES': 'fas fa-umbrella-beach',
    'HORAS_EXTRAS': 'fas fa-clock'
  }
  return icons[modulo] || 'fas fa-key'
}

const getNivelClass = (nivel) => {
  if (nivel >= 6) return 'bg-red-100 text-red-700'
  if (nivel >= 4) return 'bg-orange-100 text-orange-700'
  if (nivel >= 2) return 'bg-blue-100 text-blue-700'
  return 'bg-gray-100 text-gray-700'
}

// CRUD Operations
const loadPermisos = async () => {
  loading.value = true
  try {
    const response = await api.get('/permisos_sistema/permisos/')
    console.log('Permisos Response:', response.data)
    
    if (Array.isArray(response.data)) {
      permisos.value = response.data
    } else if (response.data && Array.isArray(response.data.permisos)) {
      permisos.value = response.data.permisos
    } else {
      permisos.value = []
    }
    
    console.log('Permisos cargados:', permisos.value.length)
  } catch (error) {
    console.error('Error cargando permisos:', error)
    Swal.fire('Error', 'No se pudieron cargar los permisos', 'error')
    permisos.value = []
  } finally {
    loading.value = false
  }
}

const applyFilters = () => { currentPage.value = 1 }
const clearFilters = () => { filters.value = { search: '', modulo: '', nivel: '' }; currentPage.value = 1 }
const prevPage = () => { if (currentPage.value > 1) currentPage.value-- }
const nextPage = () => { if (currentPage.value < totalPages.value) currentPage.value++ }

const viewPermiso = (permiso) => {
  selectedPermiso.value = { ...permiso }
  isEditing.value = false
  showModal.value = true
}

const editPermiso = (permiso) => {
  selectedPermiso.value = { ...permiso }
  isEditing.value = true
  showModal.value = true
}

const openCreateModal = () => {
  selectedPermiso.value = { 
    id: null, 
    codigo: '', 
    nombre: '', 
    modulo: 'SISTEMA', 
    nivel: 1, 
    descripcion: '' 
  }
  isEditing.value = true
  showModal.value = true
}

const savePermiso = async () => {
  if (!selectedPermiso.value.codigo || !selectedPermiso.value.nombre || !selectedPermiso.value.modulo) {
    Swal.fire('Error', 'Los campos código, nombre y módulo son obligatorios', 'error')
    return
  }

  try {
    if (selectedPermiso.value.id) {
      await api.put(`/permisos_sistema/permisos/${selectedPermiso.value.id}`, selectedPermiso.value)
      Swal.fire('Éxito', 'Permiso actualizado correctamente', 'success')
    } else {
      await api.post('/permisos_sistema/permisos/', selectedPermiso.value)
      Swal.fire('Éxito', 'Permiso creado correctamente', 'success')
    }
    closeModal()
    loadPermisos()
  } catch (error) {
    console.error('Error guardando permiso:', error)
    Swal.fire('Error', error.response?.data?.detail || 'No se pudo guardar el permiso', 'error')
  }
}

const deletePermiso = async (permiso) => {
  const result = await Swal.fire({
    title: '¿Eliminar permiso?',
    html: `
      <div class="text-left">
        <p><strong>Código:</strong> ${permiso.codigo}</p>
        <p><strong>Nombre:</strong> ${permiso.nombre}</p>
        <p><strong>Módulo:</strong> ${permiso.modulo}</p>
      </div>
    `,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar'
  })

  if (result.isConfirmed) {
    try {
      await api.delete(`/permisos_sistema/permisos/${permiso.id}`)
      Swal.fire('Éxito', 'Permiso eliminado correctamente', 'success')
      loadPermisos()
    } catch (error) {
      console.error('Error eliminando permiso:', error)
      Swal.fire('Error', 'No se pudo eliminar el permiso', 'error')
    }
  }
}

const closeModal = () => {
  showModal.value = false
  selectedPermiso.value = {}
}

watch(() => filters.value, () => { currentPage.value = 1 }, { deep: true })
watch(pageSize, () => { currentPage.value = 1 })

onMounted(() => { 
  console.log('PermisosPanel mounted')
  loadPermisos() 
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