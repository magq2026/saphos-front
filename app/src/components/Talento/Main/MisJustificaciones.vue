<!-- src/components/Talento/Main/MisJustificaciones.vue -->
<template>
  <div class="container mx-auto p-4">
    <!-- Loader -->
    <div v-if="cargando" class="flex justify-center items-center h-64"><div class="loader-spinner"></div></div>

    <div v-else>    

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 p-4">
        <!-- Contenedor principal -->
        <div class="bg-white rounded-2xl p-4 md:p-6 border border-gray-100">
          
          <!-- HEADER: Título + Usuario + Acciones -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100">
            
            <!-- Título de la sección -->
            <div>
              <h2 class="text-xl font-bold text-gray-800 flex items-center gap-2"><span class="text-blue-600">📝</span> Mis Justificaciones</h2><p class="text-sm text-gray-500 mt-1">Panel de control personal</p>
            </div>

            <!-- Info del usuario + Botones -->
            <div class="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              
              <!-- Badge de usuario -->
              <div class="flex items-center gap-3 bg-white px-3 py-2 rounded-lg border border-gray-200 shadow-sm">
                <div class="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                  {{ (usuarioData.nombre_completo || usuarioData.nombre || 'U')[0]?.toUpperCase() }}
                </div>
                <div class="text-sm">
                  <div class="font-medium text-gray-800">{{ usuarioData.nombre_completo || usuarioData.nombre || 'Usuario' }}</div>
                  <div class="text-xs text-gray-500">{{ usuarioData.departamento || 'Sin departamento' }}</div>
                </div>
              </div>

              <!-- Botones de exportación -->
              <div class="flex items-center gap-2">
                <button
                  @click="exportarExcel"
                  :disabled="exportando"
                  class="group flex items-center gap-2 px-3 py-2 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-200 hover:bg-emerald-100 hover:border-emerald-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                  title="Exportar a Excel"
                >
                  <svg class="w-4 h-4 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span class="hidden sm:inline">{{ exportando ? '...' : 'Excel' }}</span>
                </button>

                <button
                  @click="exportarPDF"
                  :disabled="exportando"
                  class="group flex items-center gap-2 px-3 py-2 bg-rose-50 text-rose-700 rounded-lg border border-rose-200 hover:bg-rose-100 hover:border-rose-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                  title="Exportar a PDF"
                >
                  <svg class="w-4 h-4 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                  <span class="hidden sm:inline">{{ exportando ? '...' : 'PDF' }}</span>
                </button>
              </div>
            </div>
          </div>

          <!-- GRID DE ESTADÍSTICAS -->
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            
            <!-- Tarjeta 1: Total -->
            <div class="group bg-white rounded-xl p-4 md:p-5 shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 transition-all duration-300">
              <div class="flex items-center justify-between mb-3">
                <div class="p-2 bg-blue-50 rounded-lg text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 md:h-6 md:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <span class="text-[10px] md:text-xs font-semibold text-green-700 bg-green-50 px-2 py-0.5 rounded-full border border-green-100">Total</span>
              </div>
              <div class="text-gray-500 text-xs md:text-sm font-medium">Justificaciones</div>
              <div class="text-2xl md:text-3xl font-bold text-gray-800 mt-1">{{ totalJustificaciones }}</div>
            </div>

            <!-- Tarjeta 2: Este Mes -->
            <div class="group bg-white rounded-xl p-4 md:p-5 shadow-sm border border-gray-100 hover:shadow-md hover:border-green-200 transition-all duration-300">
              <div class="flex items-center justify-between mb-3">
                <div class="p-2 bg-green-50 rounded-lg text-green-600 group-hover:bg-green-600 group-hover:text-white transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 md:h-6 md:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
              <div class="text-gray-500 text-xs md:text-sm font-medium">Este Mes</div>
              <div class="text-2xl md:text-3xl font-bold text-gray-800 mt-1">{{ justificacionesEsteMes }}</div>
            </div>

            <!-- Tarjeta 3: Empleados -->
            <div class="group bg-white rounded-xl p-4 md:p-5 shadow-sm border border-gray-100 hover:shadow-md hover:border-purple-200 transition-all duration-300">
              <div class="flex items-center justify-between mb-3">
                <div class="p-2 bg-purple-50 rounded-lg text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 md:h-6 md:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
              </div>
              <div class="text-gray-500 text-xs md:text-sm font-medium">Empleados</div>
              <div class="text-2xl md:text-3xl font-bold text-gray-800 mt-1">{{ empleadosJustificados.length }}</div>
            </div>

            <!-- Tarjeta 4: Promedio -->
            <div class="group bg-white rounded-xl p-4 md:p-5 shadow-sm border border-gray-100 hover:shadow-md hover:border-orange-200 transition-all duration-300">
              <div class="flex items-center justify-between mb-3">
                <div class="p-2 bg-orange-50 rounded-lg text-orange-600 group-hover:bg-orange-600 group-hover:text-white transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 md:h-6 md:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
              </div>
              <div class="text-gray-500 text-xs md:text-sm font-medium">Promedio Diario</div>
              <div class="text-2xl md:text-3xl font-bold text-gray-800 mt-1">{{ promedioDiario }}</div>
            </div>

          </div>
        </div>

        <!-- SECCIÓN 2: TOP EMPLEADOS -->
        <div v-if="topEmpleados.length > 0" class="bg-white rounded-xl shadow-sm border border-gray-100 p-6 overflow-hidden flex flex-col h-full">
          <div class="flex items-center justify-between mb-5">
            <h2 class="text-lg font-bold text-gray-800 flex items-center gap-2">
              <span class="text-yellow-500">🏆</span> Top 10 Empleados con más Justificaciones
            </h2>
            <span class="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded border border-gray-200">Ranking Mensual</span>
          </div>
          
          <div class="overflow-y-auto pr-2 custom-scrollbar flex-1">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div v-for="(emp, index) in topEmpleados" :key="emp.nombre" 
                  class="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:border-blue-200 hover:bg-blue-50/50 transition-colors cursor-default">
                
                <div class="flex items-center gap-3">
                  <!-- Rank Number -->
                  <div class="flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold"
                      :class="index < 3 ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-500'">
                    {{ index + 1 }}
                  </div>
                  <!-- Nombre -->
                  <span class="font-medium text-gray-700 text-sm truncate max-w-[120px]">{{ emp.nombre }}</span>
                </div>

                <!-- Badge de Cantidad -->
                <span class="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-100 text-blue-700">
                  {{ emp.total }}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
     

      <!-- Filtros MEJORADOS con búsqueda tipo DataTables -->
      <div class="bg-white rounded-lg shadow-md p-4 mb-6">
        <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
          <!-- Búsqueda global tipo DataTables -->
          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-gray-700 mb-1">🔍 Buscar</label>
            <div class="relative">
              <input
                type="text"
                v-model="busquedaGlobal"
                placeholder="Buscar en todas las columnas..."
                class="w-full p-2 pl-9 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <span class="absolute left-3 top-2.5 text-gray-400">🔍</span>
            </div>
            <p class="text-xs text-gray-400 mt-1">Busca por empleado, cédula, memorando, etc.</p>
          </div>

          <!-- Fecha Desde -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">📅 Fecha Desde</label>
            <input
              type="date"
              v-model="filtroFechaInicio"
              class="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <!-- Fecha Hasta -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">📅 Fecha Hasta</label>
            <input
              type="date"
              v-model="filtroFechaFin"
              class="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <!-- Botones -->
          <div class="flex items-end gap-2">
            <button
              @click="aplicarFiltros"
              class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              🔍 Aplicar
            </button>
            <button
              @click="limpiarFiltros"
              class="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
              title="Limpiar filtros"
            >
              🗑️
            </button>
          </div>
        </div>

        <!-- Indicador de filtros activos -->
        <div v-if="filtrosActivos" class="mt-3 pt-3 border-t border-gray-200">
          <div class="flex flex-wrap gap-2 items-center">
            <span class="text-xs text-gray-500">Filtros activos:</span>
            <span v-if="busquedaGlobal" class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-700">
              🔍 Buscar: "{{ busquedaGlobal }}"
              <button @click="busquedaGlobal = ''" class="ml-1 hover:text-purple-900">✕</button>
            </span>
            <span v-if="filtroFechaInicio" class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">
              📅 Desde: {{ formatFecha(filtroFechaInicio) }}
              <button @click="filtroFechaInicio = ''; aplicarFiltros()" class="ml-1 hover:text-green-900">✕</button>
            </span>
            <span v-if="filtroFechaFin" class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">
              📅 Hasta: {{ formatFecha(filtroFechaFin) }}
              <button @click="filtroFechaFin = ''; aplicarFiltros()" class="ml-1 hover:text-green-900">✕</button>
            </span>
          </div>
        </div>
      </div>

      <!-- Tabla de justificaciones realizadas con búsqueda integrada -->
      <div class="bg-white rounded-lg shadow-md overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">#</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" @click="ordenarPor('fecha')">
                  Fecha de la Falta
                  <span v-if="campoOrden === 'fecha'" class="ml-1">{{ ordenAscendente ? '↑' : '↓' }}</span>
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" @click="ordenarPor('empleado_nombre')">
                  Empleado Justificado
                  <span v-if="campoOrden === 'empleado_nombre'" class="ml-1">{{ ordenAscendente ? '↑' : '↓' }}</span>
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cédula</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Departamento</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" @click="ordenarPor('numero_memo')">
                  N° Memorando
                  <span v-if="campoOrden === 'numero_memo'" class="ml-1">{{ ordenAscendente ? '↑' : '↓' }}</span>
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha Justificación</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Observación</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="(item, index) in justificacionesPaginadas" :key="item.just_id" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ ((paginaActual - 1) * itemsPorPagina) + index + 1 }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ formatFecha(item.fecha) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {{ item.empleado_nombre || 'No disponible' }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ item.cedula || '---' }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ item.departamento_nombre || '---' }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">{{ item.numero_memo }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatFechaHora(item.fecha_justificacion) }}</td>
                <td class="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{{ item.observacion || '---' }}</td>
              </tr>
              <tr v-if="justificacionesPaginadas.length === 0">
                <td colspan="8" class="px-6 py-8 text-center text-gray-500">
                  No hay justificaciones que coincidan con los filtros seleccionados
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Paginación mejorada -->
      <div class="mt-4 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div class="text-sm text-gray-500">
          Mostrando {{ ((paginaActual - 1) * itemsPorPagina) + 1 }} - 
          {{ Math.min(paginaActual * itemsPorPagina, justificacionesFiltradas.length) }} 
          de {{ justificacionesFiltradas.length }} registros
        </div>
        
        <div class="flex gap-2">
          <button
            @click="paginaActual = 1"
            :disabled="paginaActual === 1"
            class="px-3 py-1 border rounded-lg hover:bg-gray-50 disabled:opacity-50"
            title="Primera página"
          >
            ⏮
          </button>
          <button
            @click="paginaActual--"
            :disabled="paginaActual === 1"
            class="px-3 py-1 border rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            Anterior
          </button>
          <span class="px-3 py-1 text-gray-700">
            Página {{ paginaActual }} de {{ totalPaginas || 1 }}
          </span>
          <button
            @click="paginaActual++"
            :disabled="paginaActual === totalPaginas || totalPaginas === 0"
            class="px-3 py-1 border rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            Siguiente
          </button>
          <button
            @click="paginaActual = totalPaginas"
            :disabled="paginaActual === totalPaginas || totalPaginas === 0"
            class="px-3 py-1 border rounded-lg hover:bg-gray-50 disabled:opacity-50"
            title="Última página"
          >
            ⏭
          </button>
        </div>
        
        <div class="flex items-center gap-2">
          <span class="text-sm text-gray-500">Mostrar:</span>
          <select v-model="itemsPorPagina" @change="paginaActual = 1" class="px-2 py-1 border rounded-lg">
            <option :value="10">10</option>
            <option :value="25">25</option>
            <option :value="50">50</option>
            <option :value="100">100</option>
          </select>
          <span class="text-sm text-gray-500">por página</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import apiMain from '@/services/api'
