<!-- src/components/UI/StatCard.vue -->
<template>
  <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <div class="flex items-center justify-between">
      <div>
        <p class="text-sm font-medium text-gray-600">{{ title }}</p>
        <p class="text-2xl font-bold text-gray-900 mt-1">{{ value }}</p>
        <p :class="[
          'text-sm mt-1',
          trend === 'up' ? 'text-green-600' : 'text-red-600'
        ]">
          {{ change }} from last month
        </p>
      </div>
      <div :class="[
        'p-3 rounded-lg',
        trend === 'up' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
      ]">
        <component :is="icon" class="w-6 h-6" />
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: String,
  value: String,
  change: String,
  trend: String,
  icon: Object
})
</script>