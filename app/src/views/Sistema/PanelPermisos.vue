<!-- src/views/Sistema/PanelPermisos.vue -->
<template>
  <div class="space-y-6 mx-4">
    <!-- Header -->
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-800">Panel de Permisos</h1>
      <p class="text-gray-500">Gestión de usuarios, roles y permisos del sistema</p>
    </div>

    <!-- Tabs -->
    <div class="border-b border-gray-200 mb-6">
      <nav class="flex space-x-8">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          @click="activeTab = tab.id"
          :class="[
            'py-2 px-1 border-b-2 font-medium text-sm transition-colors',
            activeTab === tab.id
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          ]"
        >
          <i :class="tab.icon" class="mr-2"></i>
          {{ tab.name }}
        </button>
      </nav>
    </div>

    <!-- Content -->
    <div class="bg-white rounded-lg shadow">
      <div class="p-6">
        <!-- Usuarios Tab -->
        <div v-if="activeTab === 'usuarios'">
          <UsuariosPanel />
        </div>

        <!-- Permisos Tab -->
        <div v-if="activeTab === 'permisos'">
          <PermisosAsignacion />
        </div>

        <!-- Permisos Por Empleado -->
        <div v-if="activeTab === 'permisos_por_usuario'">
          <PermisosPorUsuario />
        </div>

        <!-- Auditoría Tab -->
        <div v-if="activeTab === 'auditoria'">
          <AuditoriaPanel />
        </div>

        <!-- Roles Tab -->
        <div v-if="activeTab === 'roles'">
          <RolesPanel />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import UsuariosPanel from '@/components/Sistema/PanelPermisos/UsuariosPanel.vue'
import PermisosAsignacion from '@/components/Sistema/PanelPermisos/PermisosAsignacion.vue'
import PermisosPorUsuario from '@/components/Sistema/PanelPermisos/PermisosPorUsuario.vue'
import AuditoriaPanel from '@/components/Sistema/PanelPermisos/AuditoriaPanel.vue'
import RolesPanel from '@/components/Sistema/PanelPermisos/RolesPanel.vue'

const activeTab = ref('usuarios')

const tabs = [
  { id: 'usuarios', name: 'Usuarios', icon: 'fas fa-users' },
  { id: 'permisos', name: 'Permisos', icon: 'fas fa-key' },
  { id: 'permisos_por_usuario', name: 'Permisos por Usuario', icon: 'fas fa-user-check' },
  { id: 'auditoria', name: 'Auditoría', icon: 'fas fa-history' },
  { id: 'roles', name: 'Roles', icon: 'fas fa-tags' }
]
</script>
