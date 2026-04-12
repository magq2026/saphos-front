<template>
  <div class="p-4">
    <h2 class="text-2xl font-bold mb-4">Gestión de Módulos</h2>
    
    <div class="overflow-x-auto">
      <table class="min-w-full bg-white border border-red-300">
        <thead>
          <tr class="bg-red-100">
            <th colspan="4" class="border-b border-red-300 text-center p-2">Usuarios</th>
          </tr>
          <tr class="border-b border-red-400">
            <th class="border-r border-red-300 p-2">Usuario</th>
            <th class="border-r border-red-300 p-2">Módulo</th>
            <th class="border-r border-red-300 p-2">Rol</th>
            <th class="p-2">Acción</th>
          </tr>
        </thead>
        <tbody>
          <tr class="border-b">
            <td class="p-2 border-r border-red-300">MIGUEL ANGEL</td>
            <td class="p-2 border-r border-red-300">TALENTO HUMANO</td>
            <td class="p-2 border-r border-red-300">ADMIN</td>
            <td class="p-2">
              <button class="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 transition-colors">
                Editar
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ModulosView'
}
</script>