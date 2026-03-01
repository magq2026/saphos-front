<template>
  <div class="h-full w-full flex bg-gray-50 dark:bg-gray-900">
    <!-- Overlay para móvil -->
    <div 
      v-if="sidebarOpenMobile && isMobile"
      class="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
      @click="sidebarOpenMobile = false"
    ></div>

    <!-- Sidebar -->
    <div 
      :class="[
        'bg-white dark:bg-gray-800 shadow-lg transition-all duration-300 flex flex-col z-50',
        'fixed lg:relative inset-y-0 left-0 transform',
        isMobile ? (sidebarOpenMobile ? 'translate-x-0' : '-translate-x-full') : '',
        sidebarCollapsed ? 'w-20' : 'w-64'
      ]"
    >
      <HgdzSidebar 
        :is-collapsed="sidebarCollapsed"
        :is-mobile="isMobile"
        @toggle="toggleSidebar"
        @close-mobile="sidebarOpenMobile = false"
      />
    </div>
    
    <!-- Main Content Area -->
    <div class="flex-1 flex flex-col h-full min-w-0 w-full">
      <!-- Header -->
      <HgdzHeader 
        :sidebar-collapsed="sidebarCollapsed"
        :sidebar-open-mobile="sidebarOpenMobile"
        @toggle-sidebar="toggleSidebar"
      />
      
      <!-- Main Content -->
      <main class="flex-1 overflow-auto">
        <div class="h-full p-0 sm:p-0">
          <div class="">
            <!-- Aquí se renderizan las vistas hijas -->
            <router-view />
          </div>
        </div>
      </main>

      <!-- Footer -->
      <HgdzFooter />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import HgdzSidebar from './HgdzSidebar.vue'
import HgdzHeader from './HgdzHeader.vue'
import HgdzFooter from './HgdzFooter.vue'

const sidebarCollapsed = ref(false)
const sidebarOpenMobile = ref(false)
const isMobile = ref(false)

const checkScreenSize = () => {
  isMobile.value = window.innerWidth < 1024
  if (!isMobile.value) {
    sidebarOpenMobile.value = false
  }
}

const toggleSidebar = () => {
  if (isMobile.value) {
    sidebarOpenMobile.value = !sidebarOpenMobile.value
  } else {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }
}

onMounted(() => {
  checkScreenSize()
  window.addEventListener('resize', checkScreenSize)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkScreenSize)
})
</script>