<template>
  <div class="h-full flex flex-col">
    <!-- Logo Section -->
    <div class="py-4 px-4 border-b border-gray-200 flex-shrink-0">
      <div class="flex items-center justify-between">
        <div v-if="!isCollapsed || isMobile" class="flex items-center space-x-3">
          <img src="../../assets/img/logo_nuevo_ecuador_200_50.png" alt="Logo Ecuador" class="h-10" />
        </div>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 overflow-y-auto py-4">
      <ul class="space-y-1 px-2">
        <!-- Sistema - visible para todos -->
        <li v-if="mostrarSistema">
          <router-link
            to="/sistema"
            @click="isMobile && $emit('close-mobile')"
            :class="[
              'flex items-center px-3 py-2 rounded-lg transition-colors group',
              $route.path.startsWith('/sistema') 
                ? 'bg-blue-50 text-blue-600' 
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            ]"
          >
            <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
            <span v-if="!isCollapsed || isMobile" class="font-medium">Sistema</span>
          </router-link>
        </li>

        <!-- Talento Humano - solo para roles autorizados -->
        <li v-if="mostrarTalentoHumano">
          <div class="relative">
            <button
              @click="toggleDropdown('talento')"
              :class="[
                'w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors group',
                isDropdownOpen('talento') || $route.path.startsWith('/talento-humano') || $route.path.startsWith('/talento-hod')
                  ? 'bg-blue-50 text-blue-600' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              ]"
            >
              <div class="flex items-center">
                <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                <span v-if="!isCollapsed || isMobile" class="font-medium">Talento Humano</span>
              </div>
              <svg 
                v-if="!isCollapsed || isMobile"
                :class="['w-4 h-4 transition-transform duration-200', isDropdownOpen('talento') ? 'rotate-180' : '']" 
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            <!-- Submenú Talento Humano -->
            <div 
              v-if="isDropdownOpen('talento') && (!isCollapsed || isMobile)"
              class="mt-1 ml-6 pl-2 border-l border-gray-200 space-y-1"
            >
              <router-link
                v-for="item in talentoItems"
                :key="item.name"
                :to="item.path"
                @click="isMobile && $emit('close-mobile')"
                :class="[
                  'flex items-center px-3 py-2 rounded-lg transition-colors text-sm',
                  $route.path === item.path 
                    ? 'bg-blue-50 text-blue-600' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                ]"
              >
                <span class="font-medium">{{ item.name }}</span>
              </router-link>
            </div>
          </div>
        </li>

        <li v-if="mostrarPanelPermisos">
       <router-link to="/sistema/permisos"
         @click="isMobile && $emit('close-mobile')"
         :class="[
           'flex items-center px-3 py-2 rounded-lg transition-colors group',
           $route.path.startsWith('/sistema/permisos') 
             ? 'bg-blue-50 text-blue-600' 
             : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
         ]"
       >
         <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
           <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
         </svg>
         <span v-if="!isCollapsed || isMobile" class="font-medium">Panel de Permisos</span>
       </router-link>
     </li>

     
      </ul>
    </nav>

    <!-- User Section -->
    <div class="p-4 border-t border-gray-200 flex-shrink-0">
      <div class="flex items-center space-x-3">
        <div class="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
          <span class="text-indigo-600 text-sm font-semibold">{{ userIniciales }}</span>
        </div>
        <div v-if="!isCollapsed || isMobile" class="flex-1 min-w-0">
          <p class="text-sm font-medium text-gray-900 truncate">{{ userNombre }}</p>
          <p class="text-xs text-gray-500 truncate">{{ userRol }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>

  import { ref, computed, onMounted } from 'vue'
  import { RolePermissions } from '@/utils/rolePermissions'

  defineProps({
    isCollapsed: Boolean,
    isMobile: Boolean
  })

  defineEmits(['toggle', 'close-mobile'])

  const openDropdowns = ref([])
  const userNombre = ref('Usuario')
  const userRol = ref('USER')
  const userIniciales = ref('U')

  // Determinar qué mostrar según rol
  const mostrarSistema = computed(() => true) // Siempre visible
  const mostrarTalentoHumano = computed(() => {
    return RolePermissions.puedeVerTalentoHumano()
  })

  const mostrarPanelPermisos = computed(() => {
    return RolePermissions.esSuperAdmin() || RolePermissions.esAdmin()
  })

  // Items de Talento Humano según rol
  const talentoItems = computed(() => {
    const items = []
    const user = RolePermissions.getUsuario()
    
    // Items base para todos
    items.push({ name: 'Dashboard', path: '/talento-humano' })
    items.push({ name: 'Reporte de Asistencias', path: '/talento-humano/asistencia-individual' })
    items.push({ name: 'Atrasos', path: '/talento-humano/atrasos' })
    items.push({ name: 'Faltas', path: '/talento-humano/faltas' })
    items.push({ name: 'Horas Extras', path: '/talento-humano/horas-extras' })
    items.push({ name: 'Vacaciones', path: '/talento-humano/vacaciones' })
    items.push({ name: 'Solicitudes', path: '/talento-humano/solicitudes' })
    
    // Items adicionales para roles superiores
    if (RolePermissions.esSuperAdmin() || RolePermissions.esAdmin() || RolePermissions.esSupervisor()) {
      items.push({ name: 'Usuarios', path: '/talento-humano/usuarios' })
      items.push({ name: 'Reporte Departamento', path: '/talento-humano/atrasos-departamento' })
      items.push({ name: 'Faltas Departamento', path: '/talento-humano/faltas-departamento' })
      items.push({ name: 'Planificación', path: '/talento-humano/planificacion' })
      // items.push({ name: 'Panel Permisos', path: '/sistema/permisos' })
    }
    
    return items
  })

  const toggleDropdown = (name) => {
    const index = openDropdowns.value.indexOf(name)
    if (index > -1) {
      openDropdowns.value.splice(index, 1)
    } else {
      openDropdowns.value.push(name)
    }
  }

  const isDropdownOpen = (name) => openDropdowns.value.includes(name)

  onMounted(() => {
    const user = RolePermissions.getUsuario()
    userNombre.value = user.nombre || 'Usuario'
    userRol.value = user.rol_sistema || 'USER'
    userIniciales.value = `${(user.nombre || 'U').charAt(0)}${(user.apellido || '').charAt(0) || 'U'}`.toUpperCase()
  })

</script>
