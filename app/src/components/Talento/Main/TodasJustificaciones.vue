<!-- src/components/Talento/Main/TodasJustificaciones.vue -->
<template>
  <div class="container mx-auto p-4">
    <!-- Loader -->
    <div v-if="cargando" class="flex justify-center items-center h-64">
      <div class="loader-spinner"></div>
    </div>

    <div v-else>
      <!-- Header -->
      <div class="bg-white rounded-lg shadow-md p-6 mb-6">
        <div class="flex justify-between items-start">
          <div>
            <h1 class="text-2xl font-bold text-gray-800">📋 Todas las Justificaciones</h1>
            <p class="text-gray-600 mt-1">
              <span v-if="esADMIN">👑 Administrador - Visión completa</span>
              <span v-else-if="esSHOD">🎯 Super HOD</span>
              <span v-else-if="esHOD">🏢 HOD - {{ departamentoActual?.descripcion || 'Mi departamento' }}</span>
            </p>
            <p class="text-sm text-gray-500">Total de justificaciones: {{ totalJustificaciones }}</p>
          </div>
          <div class="flex gap-2">
            <button
              @click="exportarExcel"
              :disabled="exportando"
              class="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
            >
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              {{ exportando ? 'Exportando...' : 'Exportar Excel' }}
            </button>
            <button
              @click="exportarPDF"
              :disabled="exportando"
              class="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50"
            >
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              {{ exportando ? 'Exportando...' : 'Exportar PDF' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Estadísticas rápidas -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div class="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow p-4 text-white">
          <div class="text-sm opacity-90">Total Justificaciones</div>
          <div class="text-3xl font-bold">{{ totalJustificaciones }}</div>
        </div>
        <div class="bg-gradient-to-r from-green-500 to-green-600 rounded-lg shadow p-4 text-white">
          <div class="text-sm opacity-90">Este Mes</div>
          <div class="text-3xl font-bold">{{ justificacionesEsteMes }}</div>
        </div>
        <div class="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg shadow p-4 text-white">
          <div class="text-sm opacity-90">Empleados Involucrados</div>
          <div class="text-3xl font-bold">{{ empleadosInvolucrados.length }}</div>
        </div>
        <div class="bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg shadow p-4 text-white">
          <div class="text-sm opacity-90">Departamentos</div>
          <div class="text-3xl font-bold">{{ departamentosInvolucrados.length }}</div>
        </div>
      </div>

      <!-- Filtros MEJORADOS con búsqueda tipo DataTables -->
      <div class="bg-white rounded-lg shadow-md p-4 mb-6">
        <div class="grid grid-cols-1 md:grid-cols-6 gap-4">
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
            <p class="text-xs text-gray-400 mt-1">Busca por empleado, cédula, memorando, admin, etc.</p>
          </div>

          <!-- Filtro por Departamento (solo para ADMIN y SHOD) -->
          <div v-if="mostrarFiltroDepartamento">
            <label class="block text-sm font-medium text-gray-700 mb-1">🏢 Departamento</label>
            <select
              v-model="filtroDepartamentoId"
              class="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option :value="null">Todos los departamentos</option>
              <option v-for="depto in departamentos" :key="depto.depa_id" :value="depto.depa_id">
                {{ depto.descripcion || depto.nombre }}
              </option>
            </select>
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
            <span v-if="filtroDepartamentoId" class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-indigo-100 text-indigo-700">
              🏢 {{ nombreDepartamentoSeleccionado }}
              <button @click="filtroDepartamentoId = null; aplicarFiltros()" class="ml-1 hover:text-indigo-900">✕</button>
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

      <!-- Tabla de justificaciones -->
      <div class="bg-white rounded-lg shadow-md overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" @click="ordenarPor('numero')">
                  #
                  <span v-if="campoOrden === 'numero'" class="ml-1">{{ ordenAscendente ? '↑' : '↓' }}</span>
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" @click="ordenarPor('empleado_nombre')">
                  Empleado
                  <span v-if="campoOrden === 'empleado_nombre'" class="ml-1">{{ ordenAscendente ? '↑' : '↓' }}</span>
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cédula</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" @click="ordenarPor('departamento_nombre')">
                  Departamento
                  <span v-if="campoOrden === 'departamento_nombre'" class="ml-1">{{ ordenAscendente ? '↑' : '↓' }}</span>
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" @click="ordenarPor('fecha')">
                  Fecha Falta
                  <span v-if="campoOrden === 'fecha'" class="ml-1">{{ ordenAscendente ? '↑' : '↓' }}</span>
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" @click="ordenarPor('numero_memo')">
                  N° Memorando
                  <span v-if="campoOrden === 'numero_memo'" class="ml-1">{{ ordenAscendente ? '↑' : '↓' }}</span>
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" @click="ordenarPor('justificado_por')">
                  👤 Justificado por
                  <span v-if="campoOrden === 'justificado_por'" class="ml-1">{{ ordenAscendente ? '↑' : '↓' }}</span>
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" @click="ordenarPor('fecha_justificacion')">
                  Fecha Justif.
                  <span v-if="campoOrden === 'fecha_justificacion'" class="ml-1">{{ ordenAscendente ? '↑' : '↓' }}</span>
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Observación</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="(item, idx) in justificacionesPaginadas" :key="item.just_id" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ ((paginaActual - 1) * itemsPorPagina) + idx + 1 }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-medium text-gray-900">{{ item.empleado_nombre || 'No disponible' }}</div>
                  <div class="text-xs text-gray-500">ID: {{ item.empleado_id }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ item.cedula || '---' }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ item.departamento_nombre || '---' }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ formatFecha(item.fecha) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">{{ item.numero_memo }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-medium text-purple-700">{{ item.justificado_por || item.usuario_justifica || '---' }}</div>
                  <div class="text-xs text-gray-500">ID: {{ item.usuario_justifica_id || '---' }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatFechaHora(item.fecha_justificacion) }}</td>
                <td class="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{{ item.observacion || '---' }}</td>
              </tr>
              <tr v-if="justificacionesPaginadas.length === 0">
                <td colspan="9" class="px-6 py-8 text-center text-gray-500">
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
import { departamentosAPI } from '@/services/apiLocal2'
import Swal from 'sweetalert2'