import Swal from 'sweetalert2'
import { usePermissions } from '@/composables/usePermissions'

const { getUserData } = usePermissions()

// ============================================
// ESTADO
// ============================================
const cargando = ref(true)
const exportando = ref(false)
const justificaciones = ref([])
const estadisticas = ref({})
const usuarioData = ref({})

// Filtros
const filtroFechaInicio = ref('')
const filtroFechaFin = ref('')
const busquedaGlobal = ref('')  // ← NUEVO: búsqueda tipo DataTables

// Ordenamiento
const campoOrden = ref('fecha')
const ordenAscendente = ref(false)

// Paginación
const paginaActual = ref(1)
const itemsPorPagina = ref(10)

// ============================================
// COMPUTED - Filtrado y ordenamiento
// ============================================

// Función de búsqueda global (como DataTables)
const filtrarPorBusquedaGlobal = (item) => {
  if (!busquedaGlobal.value) return true
  
  const busqueda = busquedaGlobal.value.toLowerCase().trim()
  const camposABuscar = [
    item.empleado_nombre,
    item.cedula,
    item.numero_memo,
    item.departamento_nombre,
    item.observacion,
    formatFecha(item.fecha),
    formatFechaHora(item.fecha_justificacion)
  ]
  
  return camposABuscar.some(campo => campo && campo.toLowerCase().includes(busqueda))
}

