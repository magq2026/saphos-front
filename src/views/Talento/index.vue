<template>
  <!-- <main class="w-full min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300"> -->
  <main class="w-full min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
    <!-- Navigation Bar -->
    <nav
      class="fixed z-30 w-full left-0 top-0 backdrop-blur-xl border-b border-gray-200/80 bg-white dark:bg-gray-800/95 dark:border-gray-700 shadow-sm"
      role="navigation"
      aria-label="Barra de navegación principal"
    >
      <div class="px-4 py-1 lg:px-6">
        <div class="flex items-center justify-between">
          <!-- Left Section -->
          <div class="flex items-center space-x-4">
            <!-- Mobile Menu Button -->
            <button
              @click="toggleSidebar"
              class="p-2 rounded-lg text-gray-600 hover:text-blue-600 hover:bg-blue-50 dark:text-gray-400 dark:hover:text-blue-400 dark:hover:bg-gray-700 transition-all duration-200 lg:hidden focus-visible:ring-2 focus-visible:ring-blue-500"
              aria-label="Abrir menú lateral"
              aria-expanded="isSidebarVisible"
            >
              <svg
                class="w-6 h-6 transition-transform duration-200"
                :class="{ 'rotate-90': isSidebarVisible }"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>

            <!-- Logo -->
            <div class="flex items-center space-x-3">
              <img
                src="../../assets/img/logo_nuevo_ecuador_200_50.png"
                alt="Logo Ecuador"
                class="h-8 lg:h-10 transition-all duration-300 hover:scale-105"
              />
              <div class="hidden lg:block">
                <div class="text-sm font-semibold text-gray-900 dark:text-white">
                  {{ userName }} | {{ moduleName }}
                </div>
              </div>
            </div>
          </div>

          <!-- Right Section -->
          <div class="flex items-center space-x-2">
            <!-- Search Button (Mobile) -->
            <button
              class="p-2 rounded-lg text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:text-gray-400 dark:hover:text-blue-400 dark:hover:bg-gray-700 transition-colors duration-200 lg:hidden"
              aria-label="Buscar"
              title="Buscar"
            >
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fill-rule="evenodd"
                  d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                  clip-rule="evenodd"
                />
              </svg>
            </button>

            <!-- Theme Toggle -->
            <button
              @click="toggleTheme"
              class="p-2 rounded-lg text-gray-500 hover:text-yellow-500 hover:bg-yellow-50 dark:text-gray-400 dark:hover:text-yellow-400 dark:hover:bg-gray-700 transition-all duration-200"
              aria-label="Cambiar tema"
              title="Cambiar tema"
            >
              <svg
                v-if="isDark"
                class="w-5 h-5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"
                />
              </svg>
              <svg
                v-else
                class="w-5 h-5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
              </svg>
            </button>

            <!-- Notifications -->
            <div class="relative">
              <button
                @click="toggleNotifications"
                class="p-2 rounded-lg text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:text-gray-400 dark:hover:text-blue-400 dark:hover:bg-gray-700 transition-colors duration-200 relative"
                aria-label="Notificaciones"
                title="Notificaciones"
              >
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z"
                  />
                </svg>
                <span
                  v-if="unreadNotifications > 0"
                  class="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white dark:border-gray-800 animate-pulse"
                  aria-label="Notificaciones nuevas"
                />
              </button>

              <!-- Notifications Dropdown -->
              <div
                v-show="showNotifications"
                class="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 py-2 z-50"
                role="menu"
                aria-label="Lista de notificaciones"
              >
                <div class="px-4 py-2 border-b border-gray-200 dark:border-gray-700">
                  <h3 class="text-sm font-semibold text-gray-900 dark:text-white flex items-center">
                    Notificaciones
                    <span
                      v-if="unreadNotifications > 0"
                      class="ml-2 px-2 py-1 text-xs bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 rounded-full animate-pulse"
                    >
                      {{ unreadNotifications }} nuevas
                    </span>
                  </h3>
                </div>
                <div class="max-h-96 overflow-y-auto">
                  <!-- Notification items would go here -->
                  <div class="px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
                    <p class="text-sm text-gray-600 dark:text-gray-300">
                      No hay notificaciones nuevas
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <!-- User Menu -->
            <div class="relative">
              <button
                @click="toggleUser"
                class="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-blue-500"
                aria-label="Menú de usuario"
                aria-haspopup="true"
                :aria-expanded="isUserOpen"
              >
                <img
                  class="w-8 h-8 rounded-full ring-2 ring-blue-300 dark:ring-blue-600"
                  src="https://flowbite.com/docs/images/people/profile-picture-5.jpg"
                  alt="Foto de perfil"
                />
                <svg
                  class="w-4 h-4 text-gray-500 transition-transform duration-200"
                  :class="{ 'rotate-180': isUserOpen }"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fill-rule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clip-rule="evenodd"
                  />
                </svg>
              </button>

              <!-- User Dropdown -->
              <div
                v-show="isUserOpen"
                class="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 py-1 z-50"
                role="menu"
                aria-label="Opciones de usuario"
              >
                <div class="px-4 py-2 border-b border-gray-200 dark:border-gray-700">
                  <p class="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {{ userName }}
                  </p>
                  <p class="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {{ userEmail }}
                  </p>
                </div>
                <div class="py-1">
                  <a
                    href="#"
                    class="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 dark:text-gray-300 dark:hover:bg-blue-900/20 transition-colors duration-150 group"
                    role="menuitem"
                  >
                    <svg class="w-4 h-4 mr-3" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fill-rule="evenodd"
                        d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                        clip-rule="evenodd"
                      />
                    </svg>
                    Perfil
                  </a>
                  <a
                    href="#"
                    class="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 dark:text-gray-300 dark:hover:bg-blue-900/20 transition-colors duration-150 group"
                    role="menuitem"
                  >
                    <svg class="w-4 h-4 mr-3" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fill-rule="evenodd"
                        d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z"
                        clip-rule="evenodd"
                      />
                    </svg>
                    Configuración
                  </a>
                  <button
                    @click="logout"
                    class="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 transition-colors duration-150"
                    role="menuitem"
                  >
                    <svg class="w-4 h-4 mr-3" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fill-rule="evenodd"
                        d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z"
                        clip-rule="evenodd"
                      />
                    </svg>
                    Cerrar Sesión
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>

    <!-- Main Content -->
    <!-- <div class="flex pt-16 overflow-hidden bg-gray-50 dark:bg-gray-900"> -->
    <div class="flex w-full pt-16 bg-gray-100 dark:bg-gray-900">
      <!-- Sidebar -->
      <aside
        id="sidebar"
        :class="[
          'fixed top-0 left-0 z-20 flex flex-col w-64 h-full pt-16 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-transform duration-300 lg:translate-x-0',
          { '-translate-x-full': !isSidebarVisible }
        ]"
        aria-label="Menú lateral"
        tabindex="-1"
      >
        <div class="flex flex-col flex-1 overflow-y-auto">
          <!-- Search (Mobile) -->
          <div class="py-4 px-1 lg:hidden">
            <div class="relative">
              <input
                type="text"
                placeholder="Buscar..."
                class="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xs text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:text-white transition-colors duration-200"
                aria-label="Buscar en el menú"
              />
              <svg
                class="absolute left-3 top-2.5 w-4 h-4 text-gray-400"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <title>Buscar</title>
                <path
                  fill-rule="evenodd"
                  d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                  clip-rule="evenodd"
                />
              </svg>
            </div>
          </div>

          <!-- Navigation Menu -->
          <nav class="flex-1 px-0 py-4 space-y-2" aria-label="Menú principal">
            <!-- Usuarios Section -->
            <div class="space-y-1 px-0">
              <button
                @click="toggleDropdown"
                class="flex items-center w-full px-1 py-1 border-b border-gray-200 text-sm font-medium text-gray-700 dark:text-gray-200 rounded-xs hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors duration-200 group focus-visible:ring-2 focus-visible:ring-blue-500"
                aria-expanded="isDropdownOpen"
                aria-controls="usuarios-dropdown"
              >
                <svg class="w-5 h-5 mr-3 text-gray-500 dark:text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
                </svg>
                <span class="flex-1 text-left">Usuarios</span>
                <svg
                  class="w-4 h-4 transition-transform duration-200"
                  :class="{ 'rotate-180': isDropdownOpen }"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fill-rule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clip-rule="evenodd"
                  />
                </svg>
              </button>

              <div v-show="isDropdownOpen" id="usuarios-dropdown" class="ml-4 border-l-2 border-blue-200 dark:border-blue-700 pl-0">
                <router-link
                  v-for="item in userMenuItems"
                  :key="item.to"
                  :to="item.to"
                  class="flex items-center px-2 pb-1 text-sm text-gray-600 dark:text-gray-400 rounded-xs hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-900 dark:hover:text-blue-200 transition-colors duration-150 group"
                  active-class="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-l-2 border-blue-500 -ml-0.5 pl-3.5"
                  role="menuitem"
                >
                  <component :is="item.icon" class="w-4 h-4 mr-1" />
                  {{ item.name }}
                </router-link>
              </div>
            </div>

            <!-- Asistencias Section -->
            <div class="space-y-1 px-0">
              <button
                @click="toggleAsistencia"
                class="flex items-center w-full px-1 py-1 border-b border-gray-200 text-sm font-medium text-gray-700 dark:text-gray-200 rounded-xs hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors duration-200 group focus-visible:ring-2 focus-visible:ring-blue-500"
                aria-expanded="isAsistenciaOpen"
                aria-controls="asistencias-dropdown"
              >
                <svg class="w-5 h-5 mr-3 text-gray-500 dark:text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
                </svg>
                <span class="flex-1 text-left">Asistencias</span>
                <svg
                  class="w-4 h-4 transition-transform duration-200"
                  :class="{ 'rotate-180': isAsistenciaOpen }"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fill-rule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clip-rule="evenodd"
                  />
                </svg>
              </button>

              <div v-show="isAsistenciaOpen" id="asistencias-dropdown" class="ml-4 border-l-2 border-blue-200 dark:border-blue-700 pl-0">
                <router-link
                  v-for="item in asistenciaMenuItems"
                  :key="item.to"
                  :to="item.to"
                  class="flex items-center px-2 pb-1 text-sm text-gray-600 dark:text-gray-400 rounded-xs hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-900 dark:hover:text-blue-200 transition-colors duration-150 group"
                  active-class="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-l-2 border-blue-500 -ml-0.5 pl-3.5"
                  role="menuitem"
                >
                  <component :is="item.icon" class="w-4 h-4 mr-1" />
                  {{ item.name }}
                </router-link>
              </div>
            </div>

            <!-- Main Menu Items -->
            <!-- <div class="space-y-1">
              <router-link
                v-for="item in mainMenuItems"
                :key="item.to"
                :to="item.to"
                class="flex items-center px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors duration-200 group"
                active-class="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                role="menuitem"
              >
                <component :is="item.icon" class="w-5 h-5 mr-3 text-gray-500 dark:text-gray-400 group-hover:text-current" />
                {{ item.name }}
                <span v-if="item.badge" :class="item.badge.class + ' ml-auto px-2 py-1 text-xs rounded-full font-bold'" aria-label="Estado">
                  {{ item.badge.text }}
                </span>
              </router-link>
            </div> -->

            <!-- Reportes Section -->
            <div class="space-y-1">
              <button
                @click="toggleReportes"
                class="flex items-center w-full px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors duration-200 group focus-visible:ring-2 focus-visible:ring-blue-500"
                aria-expanded="isReporteOpen"
                aria-controls="reportes-dropdown"
              >
                <svg class="w-5 h-5 mr-3 text-gray-500 dark:text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fill-rule="evenodd"
                    d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clip-rule="evenodd"
                  />
                </svg>
                <span class="flex-1 text-left">Reportes</span>
                <svg
                  class="w-4 h-4 transition-transform duration-200"
                  :class="{ 'rotate-180': isReporteOpen }"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fill-rule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clip-rule="evenodd"
                  />
                </svg>
              </button>

              <div v-show="isReporteOpen" id="reportes-dropdown" class="ml-4 space-y-1 border-l-2 border-blue-200 dark:border-blue-700 pl-3">
                <router-link
                  v-for="item in reportMenuItems"
                  :key="item.to"
                  :to="item.to"
                  class="flex items-center px-3 py-2 text-sm text-gray-600 dark:text-gray-400 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-900 dark:hover:text-blue-200 transition-colors duration-150 group"
                  active-class="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-l-2 border-blue-500 -ml-0.5 pl-3.5"
                  role="menuitem"
                >
                  <component :is="item.icon" class="w-4 h-4 mr-3" />
                  {{ item.name }}
                  <span v-if="item.badge" :class="item.badge.class + ' ml-auto text-xs font-bold'" aria-label="Estado">
                    {{ item.badge.text }}
                  </span>
                </router-link>
              </div>
            </div>
          </nav>

          <!-- Sidebar Footer -->
          <div class="p-4 border-t border-gray-200 dark:border-gray-700">
            <div class="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
              <span>v1.0.0</span>
              <button
                @click="logout"
                class="flex items-center text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-red-500"
                aria-label="Salir"
              >
                <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fill-rule="evenodd"
                    d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z"
                    clip-rule="evenodd"
                  />
                </svg>
                Salir
              </button>
            </div>
          </div>
        </div>
      </aside>

      <!-- CONTENIDO PRINCIPAL -RENDERIZADO DE PAGINAS -->
      <div id="main-content" class="flex-1 transition-all duration-300 bg-red-200">
        <div class="p-6"> 
          <router-view />
        </div>
      </div>
      
    </div>
  </main>
