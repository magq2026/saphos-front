<!-- src/components/Sistema/PanelPermisos/AsignarPermisosUsuario.vue -->
<template>
  <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click.self="close">
    <div class="bg-white rounded-xl w-full max-w-4xl mx-4 shadow-2xl max-h-[90vh] flex flex-col">
      <!-- Header -->
      <div class="flex items-center justify-between p-5 border-b border-gray-200">
        <h3 class="text-xl font-bold text-gray-800">
          <i class="fas fa-user-tag text-purple-600 mr-2"></i>
          Gestionar Permisos de Usuario
        </h3>
        <button @click="close" class="text-gray-400 hover:text-gray-600">
          <i class="fas fa-times text-xl"></i>
        </button>
      </div>

      <!-- Información del Usuario -->
      <div class="p-5 bg-gradient-to-r from-purple-50 to-blue-50 border-b border-gray-200">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
            <i class="fas fa-user-circle text-2xl text-purple-600"></i>
          </div>
          <div>
            <h4 class="text-lg font-bold text-gray-800">{{ usuario.apellido }}, {{ usuario.nombre }}</h4>
            <div class="flex gap-3 text-sm text-gray-600">
              <span><i class="fas fa-id-card mr-1"></i>{{ usuario.cedula }}</span>
              <span><i class="fas fa-tag mr-1"></i>Rol: {{ usuario.rol }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Pestañas -->
      <div class="flex border-b border-gray-200 px-5">
        <button
          @click="activeTab = 'asignados'"
          :class="[
            'py-3 px-4 font-medium text-sm transition-colors',
            activeTab === 'asignados'
              ? 'border-b-2 border-purple-600 text-purple-600'
              : 'text-gray-500 hover:text-gray-700'
          ]"
        >
          <i class="fas fa-check-circle mr-2"></i>
          Permisos Asignados ({{ permisosAsignados.length }})
        </button>
        <button
          @click="activeTab = 'disponibles'"
          :class="[
            'py-3 px-4 font-medium text-sm transition-colors',
            activeTab === 'disponibles'
              ? 'border-b-2 border-purple-600 text-purple-600'
              : 'text-gray-500 hover:text-gray-700'
          ]"
        >
          <i class="fas fa-plus-circle mr-2"></i>
          Permisos Disponibles
        </button>
      </div>

      <!-- Contenido -->
      <div class="flex-1 overflow-y-auto p-5">
        <!-- Permisos Asignados -->
        <div v-if="activeTab === 'asignados'">
          <div class="mb-4">
            <div class="relative">
              <i class="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm"></i>
              <input
                v-model="busquedaAsignados"
                type="text"
                placeholder="Buscar permiso asignado..."
                class="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>
          
          <div class="space-y-2">
            <div
              v-for="permiso in permisosAsignadosFiltrados"
              :key="permiso.id"
              class="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div class="flex-1">
                <div class="flex items-center gap-2">
                  <i :class="getModuloIcon(permiso.modulo)" class="text-gray-500 text-sm"></i>
                  <code class="text-xs font-mono bg-gray-200 px-2 py-0.5 rounded text-purple-700">{{ permiso.codigo }}</code>
                  <span class="text-sm font-medium text-gray-800">{{ permiso.nombre }}</span>
                  <span :class="getModuloBadgeClass(permiso.modulo)" class="text-xs px-2 py-0.5 rounded-full">
                    {{ permiso.modulo }}
                  </span>
                </div>
                <p class="text-xs text-gray-500 mt-1">{{ permiso.descripcion }}</p>
              </div>
              <button
                @click="revocarPermiso(permiso)"
                class="ml-3 px-3 py-1.5 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors text-sm"
                title="Revocar permiso"
              >
                <i class="fas fa-trash-alt mr-1"></i> Revocar
              </button>
            </div>
            
            <div v-if="permisosAsignadosFiltrados.length === 0" class="text-center py-8 text-gray-500">
              <i class="fas fa-check-circle text-3xl mb-2 block"></i>
              <p>No hay permisos asignados que coincidan con la búsqueda</p>
            </div>
          </div>
        </div>

        <!-- Permisos Disponibles -->
        <div v-if="activeTab === 'disponibles'">
          <div class="mb-4">
            <div class="relative">
              <i class="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm"></i>
              <input
                v-model="busquedaDisponibles"
                type="text"
                placeholder="Buscar permiso disponible..."
                class="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>
          
          <div class="space-y-2">
            <div
              v-for="permiso in permisosDisponiblesFiltrados"
              :key="permiso.id"
              class="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div class="flex-1">
                <div class="flex items-center gap-2">
                  <i :class="getModuloIcon(permiso.modulo)" class="text-gray-500 text-sm"></i>
                  <code class="text-xs font-mono bg-gray-200 px-2 py-0.5 rounded text-purple-700">{{ permiso.codigo }}</code>
                  <span class="text-sm font-medium text-gray-800">{{ permiso.nombre }}</span>
                  <span :class="getModuloBadgeClass(permiso.modulo)" class="text-xs px-2 py-0.5 rounded-full">
                    {{ permiso.modulo }}
                  </span>
                </div>
                <p class="text-xs text-gray-500 mt-1">{{ permiso.descripcion }}</p>
              </div>
              <button
                @click="asignarPermiso(permiso)"
                class="ml-3 px-3 py-1.5 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors text-sm"
                title="Asignar permiso"
              >
                <i class="fas fa-plus mr-1"></i> Asignar
              </button>
            </div>
            
            <div v-if="permisosDisponiblesFiltrados.length === 0" class="text-center py-8 text-gray-500">
              <i class="fas fa-key text-3xl mb-2 block"></i>
              <p>No hay permisos disponibles que coincidan con la búsqueda</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="flex justify-end gap-3 p-5 border-t border-gray-200">
        <button @click="close" class="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-all">
          Cerrar
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import Swal from 'sweetalert2'
import api from '@/services/api'