const justificacionesFiltradas = computed(() => {
  let resultado = [...justificaciones.value]
  
  // Filtro por fecha
  if (filtroFechaInicio.value) {
    resultado = resultado.filter(j => j.fecha >= filtroFechaInicio.value)
  }
  if (filtroFechaFin.value) {
    resultado = resultado.filter(j => j.fecha <= filtroFechaFin.value)
  }
  
  // Filtro de búsqueda global
  resultado = resultado.filter(filtrarPorBusquedaGlobal)
  
  // Ordenamiento
  resultado.sort((a, b) => {
    let valorA, valorB
    
    switch (campoOrden.value) {
      case 'fecha':
        valorA = a.fecha
        valorB = b.fecha
        break
      case 'empleado_nombre':
        valorA = a.empleado_nombre || ''
        valorB = b.empleado_nombre || ''
        break
      case 'numero_memo':
        valorA = a.numero_memo || ''
        valorB = b.numero_memo || ''
        break
      default:
        valorA = a.fecha
        valorB = b.fecha
    }
    
    if (ordenAscendente.value) {
      return valorA > valorB ? 1 : -1
    } else {
      return valorA < valorB ? 1 : -1
    }
  })
  
  return resultado
})

const justificacionesPaginadas = computed(() => {
  const start = (paginaActual.value - 1) * itemsPorPagina.value
  const end = start + itemsPorPagina.value
  return justificacionesFiltradas.value.slice(start, end)
})