// ============================================
// OBTENER DATOS DEL USUARIO DIRECTAMENTE
// ============================================
const getUserData = () => {
  try {
    const user = localStorage.getItem('user')
    if (user) {
      return JSON.parse(user)
    }
  } catch (e) {
    console.error('Error parsing user data:', e)
  }
  return {}
}

const usuario = computed(() => getUserData())

// ============================================
// ROLES BASADOS EN codigo_jde
// ============================================
const esADMIN = computed(() => usuario.value?.codigo_jde === 1666)
const esSHOD = computed(() => usuario.value?.codigo_jde === 1000)
const esHOD = computed(() => usuario.value?.codigo_jde === 1001)

const mostrarFiltroDepartamento = computed(() => esADMIN.value || esSHOD.value)

const departamentoActual = computed(() => {
  if (esHOD.value) {
    return {
      depa_id: usuario.value?.depa_id,
      descripcion: usuario.value?.departamento
    }
  }
  return null
})

// ============================================
// ESTADO
// ============================================
const cargando = ref(true)
const exportando = ref(false)
const justificaciones = ref([])
const departamentos = ref([])

// Filtros
const filtroDepartamentoId = ref(null)
const filtroFechaInicio = ref('')
const filtroFechaFin = ref('')
const busquedaGlobal = ref('')

// Ordenamiento
const campoOrden = ref('fecha')
const ordenAscendente = ref(false)

// Paginación
const paginaActual = ref(1)
const itemsPorPagina = ref(10)

// ============================================
// COMPUTED
// ============================================
const nombreDepartamentoSeleccionado = computed(() => {
  if (!filtroDepartamentoId.value) return ''
  const depto = departamentos.value.find(d => d.depa_id === filtroDepartamentoId.value)
  return depto?.descripcion || depto?.nombre || ''
})

const filtrarPorBusquedaGlobal = (item) => {
  if (!busquedaGlobal.value) return true
  
  const busqueda = busquedaGlobal.value.toLowerCase().trim()
  const camposABuscar = [
    item.empleado_nombre,
    item.cedula,
    item.numero_memo,
    item.departamento_nombre,
    item.justificado_por,
    item.usuario_justifica,
    item.observacion,
    formatFecha(item.fecha),
    formatFechaHora(item.fecha_justificacion)
  ]
  
  return camposABuscar.some(campo => campo && campo.toLowerCase().includes(busqueda))
}

