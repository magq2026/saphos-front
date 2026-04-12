<!-- components/PermissionGuard.vue -->
<template>
  <slot v-if="hasPermission" />
  <div v-else-if="showFallback" class="permission-denied">
    <slot name="fallback">
      <div class="text-center p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <p class="text-yellow-700 text-sm">
          ⚠️ No tienes permisos para ver este contenido
        </p>
      </div>
    </slot>
  </div>
</template>

<script>
import { RolePermissions } from '@/utils/rolePermissions';

export default {
  name: 'PermissionGuard',
  props: {
    action: {
      type: String,
      required: true
    },
    resource: {
      type: String,
      default: null
    },
    showFallback: {
      type: Boolean,
      default: true
    }
  },
  computed: {
    hasPermission() {
      return RolePermissions.puede(this.action, this.resource);
    }
  }
};
</script>