// Estadísticas
const totalJustificaciones = computed(() => justificaciones.value.length)
const totalPaginas = computed(() => Math.ceil(justificacionesFiltradas.value.length / itemsPorPagina.value))

const justificacionesEsteMes = computed(() => {
  const hoy = new Date()
  const año = hoy.getFullYear()
  const mes = hoy.getMonth()
  
  return justificaciones.value.filter(j => {
    const fecha = new Date(j.fecha_justificacion)
    return fecha.getFullYear() === año && fecha.getMonth() === mes
  }).length
})

const empleadosJustificados = computed(() => {
  const ids = new Set(justificaciones.value.map(j => j.empleado_id))
  return Array.from(ids)
})

const promedioDiario = computed(() => {
  if (justificaciones.value.length === 0) return 0
  
  const fechas = new Set(justificaciones.value.map(j => j.fecha_justificacion?.split(' ')[0]))
  const diasTrabajados = fechas.size
  
  if (diasTrabajados === 0) return 0
  return (justificaciones.value.length / diasTrabajados).toFixed(1)
})

const topEmpleados = computed(() => {
  return estadisticas.value.top_empleados_justificados || []
})

const filtrosActivos = computed(() => {
  return busquedaGlobal.value || filtroFechaInicio.value || filtroFechaFin.value
})

// ============================================
// MÉTODOS
// ============================================
const formatFecha = (fecha) => {
  if (!fecha) return ''
  if (fecha.includes('/')) return fecha
  const [year, month, day] = fecha.split('-')
  return `${day}/${month}/${year}`
}

const formatFechaHora = (fechaHora) => {
  if (!fechaHora) return ''
  const [fecha, hora] = fechaHora.split(' ')
  return `${formatFecha(fecha)} ${hora?.substring(0, 5) || ''}`
}

const ordenarPor = (campo) => {
  if (campoOrden.value === campo) {
    ordenAscendente.value = !ordenAscendente.value
  } else {
    campoOrden.value = campo
    ordenAscendente.value = true
  }
}

const verificarToken = () => {
  const token = localStorage.getItem('user_token') || localStorage.getItem('token')
  return !!token
}