const props = defineProps({
  usuario: {
    type: Object,
    required: true
  },
  permisosActuales: {
    type: Array,
    default: () => []
  },
  todosPermisos: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['close', 'updated'])

const activeTab = ref('asignados')
const busquedaAsignados = ref('')
const busquedaDisponibles = ref('')
const cargando = ref(false)

// IDs de permisos asignados actualmente
const permisosAsignadosIds = computed(() => 
  props.permisosActuales.map(p => p.id)
)

// Permisos asignados (con detalles)
const permisosAsignados = computed(() => 
  props.permisosActuales
)

// Permisos disponibles (no asignados)
const permisosDisponibles = computed(() => 
  props.todosPermisos.filter(p => !permisosAsignadosIds.value.includes(p.id))
)

// Filtros
const permisosAsignadosFiltrados = computed(() => {
  if (!busquedaAsignados.value) return permisosAsignados.value
  const busqueda = busquedaAsignados.value.toLowerCase()
  return permisosAsignados.value.filter(p =>
    p.codigo?.toLowerCase().includes(busqueda) ||
    p.nombre?.toLowerCase().includes(busqueda) ||
    p.modulo?.toLowerCase().includes(busqueda)
  )
})

const permisosDisponiblesFiltrados = computed(() => {
  if (!busquedaDisponibles.value) return permisosDisponibles.value
  const busqueda = busquedaDisponibles.value.toLowerCase()
  return permisosDisponibles.value.filter(p =>
    p.codigo?.toLowerCase().includes(busqueda) ||
    p.nombre?.toLowerCase().includes(busqueda) ||
    p.modulo?.toLowerCase().includes(busqueda)
  )
})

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

const asignarPermiso = async (permiso) => {
  const result = await Swal.fire({
    title: 'Asignar permiso',
    html: `
      <div class="text-left">
        <p><strong>Usuario:</strong> ${props.usuario.apellido}, ${props.usuario.nombre}</p>
        <p><strong>Permiso:</strong> ${permiso.codigo} - ${permiso.nombre}</p>
        <p><strong>Módulo:</strong> ${permiso.modulo}</p>
      </div>
    `,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Sí, asignar',
    cancelButtonText: 'Cancelar'
  })

  if (result.isConfirmed) {
    cargando.value = true
    try {
      await api.post('/permisos_sistema/permisos/asignar-usuario', {
        usuario_id: props.usuario.id,
        permiso_id: permiso.id
      })
      Swal.fire('Éxito', 'Permiso asignado correctamente', 'success')
      emit('updated')
    } catch (error) {
      console.error('Error asignando permiso:', error)
      Swal.fire('Error', 'No se pudo asignar el permiso', 'error')
    } finally {
      cargando.value = false
    }
  }
}

const revocarPermiso = async (permiso) => {
  const result = await Swal.fire({
    title: 'Revocar permiso',
    html: `
      <div class="text-left">
        <p><strong>Usuario:</strong> ${props.usuario.apellido}, ${props.usuario.nombre}</p>
        <p><strong>Permiso:</strong> ${permiso.codigo} - ${permiso.nombre}</p>
      </div>
    `,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, revocar',
    cancelButtonText: 'Cancelar'
  })

  if (result.isConfirmed) {
    cargando.value = true
    try {
      await api.delete(`/permisos_sistema/permisos/revocar-usuario?usuario_id=${props.usuario.id}&permiso_id=${permiso.id}`)
      Swal.fire('Éxito', 'Permiso revocado correctamente', 'success')
      emit('updated')
    } catch (error) {
      console.error('Error revocando permiso:', error)
      Swal.fire('Error', 'No se pudo revocar el permiso', 'error')
    } finally {
      cargando.value = false
    }
  }
}

const close = () => {
  emit('close')
}
</script>