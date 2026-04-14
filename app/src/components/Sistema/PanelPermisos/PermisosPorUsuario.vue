<!-- src/components/Sistema/PanelPermisos/PermisosPorUsuario.vue -->
<template>
  <div class="space-y-6">
    <!-- Header con estadísticas -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div class="flex items-center">
          <div class="p-3 bg-indigo-100 rounded-xl">
            <i class="fas fa-users text-indigo-600 text-lg"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-500">Total Usuarios</p>
            <p class="text-2xl font-bold text-gray-800">{{ stats.totalUsuarios }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div class="flex items-center">
          <div class="p-3 bg-green-100 rounded-xl">
            <i class="fas fa-key text-green-600 text-lg"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-500">Total Permisos</p>
            <p class="text-2xl font-bold text-green-600">{{ stats.totalPermisos }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div class="flex items-center">
          <div class="p-3 bg-blue-100 rounded-xl">
            <i class="fas fa-chart-line text-blue-600 text-lg"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-500">Permisos x Usuario</p>
            <p class="text-2xl font-bold text-blue-600">{{ stats.promedioPermisos }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div class="flex items-center">
          <div class="p-3 bg-purple-100 rounded-xl">
            <i class="fas fa-user-shield text-purple-600 text-lg"></i>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-500">Usuarios con Permisos</p>
            <p class="text-2xl font-bold text-purple-600">{{ stats.usuariosConPermisos }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Selector de Usuario y Filtros -->
    <div class="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
            <i class="fas fa-user mr-1"></i> Seleccionar Usuario
          </label>
          <select
            v-model="selectedUserId"
            class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            @change="loadPermisosPorUsuario"
          >
            <option value="">-- Seleccione un usuario --</option>
            <option v-for="user in usuarios" :key="user.id" :value="user.id">
              {{ user.apellido }}, {{ user.nombre }} ({{ user.cedula }}) - {{ user.rol }}
            </option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
            <i class="fas fa-search mr-1"></i> Buscar permiso
          </label>
          <input
            v-model="filtroBusqueda"
            type="text"
            placeholder="Buscar por código o nombre..."
            class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
          />
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
            <i class="fas fa-cube mr-1"></i> Filtrar por Módulo
          </label>
          <select
            v-model="filtroModulo"
            class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
          >
            <option value="">Todos los módulos</option>
            <option v-for="modulo in modulosUnicos" :key="modulo" :value="modulo">{{ modulo }}</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Información del Usuario Seleccionado -->
    <div v-if="usuarioSeleccionado" class="bg-gradient-to-r from-indigo-50 to-blue-50 p-5 rounded-xl border border-indigo-100">
      <div class="flex items-start justify-between">
        <div class="flex items-center gap-4">
          <div class="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center">
            <i class="fas fa-user-circle text-3xl text-indigo-600"></i>
          </div>
          <div>
            <h3 class="text-xl font-bold text-gray-800">{{ usuarioSeleccionado.apellido }}, {{ usuarioSeleccionado.nombre }}</h3>
            <div class="flex flex-wrap gap-3 mt-2">
              <span class="inline-flex items-center gap-1 text-sm text-gray-600">
                <i class="fas fa-id-card"></i> {{ usuarioSeleccionado.cedula }}
              </span>
              <span class="inline-flex items-center gap-1 text-sm text-gray-600">
                <i class="fas fa-tag"></i> Rol: 
                <span :class="getRolBadgeClass(usuarioSeleccionado.rol)" class="inline-flex px-2 py-0.5 text-xs font-semibold rounded-full ml-1">
                  {{ usuarioSeleccionado.rol }}
                </span>
              </span>
              <span class="inline-flex items-center gap-1 text-sm" :class="usuarioSeleccionado.activo ? 'text-green-600' : 'text-red-600'">
                <i :class="usuarioSeleccionado.activo ? 'fas fa-check-circle' : 'fas fa-times-circle'"></i>
                {{ usuarioSeleccionado.activo ? 'Activo' : 'Inactivo' }}
              </span>
            </div>
          </div>
        </div>
        <div class="text-right">
          <div class="text-2xl font-bold text-indigo-600">{{ permisosFiltrados.length }}</div>
          <div class="text-xs text-gray-500">permisos asignados</div>
        </div>



        <!-- add 130420261932 -->
        <div class="text-right">
            <div class="text-2xl font-bold text-indigo-600">{{ permisosFiltrados.length }}</div>
            <div class="text-xs text-gray-500">permisos asignados</div>
            <!-- NUEVO BOTÓN -->
            <button
            @click="abrirModalGestionPermisos"
            class="mt-2 px-3 py-1.5 bg-purple-600 text-white text-xs rounded-lg hover:bg-purple-700 transition-colors"
            >
            <i class="fas fa-edit mr-1"></i> Gestionar Permisos
            </button>
        </div>




      </div>
    </div>

    <!-- Tabla de Permisos del Usuario -->
    <div v-if="selectedUserId" class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gradient-to-r from-gray-50 to-gray-100">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider w-16">#</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider w-32">Código</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Nombre</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider w-28">Módulo</th>
              <th class="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider w-20">Nivel</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider hidden md:table-cell">Descripción</th>
              <th class="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider w-24">Origen</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200 bg-white">
            <tr v-if="cargandoPermisos">
              <td colspan="7" class="px-4 py-12 text-center">
                <div class="flex flex-col items-center justify-center">
                  <i class="fas fa-spinner fa-spin text-3xl text-indigo-500 mb-3"></i>
                  <p class="text-gray-500">Cargando permisos del usuario...</p>
                </div>
              </td>
            </tr>
            <tr v-else-if="permisosFiltrados.length === 0">
              <td colspan="7" class="px-4 py-12 text-center">
                <div class="flex flex-col items-center justify-center">
                  <i class="fas fa-key text-4xl text-gray-300 mb-3"></i>
                  <p class="text-gray-500">No se encontraron permisos para este usuario</p>
                  <p class="text-xs text-gray-400 mt-1">El usuario solo tiene permisos por defecto de su rol</p>
                </div>
              </td>
            </tr>
            <tr v-else v-for="(permiso, index) in permisosFiltrados" :key="permiso.id" class="hover:bg-gray-50 transition-colors">
              <td class="px-4 py-3 text-sm text-gray-500">{{ index + 1 }}</td>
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
                  <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold" :class="getNivelClass(permiso.nivel)">
                    {{ permiso.nivel }}
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 text-sm text-gray-500 hidden md:table-cell max-w-xs truncate" :title="permiso.descripcion">
                {{ permiso.descripcion || 'Sin descripción' }}
              </td>
              <td class="px-4 py-3 text-center">
                <span :class="permiso.origen === 'rol' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'" 
                      class="inline-flex px-2 py-1 text-xs font-semibold rounded-full">
                  <i :class="permiso.origen === 'rol' ? 'fas fa-users' : 'fas fa-user-plus'" class="mr-1 text-xs"></i>
                  {{ permiso.origen === 'rol' ? 'Por Rol' : 'Directo' }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Resumen de permisos por módulo -->
      <div v-if="permisosFiltrados.length > 0" class="bg-gray-50 px-4 py-3 border-t border-gray-200">
        <div class="flex flex-wrap gap-3">
          <span class="text-xs font-medium text-gray-500">Resumen por módulo:</span>
          <span v-for="(count, modulo) in permisosPorModulo" :key="modulo" 
                class="inline-flex items-center gap-1 text-xs">
            <span :class="getModuloBadgeClass(modulo)" class="px-2 py-0.5 rounded-full">
              {{ modulo }}: {{ count }}
            </span>
          </span>
        </div>
      </div>
    </div>

    <!-- Mensaje cuando no hay usuario seleccionado -->
    <div v-else class="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
      <i class="fas fa-user-circle text-6xl text-gray-300 mb-4"></i>
      <h3 class="text-lg font-medium text-gray-700">Seleccione un usuario</h3>
      <p class="text-sm text-gray-500 mt-1">Elija un usuario del listado para ver sus permisos asignados</p>
    </div>
  </div>

    <!-- Modal de gestión de permisos -->
    <AsignarPermisosUsuario
        v-if="showModalGestion && usuarioSeleccionado"
        :usuario="usuarioSeleccionado"
        :permisosActuales="permisosUsuario"
        :todosPermisos="todosPermisos"
        @close="cerrarModalGestion"
        @updated="loadPermisosPorUsuario"
    />


</template>

<script setup>
    import { ref, computed, onMounted, watch } from 'vue'
    import Swal from 'sweetalert2'
    import api from '@/services/api'
    import AsignarPermisosUsuario from './AsignarPermisosUsuario.vue'

    // Estado
    const usuarios = ref([])
    const selectedUserId = ref('')
    const usuarioSeleccionado = ref(null)
    const permisosUsuario = ref([])
    const cargandoUsuarios = ref(false)
    const cargandoPermisos = ref(false)
    const filtroBusqueda = ref('')
    const filtroModulo = ref('')
    const showModalGestion = ref(false)
    const todosPermisos = ref([])

    // Estadísticas
    const stats = computed(() => {
    const totalUsuarios = usuarios.value.length
    const totalPermisos = permisosUsuario.value.length
    const promedioPermisos = totalUsuarios > 0 ? (totalPermisos / totalUsuarios).toFixed(1) : 0
    const usuariosConPermisos = usuarios.value.filter(u => u.permisos_count > 0).length
    
    return {
        totalUsuarios,
        totalPermisos,
        promedioPermisos,
        usuariosConPermisos
    }
    })

    // Módulos únicos para filtro
    const modulosUnicos = computed(() => {
    const modulos = [...new Set(permisosUsuario.value.map(p => p.modulo).filter(Boolean))]
    return modulos.sort()
    })

    // Permisos filtrados
    const permisosFiltrados = computed(() => {
    let filtrados = [...permisosUsuario.value]
    
    if (filtroBusqueda.value) {
        const busqueda = filtroBusqueda.value.toLowerCase()
        filtrados = filtrados.filter(p => 
        p.codigo?.toLowerCase().includes(busqueda) || 
        p.nombre?.toLowerCase().includes(busqueda)
        )
    }
    
    if (filtroModulo.value) {
        filtrados = filtrados.filter(p => p.modulo === filtroModulo.value)
    }
    
    return filtrados
    })

    // Permisos por módulo para resumen
    const permisosPorModulo = computed(() => {
    const resumen = {}
    permisosFiltrados.value.forEach(p => {
        resumen[p.modulo] = (resumen[p.modulo] || 0) + 1
    })
    return resumen
    })

    // Clases y estilos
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

    // Cargar lista de usuarios
    const loadUsuarios = async () => {
    cargandoUsuarios.value = true
    try {
        const response = await api.get('/permisos_sistema/usuarios/')
        
        let userData = []
        if (response.data && Array.isArray(response.data.usuarios)) {
        userData = response.data.usuarios
        } else if (Array.isArray(response.data)) {
        userData = response.data
        }
        
        usuarios.value = userData.map(user => ({
        id: user.id,
        cedula: user.cedula || '',
        nombre: user.nombre || 'N/A',
        apellido: user.apellido || 'N/A',
        rol: user.rol || 'USER',
        activo: user.activo !== undefined ? user.activo : true,
        empl_id: user.empl_id,
        permisos_count: user.permisos_count || 0
        }))
        
        console.log('Usuarios cargados:', usuarios.value.length)
    } catch (error) {
        console.error('Error cargando usuarios:', error)
        Swal.fire('Error', 'No se pudieron cargar los usuarios', 'error')
    } finally {
        cargandoUsuarios.value = false
    }
    }

    // Cargar permisos del usuario seleccionado
    const loadPermisosPorUsuario = async () => {
    if (!selectedUserId.value) {
        permisosUsuario.value = []
        usuarioSeleccionado.value = null
        return
    }
    
    // Encontrar el usuario seleccionado
    usuarioSeleccionado.value = usuarios.value.find(u => u.id === parseInt(selectedUserId.value))
    
    cargandoPermisos.value = true
    try {
        const response = await api.get(`/permisos_sistema/permisos/usuario/${selectedUserId.value}`)
        
        if (response.data && response.data.success && Array.isArray(response.data.permisos)) {
        permisosUsuario.value = response.data.permisos.map(p => ({
            id: p.id,
            codigo: p.codigo,
            nombre: p.nombre,
            modulo: p.modulo,
            nivel: p.nivel,
            descripcion: p.descripcion,
            origen: p.origen || 'rol'
        }))
        } else if (Array.isArray(response.data)) {
        permisosUsuario.value = response.data
        } else {
        permisosUsuario.value = []
        }
        
        console.log(`Permisos cargados para usuario ${usuarioSeleccionado.value?.nombre}:`, permisosUsuario.value.length)
    } catch (error) {
        console.error('Error cargando permisos del usuario:', error)
        permisosUsuario.value = []
        Swal.fire('Error', 'No se pudieron cargar los permisos del usuario', 'error')
    } finally {
        cargandoPermisos.value = false
    }
    }

    // Cargar todos los permisos disponibles
    const loadTodosPermisos = async () => {
        try {
            const response = await api.get('/permisos_sistema/permisos/')
            if (Array.isArray(response.data)) {
            todosPermisos.value = response.data
            } else if (response.data && Array.isArray(response.data.permisos)) {
            todosPermisos.value = response.data.permisos
            }
        } catch (error) {
            console.error('Error cargando permisos:', error)
        }
    }

    const abrirModalGestionPermisos = () => {
        showModalGestion.value = true
    }

    const cerrarModalGestion = () => {
        showModalGestion.value = false
        loadPermisosPorUsuario() // Recargar permisos después de cambios
    }

    // Resetear filtros cuando cambia el usuario
    watch(selectedUserId, () => {
    filtroBusqueda.value = ''
    filtroModulo.value = ''
    })

    onMounted(() => {
        loadUsuarios()
        loadTodosPermisos()
    })

 

</script>

<style scoped>
/* Estilos adicionales si son necesarios */
</style>