// Cargar datos
const cargarMisJustificaciones = async () => {
  cargando.value = true

  if (!verificarToken()) {
    console.error('❌ No hay token de autenticación')
    Swal.fire('Error', 'No hay sesión activa. Por favor, inicie sesión nuevamente.', 'error')
    cargando.value = false
    return
  }
  
  try {
    let url = '/faltas/mis-justificaciones'
    const params = []
    
    if (filtroFechaInicio.value) params.push(`fecha_inicio=${filtroFechaInicio.value}`)
    if (filtroFechaFin.value) params.push(`fecha_fin=${filtroFechaFin.value}`)
    // params.push(`limite=10000`)
    
    if (params.length) url += `?${params.join('&')}`
    
    const response = await apiMain.get(url)
    
    if (response.data.success) {
      justificaciones.value = response.data.data || []
      estadisticas.value = response.data.estadisticas || {}
      usuarioData.value = response.data.usuario || getUserData()
    } else {
      justificaciones.value = []
    }
  } catch (error) {
    console.error('Error cargando mis justificaciones:', error)
    Swal.fire('Error', 'No se pudo cargar el historial de justificaciones realizadas', 'error')
    justificaciones.value = []
  } finally {
    cargando.value = false
  }
}

const aplicarFiltros = () => {
  paginaActual.value = 1
  cargarMisJustificaciones()
}

const limpiarFiltros = () => {
  busquedaGlobal.value = ''
  filtroFechaInicio.value = ''
  filtroFechaFin.value = ''
  paginaActual.value = 1
  cargarMisJustificaciones()
}

// Exportar a Excel
const exportarExcel = async () => {
  if (justificacionesFiltradas.value.length === 0) {
    Swal.fire('Advertencia', 'No hay datos para exportar', 'warning')
    return
  }
  
  exportando.value = true
  try {
    // Usar xlsx para exportar datos filtrados
    const XLSX = await import('xlsx')
    
    // Preparar datos para Excel
    const datosExcel = justificacionesFiltradas.value.map((item, index) => ({
      '#': ((paginaActual.value - 1) * itemsPorPagina.value) + index + 1,
      'Fecha de la Falta': formatFecha(item.fecha),
      'Empleado Justificado': item.empleado_nombre || 'No disponible',
      'Cédula': item.cedula || '---',
      'Departamento': item.departamento_nombre || '---',
      'N° Memorando': item.numero_memo,
      'Fecha Justificación': formatFechaHora(item.fecha_justificacion),
      'Observación': item.observacion || '---'
    }))
    
    // Crear libro y hoja
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.json_to_sheet(datosExcel)
    
    // Ajustar ancho de columnas
    const colWidths = [
      {wch: 6},   // #
      {wch: 15},  // Fecha falta
      {wch: 30},  // Empleado
      {wch: 15},  // Cédula
      {wch: 25},  // Departamento
      {wch: 20},  // Memorando
      {wch: 18},  // Fecha justificación
      {wch: 30}   // Observación
    ]
    ws['!cols'] = colWidths
    
    XLSX.utils.book_append_sheet(wb, ws, 'Mis Justificaciones')
    
    // Agregar hoja de resumen
    const resumenData = [
      ['REPORTE DE MIS JUSTIFICACIONES'],
      [''],
      ['Usuario:', usuarioData.value.nombre_completo || usuarioData.value.nombre],
      ['Cédula:', usuarioData.value.cedula],
      ['Departamento:', usuarioData.value.departamento],
      [''],
      ['Total Justificaciones:', totalJustificaciones.value],
      ['Este Mes:', justificacionesEsteMes.value],
      ['Empleados Justificados:', empleadosJustificados.value.length],
      ['Promedio Diario:', promedioDiario.value],
      [''],
      ['Filtros aplicados:'],
      ['Fecha Desde:', filtroFechaInicio.value ? formatFecha(filtroFechaInicio.value) : 'Todos'],
      ['Fecha Hasta:', filtroFechaFin.value ? formatFecha(filtroFechaFin.value) : 'Todos'],
      ['Búsqueda:', busquedaGlobal.value || 'Sin filtro'],
      [''],
      ['Fecha Exportación:', new Date().toLocaleString('es-EC')]
    ]
    
    const wsResumen = XLSX.utils.aoa_to_sheet(resumenData)
    XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen')
    
    // Descargar
    XLSX.writeFile(wb, `mis_justificaciones_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.xlsx`)
    
    Swal.fire('Éxito', 'Archivo Excel descargado correctamente', 'success')
  } catch (error) {
    console.error('Error exportando Excel:', error)
    Swal.fire('Error', 'No se pudo exportar el archivo. Asegúrate de tener instalada la librería xlsx', 'error')
  } finally {
    exportando.value = false
  }
}

