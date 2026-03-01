<template>
  <div class="h-full flex flex-col">
    <!-- Logo Section -->
    <div class="py-4 px-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
      <div class="flex items-center justify-between">
        <div v-if="!isCollapsed || isMobile" class="flex items-center space-x-3">
          <img
            src="@/assets/img/logo_nuevo_ecuador_200_50.png"
            alt="Logo Ecuador"
            class="h-10"
          />
        </div>
        <div class="flex items-center space-x-2">
          <!-- Botón cerrar en móvil -->
          <button
            v-if="isMobile"
            @click="$emit('close-mobile')"
            class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors lg:hidden"
          >
            <svg class="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 overflow-y-auto py-2">
      <ul class="space-y-1 px-2">
        <!-- Dashboard -->
        <li>
          <router-link
            to="/hospital"
            @click="isMobile && $emit('close-mobile')"
            :class="[
              'flex items-center px-3 py-3 rounded-lg transition-colors group text-sm',
              $route.path === '/hospital' 
                ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-r-2 border-blue-600' 
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
            ]"
          >
            <HomeIcon :class="['flex-shrink-0 w-5 h-5', (isCollapsed && !isMobile) ? 'mx-auto' : 'mr-3']" />
            <span v-if="!isCollapsed || isMobile" class="font-medium">Dashboard</span>
          </router-link>
        </li>

        <!-- Reporte de Faltas (Solo con partida) -->
        <li v-if="puedeVerFaltas">
          <router-link
            to="/hospital/reporte-falta"
            @click="isMobile && $emit('close-mobile')"
            :class="[
              'flex items-center px-3 py-3 rounded-lg transition-colors group text-sm',
              $route.path.includes('reporte-falta') 
                ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-r-2 border-blue-600' 
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
            ]"
          >
            <ChartBarIcon :class="['flex-shrink-0 w-5 h-5', (isCollapsed && !isMobile) ? 'mx-auto' : 'mr-3']" />
            <span v-if="!isCollapsed || isMobile" class="font-medium flex items-center">
              Reporte de Faltas
              <span class="ml-2 text-xs bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-2 py-1 rounded-full">Partida</span>
            </span>
          </router-link>
        </li>

        <!-- Gestión de Unidad (Solo para jefes) -->
        <li v-if="esJefe">
          <div class="px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Gestión de Unidad
          </div>
          
          <!-- Mi Unidad -->
          <router-link
            to="/hospital/mi-unidad"
            @click="isMobile && $emit('close-mobile')"
            :class="[
              'flex items-center px-3 py-3 rounded-lg transition-colors group text-sm',
              $route.path.includes('mi-unidad') 
                ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-r-2 border-blue-600' 
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
            ]"
          >
            <UsersIcon :class="['flex-shrink-0 w-5 h-5', (isCollapsed && !isMobile) ? 'mx-auto' : 'mr-3']" />
            <span v-if="!isCollapsed || isMobile" class="font-medium flex items-center">
              Mi Personal
              <span v-if="esSuperHod" class="ml-2 text-xs bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 px-2 py-1 rounded-full">SHOD</span>
              <span v-else-if="esHod" class="ml-2 text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded-full">HOD</span>
            </span>
          </router-link>

          <!-- Aprobaciones -->
          <router-link
            to="/hospital/aprobaciones"
            @click="isMobile && $emit('close-mobile')"
            :class="[
              'flex items-center px-3 py-3 rounded-lg transition-colors group text-sm',
              $route.path.includes('aprobaciones') 
                ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-r-2 border-blue-600' 
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
            ]"
          >
            <CheckIcon :class="['flex-shrink-0 w-5 h-5', (isCollapsed && !isMobile) ? 'mx-auto' : 'mr-3']" />
            <span v-if="!isCollapsed || isMobile" class="font-medium">Aprobaciones</span>
          </router-link>
        </li>

        <!-- Sección Personal -->
        <li>
          <div class="px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Personal
          </div>
          
          <!-- Mi Asistencia -->
          <router-link
            to="/hospital/mi-asistencia"
            @click="isMobile && $emit('close-mobile')"
            :class="[
              'flex items-center px-3 py-3 rounded-lg transition-colors group text-sm',
              $route.path.includes('mi-asistencia') 
                ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-r-2 border-blue-600' 
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
            ]"
          >
            <CalendarIcon :class="['flex-shrink-0 w-5 h-5', (isCollapsed && !isMobile) ? 'mx-auto' : 'mr-3']" />
            <span v-if="!isCollapsed || isMobile" class="font-medium">Mi Asistencia</span>
          </router-link>

          <!-- Mis Solicitudes -->
          <router-link
            to="/hospital/mis-solicitudes"
            @click="isMobile && $emit('close-mobile')"
            :class="[
              'flex items-center px-3 py-3 rounded-lg transition-colors group text-sm',
              $route.path.includes('mis-solicitudes') 
                ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-r-2 border-blue-600' 
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
            ]"
          >
            <DocumentTextIcon :class="['flex-shrink-0 w-5 h-5', (isCollapsed && !isMobile) ? 'mx-auto' : 'mr-3']" />
            <span v-if="!isCollapsed || isMobile" class="font-medium">Mis Solicitudes</span>
          </router-link>
        </li>

        <!-- Información del Usuario -->
        <li>
          <div class="px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Información
          </div>
          <div class="ml-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div class="text-xs text-gray-600 dark:text-gray-300 space-y-1">
              <div class="flex justify-between">
                <span>Rol:</span>
                <span class="font-semibold">{{ userRolDisplay }}</span>
              </div>
              <div class="flex justify-between">
                <span>Partida:</span>
                <span :class="puedeVerFaltas ? 'text-green-600 dark:text-green-400 font-semibold' : 'text-gray-500 dark:text-gray-400'">
                  {{ puedeVerFaltas ? 'SI' : 'NO' }}
                </span>
              </div>
              <div class="flex justify-between">
                <span>Depto:</span>
                <span class="font-mono text-xs">{{ userDepaId }}</span>
              </div>
            </div>
          </div>
        </li>
      </ul>
    </nav>

    <!-- User Section -->
    <div class="p-4 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
      <div class="flex items-center space-x-3">
        <div class="w-8 h-8 rounded-full bg-green-200 dark:bg-green-700 flex items-center justify-center overflow-hidden">
          <UserIcon class="w-5 h-5 text-gray-600 dark:text-gray-300" />
        </div>
        <div v-if="(!isCollapsed || isMobile) && !isMobile" class="flex-1 min-w-0">
          <p class="text-sm font-medium text-gray-900 dark:text-white truncate">
            {{ userData.fullName || 'Usuario' }}
          </p>
          <p class="text-sm text-gray-500 dark:text-gray-400 truncate">
            {{ userData.email || 'Hospital' }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { usePermissions } from '@/composables/usePermissions'
import { markRaw } from 'vue'

// Props y Emits
defineProps({
  isCollapsed: Boolean,
  isMobile: Boolean
})

defineEmits(['toggle', 'close-mobile'])

// Composable de permisos
const { 
  esJefe, 
  esSuperHod, 
  esHod, 
  puedeVerFaltas, 
  getUserData,
  userNombreCompleto 
} = usePermissions()

// Datos del usuario
const userData = ref({
  fullName: '',
  email: ''
})

// Computed
const userRolDisplay = computed(() => {
  const user = getUserData()
  if (user.rol_sistema === 'SHOD') return 'SUPERHOD'
  if (user.rol_sistema === 'HOD') return 'JEFE UNIDAD'
  if (user.rol_sistema === 'STAFF') return 'PERSONAL'
  return 'USUARIO'
})

const userDepaId = computed(() => {
  const user = getUserData()
  return user.depa_id || 'N/A'
})

// Icon components
const HomeIcon = { template: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>` }

const ChartBarIcon = { template: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>` }

const UsersIcon = { template: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" /></svg>` }

const CheckIcon = { template: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>` }

const CalendarIcon = { template: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>` }

const DocumentTextIcon = { template: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>` }

const UserIcon = { template: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>` }

// Inicialización
onMounted(() => {
  const storedUser = localStorage.getItem("user")
  if (storedUser) {
    try {
      const user = JSON.parse(storedUser)
      userData.value.fullName = userNombreCompleto()
      userData.value.email = user.departamento || 'Hospital'
    } catch (error) {
      console.error("Error parsing user data:", error)
      userData.value = { fullName: "Usuario", email: "Hospital" }
    }
  }
})
</script>