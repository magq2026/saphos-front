<!-- src/components/Talento/PlanificacionComp.vue -->
<template>
  <div class="h-full">
    <PlanificacionDrawer :abierto="true" @cerrar="() => {}" />
  </div>
</template>

<script setup>
import PlanificacionDrawer from './PlanificacionDrawer.vue'
</script>