// Exportar a PDF
const exportarPDF = async () => {
  if (justificacionesFiltradas.value.length === 0) {
    Swal.fire('Advertencia', 'No hay datos para exportar', 'warning')
    return
  }
  
  exportando.value = true
  try {
    // Usar jspdf y autoTable
    const { jsPDF } = await import('jspdf')
    const autoTable = (await import('jspdf-autotable')).default
    
    const doc = new jsPDF('landscape')
    
    // Título
    doc.setFontSize(16)
    doc.text('Reporte de Mis Justificaciones', 14, 15)
    
    // Información del usuario
    doc.setFontSize(10)
    doc.text(`Usuario: ${usuarioData.value.nombre_completo || usuarioData.value.nombre}`, 14, 25)
    doc.text(`Cédula: ${usuarioData.value.cedula || '---'}`, 14, 32)
    doc.text(`Departamento: ${usuarioData.value.departamento || '---'}`, 14, 39)
    
    // Filtros aplicados
    let yOffset = 46
    doc.text(`Filtros:`, 14, yOffset)
    yOffset += 5
    doc.text(`Fecha Desde: ${filtroFechaInicio.value ? formatFecha(filtroFechaInicio.value) : 'Todos'}`, 14, yOffset)
    doc.text(`Fecha Hasta: ${filtroFechaFin.value ? formatFecha(filtroFechaFin.value) : 'Todos'}`, 80, yOffset)
    if (busquedaGlobal.value) {
      doc.text(`Búsqueda: "${busquedaGlobal.value}"`, 160, yOffset)
    }
    
    // Estadísticas
    yOffset += 10
    doc.text(`Total Justificaciones: ${totalJustificaciones.value}`, 14, yOffset)
    doc.text(`Este Mes: ${justificacionesEsteMes.value}`, 80, yOffset)
    doc.text(`Promedio Diario: ${promedioDiario.value}`, 160, yOffset)
    
    // Tabla de datos
    const tableData = justificacionesFiltradas.value.map((item, index) => [
      ((paginaActual.value - 1) * itemsPorPagina.value) + index + 1,
      formatFecha(item.fecha),
      item.empleado_nombre || 'No disponible',
      item.cedula || '---',
      item.departamento_nombre || '---',
      item.numero_memo,
      formatFechaHora(item.fecha_justificacion),
      item.observacion || '---'
    ])
    
    autoTable(doc, {
      startY: yOffset + 10,
      head: [['#', 'Fecha Falta', 'Empleado', 'Cédula', 'Departamento', 'Memorando', 'Fecha Justif.', 'Observación']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [59, 130, 246], textColor: 255 },
      styles: { fontSize: 8, cellPadding: 2 },
      columnStyles: {
        0: { cellWidth: 15 },
        1: { cellWidth: 25 },
        2: { cellWidth: 45 },
        3: { cellWidth: 25 },
        4: { cellWidth: 40 },
        5: { cellWidth: 35 },
        6: { cellWidth: 30 },
        7: { cellWidth: 40 }
      }
    })
    
    // Descargar
    doc.save(`mis_justificaciones_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.pdf`)
    
    Swal.fire('Éxito', 'PDF descargado correctamente', 'success')
  } catch (error) {
    console.error('Error exportando PDF:', error)
    Swal.fire('Error', 'No se pudo exportar el PDF. Asegúrate de tener instaladas las librerías jspdf y jspdf-autotable', 'error')
  } finally {
    exportando.value = false
  }
}

// Resetear página cuando cambia la búsqueda
watch([busquedaGlobal, filtroFechaInicio, filtroFechaFin], () => {
  paginaActual.value = 1
})

onMounted(() => {
  cargarMisJustificaciones()
})
</script>

<style scoped>
.loader-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #3B82F6;
  border-bottom-color: transparent;
  border-radius: 50%;
  display: inline-block;
  animation: rotation 1s linear infinite;
}

@keyframes rotation {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

select, input, button {
  transition: all 0.2s ease;
}

button:active {
  transform: scale(0.98);
}

th {
  user-select: none;
}
</style>