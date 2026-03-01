<!-- src/components/Layout/AdminSidebar.vue -->
<template>
  <div class="h-full flex flex-col">
    <!-- Logo Section -->
    <div class="py-1 px-2 border-b border-gray-200 flex-shrink-0">
      <div class="flex items-center justify-between">
        <div v-if="!isCollapsed || isMobile" class="flex items-center space-x-3">
          <img
              src="../../assets/img/logo_nuevo_ecuador_200_50.png"
              alt="Logo Ecuador"
              class="mx-auto h-10"
            />
        </div>
        <div class="flex items-center space-x-2">
          <!-- Botón cerrar en móvil -->
          <button
            v-if="isMobile"
            @click="$emit('close-mobile')"
            class="p-2 rounded-lg hover:bg-gray-100 transition-colors lg:hidden"
          >
            <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 overflow-y-auto py-1">
      <ul class="space-y-1 px-0">
        <li v-for="item in navigation" :key="item.name">
          <!-- Elementos sin submenús -->
          <router-link
            v-if="!item.children"
            :to="item.path"
            @click="isMobile && $emit('close-mobile')"
            :class="[
              'flex items-center px-3 py-1 rounded-xs transition-colors group text-xs md:text-base',
              $route.path === item.path 
                ? 'bg-blue-50 text-blue-600 border-r-2 border-l-2 border-blue-600' 
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            ]"
          >
            <component 
              :is="item.icon" 
              :class="[
                'flex-shrink-0',
                (isCollapsed && !isMobile) ? 'w-6 h-6 mx-auto' : 'w-5 h-5 mr-3'
              ]"
            />
            <span v-if="!isCollapsed || isMobile" class="font-medium">{{ item.name }}</span>
          </router-link>
          
          <!-- Elementos con submenús (dropdown) -->
          <div v-else class="relative">
            <button
              @click="toggleDropdown(item.name)"
              :class="[
                'w-full flex items-center justify-between px-3 py-1 rounded-xs transition-colors group text-xs md:text-base',
                isDropdownOpen(item.name) 
                  ? 'bg-blue-50 text-blue-600 border-r-2 border-l-2 border-blue-600' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              ]"
            >
              <div class="flex items-center">
                <component 
                  :is="item.icon" 
                  :class="[
                    'flex-shrink-0',
                    (isCollapsed && !isMobile) ? 'w-6 h-6 mx-auto' : 'w-5 h-5 mr-3'
                  ]"
                />
                <span v-if="!isCollapsed || isMobile" class="font-medium">{{ item.name }}</span>
              </div>
              <svg 
                v-if="!isCollapsed || isMobile"
                :class="[
                  'w-4 h-4 transition-transform duration-200',
                  isDropdownOpen(item.name) ? 'rotate-180' : ''
                ]" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            <!-- Submenú desplegable -->
            <div 
              v-if="isDropdownOpen(item.name) && (!isCollapsed || isMobile)"
              class="mt-1 ml-4 pl-2 border-l border-gray-200 space-y-1"
            >
              <router-link
                v-for="child in item.children"
                :key="child.name"
                :to="child.path"
                @click="isMobile && $emit('close-mobile')"
                :class="[
                  'flex items-center px-3 py-1 rounded-xs transition-colors group text-sm',
                  $route.path === child.path 
                    ? 'bg-blue-50 text-blue-600' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                ]"
              >
                <component 
                  :is="child.icon" 
                  class="flex-shrink-0 w-4 h-4 mr-3"
                />
                <span class="font-medium">{{ child.name }}</span>
              </router-link>
            </div>
          </div>
        </li>
      </ul>
    </nav>

    <!-- User Section -->
    <div class="p-4 border-t border-gray-200 flex-shrink-0">
      <div class="flex items-center space-x-3">
        <!-- Avatar con SVG por defecto -->
        <div class="w-6 h-6 rounded-full bg-green-200 flex items-center justify-center overflow-hidden">
          <component 
            :is="userData.avatarComponent || DefaultAvatar" 
            class="w-5 h-5 text-gray-600"
          />
        </div>
        <div v-if="(!isCollapsed || isMobile) && !isMobile" class="flex-1 min-w-0">
          <p class="text-sm font-medium text-gray-900 truncate">
            {{ userData.fullName || 'Usuario' }}
          </p>
          <p class="text-sm text-gray-500 truncate">
            {{ userData.email || 'boom soft - 2025' }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { getUserModulePermissions } from '../../utils/modulePermissions'

defineProps({
  isCollapsed: Boolean,
  isMobile: Boolean
})

defineEmits(['toggle', 'close-mobile'])

// Estado para controlar qué dropdowns están abiertos
const openDropdowns = ref([])

// Avatar SVG por defecto como componente
const DefaultAvatar = {
  template: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="24px" height="24px">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08s5.97 1.09 6 3.08c-1.29 1.94-3.5 3.22-6 3.22z"/>
    </svg>
  `
}

// Datos del usuario
const userData = ref({
  fullName: '',
  email: '',
  avatarComponent: null
})

// Función para alternar el estado de un dropdown
const toggleDropdown = (dropdownName) => {
  const index = openDropdowns.value.indexOf(dropdownName)
  if (index > -1) {
    openDropdowns.value.splice(index, 1)
  } else {
    openDropdowns.value.push(dropdownName)
  }
}

// Función para verificar si un dropdown está abierto
const isDropdownOpen = (dropdownName) => {
  return openDropdowns.value.includes(dropdownName)
}

// Función para cerrar dropdowns al hacer clic fuera
const handleClickOutside = (event) => {
  // Si el clic no fue en un elemento del dropdown, cerrar todos
  // if (!event.target.closest('.relative')) {openDropdowns.value = []}
}

onMounted(async () => {
  document.addEventListener("click", handleClickOutside);

  // Cargar datos del usuario desde localStorage si existen
  const storedUser = localStorage.getItem("user");
  const selectedModulo = localStorage.getItem("modulo_seleccionado");

  if (storedUser) {
    try {
      const user = JSON.parse(storedUser);
      userData.value.fullName = user.nombres || user.username || user.nombre_completo || "Usuario";
      userData.value.email = user.email || user.correo || "boom soft - 2025";
      
      // Si el usuario tiene avatar URL, podrías cargarlo aquí
      // Por ahora siempre usamos el SVG por defecto
      userData.value.avatarComponent = DefaultAvatar;
      
    } catch (error) {
      console.error("Error parsing user data:", error);
      // Valores por defecto en caso de error
      userData.value = {
        fullName: "Usuario",
        email: "boom soft - 2025",
        avatarComponent: DefaultAvatar
      }
    }
  } else {
    // Si no hay usuario en localStorage, usar el avatar por defecto
    userData.value.avatarComponent = DefaultAvatar;
  }

  // Si necesitas el módulo seleccionado para algo
  if (selectedModulo) {
    try {
      const modulo = JSON.parse(selectedModulo);
      console.log("Módulo seleccionado:", modulo.nombre);
    } catch (error) {
      console.error("Error parsing selected module:", error);
    }
  }
});

onUnmounted(() => {
  document.removeEventListener("click", handleClickOutside);
});

// Icon components
const HomeIcon = {
  template: `
    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  `
}

const UsersIcon = {
  template: `
    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
    </svg>
  `
}

const ShoppingCartIcon = {
  template: `
    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  `
}

const DocumentTextIcon = {
  template: `
    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  `
}

const ChartBarIcon = {
  template: `
    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  `
}

const CogIcon = {
  template: `
    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  `
}

// Navigation base completa
const fullNavigation = [
  { name: 'Dashboard', path: '/admin', icon: HomeIcon },
  { 
    name: 'Asistencia', 
    path: '/talento-humano', 
    icon: UsersIcon,
    children: [
      // { name: 'Usuarios', path: '/talento-humano/usuarios', icon: UsersIcon },
      { name: 'Atrasos', path: '/talento-humano/atrasos', icon: ShoppingCartIcon },
      { name: 'Faltas Individual', path: '/talento-humano/faltas', icon: ShoppingCartIcon },
      { name: 'Asistencia', path: '/talento-humano/asistencia', icon: DocumentTextIcon },
      { name: 'Planificación', path: '/talento-humano/planificacion', icon: DocumentTextIcon },      
      { name: 'Asistencia Ind.', path: '/talento-humano/reporte-asistencias', icon: DocumentTextIcon },
      { name: 'Asistencia Unidad', path: '/talento-humano/reporte-asistencias-dep', icon: ChartBarIcon },
      { name: 'Solicitudes', path: '/talento-humano/solicitudes', icon: ChartBarIcon },
    ]
  },
  { 
    name: 'Horarios', 
    path: '/talento-humano', 
    icon: ChartBarIcon,
    children: [
      { name: 'Planificación', path: '/reportes/general', icon: ChartBarIcon },
      { name: 'Actualización', path: '/reportes/detallado', icon: DocumentTextIcon },
      { name: 'Horarios', path: '/talento-humano/atrasos', icon: ShoppingCartIcon },
    ]
  },
  { 
    name: 'Vacaciones', 
    path: '/talento-humano', 
    icon: ChartBarIcon,
    children: [
      { name: 'Vacaciones', path: '/talento-humano/vacaciones', icon: ChartBarIcon },
    ]
  },
  { 
    name: 'Horas Extras', 
    path: '/talento-humano', 
    icon: ChartBarIcon,
    children: [
      { name: 'HorasExtras', path: '/talento-humano/horas-extras', icon: ChartBarIcon },
    ]
  },
  { 
    name: 'Sistema', 
    path: '/sistema', 
    icon: CogIcon,
    children: [
      { name: 'Usuarios', path: '/sistema/usuarios', icon: UsersIcon },
      { name: 'Módulos', path: '/sistema/modulos', icon: CogIcon },
    ]
  }
]

// Navigation filtrada por módulo
// Navigation filtrada por módulo
const navigation = computed(() => {
  try {
    const permissions = getUserModulePermissions()
    
    if (permissions.sidebarItems.includes('*')) {
      return fullNavigation
    }

    return fullNavigation.filter(item => 
      permissions.sidebarItems.includes(item.name)
    ).map(item => {
      // Si el item tiene children, filtrarlos también según las rutas permitidas
      if (item.children) {
        const filteredChildren = item.children.filter(child =>
          permissions.routes.includes('*') || 
          permissions.routes.some(route => child.path.startsWith(route))
        )
        return { ...item, children: filteredChildren }
      }
      return item
    }).filter(item => !item.children || item.children.length > 0) // Remover items con children vacíos
  } catch (error) {
    console.error('Error filtering navigation:', error)
    return fullNavigation // Fallback a navegación completa
  }
})


</script>