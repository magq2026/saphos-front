<!-- src/components/UI/ActivityItem.vue -->
<template>
  <div class="flex items-start space-x-3">
    <div class="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
    <div class="flex-1">
      <p class="text-sm text-gray-900">
        <span class="font-medium">{{ activity.user }}</span> {{ activity.action }}
      </p>
      <p class="text-xs text-gray-500 mt-1">{{ activity.time }}</p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  activity: Object
})
</script>