const justificacionesFiltradas = computed(() => {
  let resultado = [...justificaciones.value]
  
  // Filtro por departamento
  if (filtroDepartamentoId.value) {
    resultado = resultado.filter(j => j.depa_id === filtroDepartamentoId.value)
  }
  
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
      case 'numero':
        valorA = ((paginaActual.value - 1) * itemsPorPagina.value) + (justificacionesFiltradas.value.indexOf(a) + 1)
        valorB = ((paginaActual.value - 1) * itemsPorPagina.value) + (justificacionesFiltradas.value.indexOf(b) + 1)
        break
      case 'fecha':
        valorA = a.fecha
        valorB = b.fecha
        break
      case 'empleado_nombre':
        valorA = a.empleado_nombre || ''
        valorB = b.empleado_nombre || ''
        break
      case 'departamento_nombre':
        valorA = a.departamento_nombre || ''
        valorB = b.departamento_nombre || ''
        break
      case 'numero_memo':
        valorA = a.numero_memo || ''
        valorB = b.numero_memo || ''
        break
      case 'justificado_por':
        valorA = a.justificado_por || a.usuario_justifica || ''
        valorB = b.justificado_por || b.usuario_justifica || ''
        break
      case 'fecha_justificacion':
        valorA = a.fecha_justificacion || ''
        valorB = b.fecha_justificacion || ''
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

const totalJustificaciones = computed(() => justificaciones.value.length)
const totalPaginas = computed(() => Math.ceil(justificacionesFiltradas.value.length / itemsPorPagina.value))

const justificacionesEsteMes = computed(() => {
  const hoy = new Date()
  const año = hoy.getFullYear()
  const mes = hoy.getMonth()
  
  return justificaciones.value.filter(j => {
    const fecha = new Date(j.fecha)
    return fecha.getFullYear() === año && fecha.getMonth() === mes
  }).length
})

const empleadosInvolucrados = computed(() => {
  const ids = new Set(justificaciones.value.map(j => j.empleado_id))
  return Array.from(ids)
})

const departamentosInvolucrados = computed(() => {
  const ids = new Set(justificaciones.value.map(j => j.depa_id).filter(id => id))
  return Array.from(ids)
})

const filtrosActivos = computed(() => {
  return busquedaGlobal.value || filtroDepartamentoId.value || filtroFechaInicio.value || filtroFechaFin.value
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

// Cargar departamentos
const cargarDepartamentos = async () => {
  try {
    if (esADMIN.value) {
      const response = await departamentosAPI.getDepartamentos()
      departamentos.value = response.data || []
    } else if (esSHOD.value) {
      const response = await departamentosAPI.getDepartamentosHijos(usuario.value?.depa_id)
      departamentos.value = response.data || []
    } else if (esHOD.value) {
      if (usuario.value?.depa_id) {
        departamentos.value = [{
          depa_id: usuario.value.depa_id,
          descripcion: usuario.value.departamento
        }]
        filtroDepartamentoId.value = usuario.value.depa_id
      }
    }
  } catch (error) {
    console.error('Error cargando departamentos:', error)
  }
}

// Cargar todas las justificaciones
const cargarTodasJustificaciones = async () => {
  cargando.value = true
  try {
    let url = '/faltas/todas-justificaciones'
    const params = []
    
    if (filtroFechaInicio.value) params.push(`fecha_inicio=${filtroFechaInicio.value}`)
    if (filtroFechaFin.value) params.push(`fecha_fin=${filtroFechaFin.value}`)
    
    if (params.length) url += `?${params.join('&')}`
    
    const response = await apiMain.get(url)
    
    if (response.data.success) {
      justificaciones.value = response.data.data || []
    }
  } catch (error) {
    console.error('Error cargando justificaciones:', error)
    Swal.fire('Error', 'No se pudo cargar el listado de justificaciones', 'error')
    justificaciones.value = []
  } finally {
    cargando.value = false
  }
}

const aplicarFiltros = () => {
  paginaActual.value = 1
  cargarTodasJustificaciones()
}

const limpiarFiltros = () => {
  busquedaGlobal.value = ''
  filtroDepartamentoId.value = null
  filtroFechaInicio.value = ''
  filtroFechaFin.value = ''
  paginaActual.value = 1
  cargarTodasJustificaciones()
}

// Exportar a Excel
const exportarExcel = async () => {
  if (justificacionesFiltradas.value.length === 0) {
    Swal.fire('Advertencia', 'No hay datos para exportar', 'warning')
    return
  }
  
  exportando.value = true
  try {
    const XLSX = await import('xlsx')
    
    const datosExcel = justificacionesFiltradas.value.map((item, idx) => ({
      '#': ((paginaActual.value - 1) * itemsPorPagina.value) + idx + 1,
      'Empleado': item.empleado_nombre || 'No disponible',
      'Cédula': item.cedula || '---',
      'Departamento': item.departamento_nombre || '---',
      'Fecha de la Falta': formatFecha(item.fecha),
      'N° Memorando': item.numero_memo,
      'Justificado por': item.justificado_por || item.usuario_justifica || '---',
      'Fecha Justificación': formatFechaHora(item.fecha_justificacion),
      'Observación': item.observacion || '---'
    }))
    
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.json_to_sheet(datosExcel)
    
    const colWidths = [
      {wch: 6}, {wch: 35}, {wch: 15}, {wch: 25},
      {wch: 15}, {wch: 20}, {wch: 30}, {wch: 18}, {wch: 30}
    ]
    ws['!cols'] = colWidths
    
    XLSX.utils.book_append_sheet(wb, ws, 'Todas las Justificaciones')
    
    const resumenData = [
      ['REPORTE DE TODAS LAS JUSTIFICACIONES'],
      [''],
      ['Total Justificaciones:', totalJustificaciones.value],
      ['Este Mes:', justificacionesEsteMes.value],
      ['Empleados Involucrados:', empleadosInvolucrados.value.length],
      ['Departamentos:', departamentosInvolucrados.value.length],
      [''],
      ['Filtros aplicados:'],
      ['Departamento:', nombreDepartamentoSeleccionado.value || 'Todos'],
      ['Fecha Desde:', filtroFechaInicio.value ? formatFecha(filtroFechaInicio.value) : 'Todos'],
      ['Fecha Hasta:', filtroFechaFin.value ? formatFecha(filtroFechaFin.value) : 'Todos'],
      ['Búsqueda:', busquedaGlobal.value || 'Sin filtro'],
      [''],
      ['Fecha Exportación:', new Date().toLocaleString('es-EC')]
    ]
    
    const wsResumen = XLSX.utils.aoa_to_sheet(resumenData)
    XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen')
    
    XLSX.writeFile(wb, `todas_justificaciones_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.xlsx`)
    
    Swal.fire('Éxito', 'Archivo Excel descargado correctamente', 'success')
  } catch (error) {
    console.error('Error exportando Excel:', error)
    Swal.fire('Error', 'No se pudo exportar el archivo', 'error')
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
    const { jsPDF } = await import('jspdf')
    const autoTable = (await import('jspdf-autotable')).default
    
    const doc = new jsPDF('landscape')
    
    doc.setFontSize(16)
    doc.text('Reporte de Todas las Justificaciones', 14, 15)
    
    doc.setFontSize(10)
    let yOffset = 25
    doc.text(`Total Justificaciones: ${totalJustificaciones.value}`, 14, yOffset)
    doc.text(`Este Mes: ${justificacionesEsteMes.value}`, 80, yOffset)
    doc.text(`Empleados: ${empleadosInvolucrados.value.length}`, 160, yOffset)
    
    yOffset += 10
    doc.text(`Departamento: ${nombreDepartamentoSeleccionado.value || 'Todos'}`, 14, yOffset)
    doc.text(`Período: ${filtroFechaInicio.value ? formatFecha(filtroFechaInicio.value) : 'Todos'} - ${filtroFechaFin.value ? formatFecha(filtroFechaFin.value) : 'Todos'}`, 80, yOffset)
    
    const tableData = justificacionesFiltradas.value.map((item, idx) => [
      ((paginaActual.value - 1) * itemsPorPagina.value) + idx + 1,
      item.empleado_nombre || 'No disponible',
      item.cedula || '---',
      item.departamento_nombre || '---',
      formatFecha(item.fecha),
      item.numero_memo,
      item.justificado_por || item.usuario_justifica || '---',
      formatFechaHora(item.fecha_justificacion)
    ])
    
    autoTable(doc, {
      startY: yOffset + 10,
      head: [['#', 'Empleado', 'Cédula', 'Departamento', 'Fecha Falta', 'Memorando', 'Justificado por', 'Fecha Justif.']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [59, 130, 246], textColor: 255 },
      styles: { fontSize: 8, cellPadding: 2 },
      columnStyles: {
        0: { cellWidth: 15 },
        1: { cellWidth: 50 },
        2: { cellWidth: 25 },
        3: { cellWidth: 40 },
        4: { cellWidth: 25 },
        5: { cellWidth: 35 },
        6: { cellWidth: 40 },
        7: { cellWidth: 30 }
      }
    })
    
    doc.save(`todas_justificaciones_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.pdf`)
    
    Swal.fire('Éxito', 'PDF descargado correctamente', 'success')
  } catch (error) {
    console.error('Error exportando PDF:', error)
    Swal.fire('Error', 'No se pudo exportar el PDF', 'error')
  } finally {
    exportando.value = false
  }
}

// Resetear página cuando cambian los filtros
watch([busquedaGlobal, filtroDepartamentoId, filtroFechaInicio, filtroFechaFin], () => {
  paginaActual.value = 1
})

onMounted(async () => {
  await cargarDepartamentos()
  await cargarTodasJustificaciones()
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
  cursor: pointer;
}
</style>