<!-- src/components/Layout/Hgdz/HgdzHeader.vue -->
<script setup>
import { ref, computed, onUnmounted, onMounted } from 'vue'
import { useRoute, useRouter} from 'vue-router'
import { 
  ChevronRightIcon, 
  BellIcon, 
  ChevronDownIcon,
  UserIcon,
  Cog6ToothIcon,
  ShieldCheckIcon,
  ArrowRightOnRectangleIcon 
} from '@heroicons/vue/24/outline'

// Importar el composable actualizado
import { usePermissions } from '@/composables/usePermissions'

defineProps({
  sidebarCollapsed: Boolean,
  sidebarOpenMobile: Boolean
})

defineEmits(['toggle-sidebar'])

const route = useRoute()
const router = useRouter() // ✅ Inicializar router
const userMenuOpen = ref(false)

// ✅ NUEVA FUNCIÓN PARA VER SESIONES ACTIVAS
const verSesionesActivas = () => {
  userMenuOpen.value = false; // Cerrar el dropdown
  router.push('/sesiones-activas'); 
}

// Usar el composable actualizado
const { 
  getUserData,
  userNombre,
  userNombreCompleto, 
  userIniciales,
  logout
} = usePermissions()

const breadcrumbs = computed(() => {
  const paths = route.path.split('/').filter(path => path)
  
  if (paths.length === 0) {
    return [{ name: 'Dashboard', path: '/' }]
  }
  
  return paths.map((path, index) => ({
    name: path.charAt(0).toUpperCase() + path.slice(1).replace(/-/g, ' '),
    path: '/' + paths.slice(0, index + 1).join('/')
  }))
})

// Cerrar menú al hacer click fuera
const closeUserMenu = (event) => {
  if (!event.target.closest('.relative')) {
    userMenuOpen.value = false
  }
}

// Verificar autenticación al montar el componente
onMounted(() => {
  const user = getUserData()
  if (!user.empl_id) {
    console.warn('⚠️ Usuario no autenticado')
  }
  
  document.addEventListener('click', closeUserMenu)
})

onUnmounted(() => {
  document.removeEventListener('click', closeUserMenu)
})
</script>

<template>
  <header class="bg-white shadow-sm border-b border-gray-200 flex-shrink-0">
    <div class="px-2 sm:px-2 py-1">
      <div class="flex items-center justify-between">
        <!-- Left Section -->
        <div class="flex items-center space-x-0 sm:space-x-2">
          <!-- Mobile menu button -->
          <button
            @click="$emit('toggle-sidebar')"
            class="p-2 rounded-sm hover:bg-gray-100 transition-colors lg:hidden"
          >
            <svg class="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <!-- Breadcrumb -->
          <nav class="flex" aria-label="Breadcrumb">
            <ol class="flex items-center space-x-1 sm:space-x-2 flex-wrap">
              <li v-for="(item, index) in breadcrumbs" :key="item.name">
                <div class="flex items-center">
                  <ChevronRightIcon 
                    v-if="index > 0" 
                    class="w-4 h-4 text-gray-400 mx-1 sm:mx-2 flex-shrink-0" 
                  />
                  <span 
                    :class="[
                      'text-sm truncate max-w-[120px] sm:max-w-none',
                      index === breadcrumbs.length - 1 
                        ? 'text-gray-900 font-medium' 
                        : 'text-gray-500'
                    ]"
                  >
                    {{ item.name }}
                  </span>
                </div>
              </li>
            </ol>
          </nav>
        </div>

        <!-- Right Section -->
        <div class="flex items-center space-x-2 sm:space-x-2">
          <!-- User Info -->
          <div class="hidden sm:flex items-center space-x-2 text-sm text-gray-600">
            <span>Bienvenido,</span>
            <span class="font-medium">{{ userNombre() }}</span>
          </div>

          <!-- Notifications -->
          <button class="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
            <BellIcon class="w-5 h-5 sm:w-6 sm:h-6" />
            <span class="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          <!-- User Menu -->
          <div class="relative">
            <button 
              @click="userMenuOpen = !userMenuOpen"
              class="flex items-center space-x-2 p-1 sm:p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <!-- Avatar con iniciales -->
              <div class="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                <span class="text-indigo-600 text-xs font-semibold">{{ userIniciales() }}</span>
              </div>
              <ChevronDownIcon class="w-3 h-3 sm:w-4 sm:h-4 text-gray-600" />
            </button>

            <!-- Dropdown Menu -->
            <div 
              v-if="userMenuOpen"
              class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50"
            >
              <div class="px-4 py-2 text-xs text-gray-500 border-b border-gray-100">
                Conectado como
                <div class="font-medium text-gray-700 truncate">{{ userNombreCompleto() }}</div>
              </div>
              
              <a href="#" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center">
                <UserIcon class="w-4 h-4 mr-2" />
                Mi Perfil
              </a>
              <a href="#" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center">
                <Cog6ToothIcon class="w-4 h-4 mr-2" />
                Configuración
              </a>
              <a 
                href="#" 
                class="block px-4 py-2 text-sm text-blue-600 hover:bg-gray-50 flex items-center"
                @click="verSesionesActivas"
              >
                <ShieldCheckIcon class="w-4 h-4 mr-2" />
                Sesiones Activas
              </a>
              
              <div class="border-t border-gray-100 my-1"></div>
              
              <!-- Botón de logout usando el composable actualizado -->
              <button 
                @click="logout"
                class="w-full text-left block px-4 py-2 text-sm text-red-600 hover:bg-gray-50 flex items-center"
              >
                <ArrowRightOnRectangleIcon class="w-4 h-4 mr-2" />
                Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>