</template>

<script>
import { ref, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import { useToast } from "vue-toastification";
import Swal from 'sweetalert2';

// Icon components
const UserIcon = {
  template: `<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
    <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd" />
  </svg>`
};

const ChartIcon = {
  template: `<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
    <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
  </svg>`
};

const LockIcon = {
  template: `<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
    <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd" />
  </svg>`
};

const ClockIcon = {
  template: `<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd" />
  </svg>`
};

const CalendarIcon = {
  template: `<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
    <path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd" />
  </svg>`
};

const BellIcon = {
  template: `<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
    <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
  </svg>`
};

const UploadIcon = {
  template: `<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
    <path fill-rule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clip-rule="evenodd" />
  </svg>`
};

export default {
  components: {
    UserIcon,
    ChartIcon,
    LockIcon,
    ClockIcon,
    CalendarIcon,
    BellIcon,
    UploadIcon
  },
  
  setup() {
    const isUserOpen = ref(false);
    const showNotifications = ref(false);
    const isDark = ref(false);
    const userName = ref("Usuario");
    const userEmail = ref("usuario@ejemplo.com");
    const moduleName = ref("Talento Humano");
    const unreadNotifications = ref(0);
    
    const router = useRouter();
    const toast = useToast();

    const toggleTheme = () => {
      isDark.value = !isDark.value;
      document.documentElement.classList.toggle('dark', isDark.value);
    };

    const toggleUser = () => {
      isUserOpen.value = !isUserOpen.value;
      showNotifications.value = false;
    };

    const toggleNotifications = () => {
      showNotifications.value = !showNotifications.value;
      isUserOpen.value = false;
    };

    const logout = async () => {
      try {
        const result = await Swal.fire({
          title: '¿Cerrar sesión?',
          text: '¿Estás seguro de que deseas salir del sistema?',
          icon: 'question',
          showCancelButton: true,
          confirmButtonColor: '#3085d6',
          cancelButtonColor: '#d33',
          confirmButtonText: 'Sí, salir',
          cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
          await axios.post("/logout.php");
          localStorage.removeItem("user");
          localStorage.removeItem("modulo_seleccionado");
          router.push("/");
          toast.success("Has cerrado sesión correctamente.");
        }
      } catch (error) {
        console.error("Error cerrando sesión:", error);
        toast.error("Error al cerrar sesión");
      }
    };

    const handleClickOutside = (event) => {
      if (!event.target.closest('.relative')) {
        isUserOpen.value = false;
        showNotifications.value = false;
      }
    };

    onMounted(() => {
      document.addEventListener("click", handleClickOutside);
      
      // Check for saved theme preference or respect OS preference
      if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        isDark.value = true;
        document.documentElement.classList.add('dark');
      } else {
        isDark.value = false;
        document.documentElement.classList.remove('dark');
      }

      // Load user data
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          const user = JSON.parse(storedUser);
          userName.value = user.nombres || user.username || "Usuario";
          userEmail.value = user.email || "usuario@ejemplo.com";
        } catch (error) {
          console.error("Error parsing user data:", error);
        }
      }
    });

    onUnmounted(() => {
      document.removeEventListener("click", handleClickOutside);
    });

    return {
      isUserOpen,
      showNotifications,
      isDark,
      userName,
      userEmail,
      moduleName,
      unreadNotifications,
      toggleTheme,
      toggleUser,
      toggleNotifications,
      logout
    };
  },

  data() {
    return {
      isSidebarVisible: false,
      isDropdownOpen: false,
      isAsistenciaOpen: false,
      isReporteOpen: false,
      userMenuItems: [
        { to: "/talento-humano/usuarios", name: "Usuarios", icon: "UserIcon" },
        { to: "/talento-humano/consolidado1", name: "Consolidado", icon: "ChartIcon" },
        { to: "/ticket-completo", name: "Completo", icon: "LockIcon" }
      ],
      asistenciaMenuItems: [
        { to: "/talento-humano/atrasos", name: "Atrasos", icon: "UserIcon" },
        { to: "/talento-humano/faltas", name: "Faltas", icon: "ChartIcon" },
      ],
      mainMenuItems: [
        { 
          to: "/talento-humano/atrasos", 
          name: "Atrasos", 
          icon: "ClockIcon",
          badge: { text: "🔴", class: "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200" }
        },
        { 
          to: "/talento-humano/faltas", 
          name: "Faltas", 
          icon: "CalendarIcon",
          badge: { text: "✔", class: "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200" }
        },
        { to: "/talento-humano/vacaciones", name: "Vacaciones", icon: "CalendarIcon" },
        { to: "#", name: "Notificaciones", icon: "BellIcon" },
        { to: "/cargar-empleado", name: "Cargar Empleados", icon: "UploadIcon" }
      ],
      reportMenuItems: [
        { to: "/reporte-horario", name: "Horario", icon: "ClockIcon" },
        { 
          to: "/reporte-asistencias", 
          name: "Asistencias Individuales", 
          icon: "UserIcon",
          badge: { text: "✔", class: "text-green-500" }
        },
        { 
          to: "/reporte-asistencias-dep", 
          name: "Asistencias Departamentales", 
          icon: "ChartIcon",
          badge: { text: "✔", class: "text-green-500" }
        },
        { to: "/reporte-horarios", name: "Horarios", icon: "ClockIcon" },
        { to: "/talento-humano/consolidado", name: "Consolidado", icon: "ChartIcon" }
      ]
    };
  },

  methods: {
    toggleSidebar() {
      this.isSidebarVisible = !this.isSidebarVisible;
    },

    toggleDropdown() {
      this.isDropdownOpen = !this.isDropdownOpen;
      if (this.isDropdownOpen) {
        this.isReporteOpen = false;
        this.isAsistenciaOpen = false;
      }
    },

    toggleAsistencia() {
      this.isAsistenciaOpen = !this.isAsistenciaOpen;
      if (this.isAsistenciaOpen) {
        this.isDropdownOpen = false;
        this.isReporteOpen = false;
      }
    },

    toggleReportes() {
      this.isReporteOpen = !this.isReporteOpen;
      if (this.isReporteOpen) {
        this.isDropdownOpen = false;
        this.isAsistenciaOpen = false;
      }
    }
  }
};
</script>

<style scoped>
/* Smooth transitions for all interactive elements */
* {
  transition-property: color, background-color, border-color, transform, opacity;
  transition-duration: 200ms;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
}

/* Custom scrollbar for sidebar */
#sidebar::-webkit-scrollbar {
  width: 4px;
}

#sidebar::-webkit-scrollbar-track {
  background: transparent;
}

#sidebar::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 2px;
}

#sidebar::-webkit-scrollbar-thumb:hover {
  background: #9ca3af;
}

.dark #sidebar::-webkit-scrollbar-thumb {
  background: #4b5563;
}

.dark #sidebar::-webkit-scrollbar-thumb:hover {
  background: #6b7280;
}

/* Focus styles for accessibility */
button:focus-visible,
a:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: 2px;
}

/* Animation for notifications badge */
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.bg-red-500 {
  animation: pulse 2s infinite;
}
</style>