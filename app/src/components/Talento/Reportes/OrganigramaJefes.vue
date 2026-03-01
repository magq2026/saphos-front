<!-- src/components/Talento/Reportes/OrganigramaJefes.vue -->
<script setup>
defineProps({
  jefes: Array
})
</script>

<template>
   <div class="w-full px-4 py-6">
    <h2 class="text-2xl font-bold mb-6 text-center">Organigrama de Jefes</h2>

    <div class="overflow-x-auto">
      <table class="min-w-full border-collapse border rounded-lg overflow-hidden shadow-sm bg-white">
        <thead class="bg-gray-100">
          <tr>
            <th class="text-left px-4 py-3 border">#</th>
            <th class="text-left px-4 py-3 border">Departamento</th>
            <th class="text-left px-4 py-3 border">Nombre</th>            
            <th class="text-left px-4 py-3 border">Usuario</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(jefe, index) in jefes" :key="index" class="hover:bg-gray-50">
            <td class="px-4 py-2 border">{{ index + 1 }}</td>
            <td class="px-4 py-2 border">{{ jefe.departamento }}</td>
            <td class="px-4 py-2 border">{{ jefe.nombre_empleado }}</td>            
            <td class="px-4 py-2 border">{{ jefe.usuario }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
