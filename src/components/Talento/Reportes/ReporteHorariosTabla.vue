<!-- src/components/Talento/ReporteHorariosTabla.vue -->
<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import apiV1 from '../../../services/apiLocal'    // ← Para endpoints /api/v1
import apiV2 from '../../../services/apiLocal2'  // ← Para endpoints /api/v2
import Swal from 'sweetalert2'
import { RolePermissions } from '@/utils/rolePermissions'

// ============================================
// PROPS - Recibir el modo de visualización
// ============================================
const props = defineProps({
  modo: {
    type: String,
    default: 'admin', // 'admin' = todos los datos, 'hod' = solo su departamento
    validator: (value) => ['admin', 'hod'].includes(value)
  }
})

// ============================================
// ESTADOS REACTIVOS
// ============================================
const anioSeleccionado = ref(new Date().getFullYear())
const mesSeleccionado = ref(new Date().getMonth() + 1)
const departamentoSeleccionado = ref('')
const departamentos = ref([])
const datosReporte = ref([])
const cargandoGlobal = ref(false)
const generandoReporte = ref(false)
const exportandoExcel = ref(false)
const cargandoDepartamentos = ref(false)
const paginaActual = ref(1)
const itemsPorPagina = ref(10)
const terminoBusqueda = ref('')

// ============================================
// DATOS DEL USUARIO (del localStorage)
// ============================================
const userInfo = computed(() => {
  try {
    const userStr = localStorage.getItem('user')
    if (!userStr) return null
    const user = JSON.parse(userStr)
    console.log('👤 Usuario logueado:', {
      depa_id: user.depa_id,
      nombre: user.nombre,
      roles: user.roles,
      rol_sistema: user.rol_sistema
    })
    return {
      empl_id: user.empl_id,
      depa_id: user.depa_id,
      nombre: user.nombre,
      apellido: user.apellido,
      roles: user.roles || [],
      rol_sistema: user.rol_sistema,
      partida: user.partida,
      codigo_jde: user.codigo_jde
    }
  } catch (error) {
    console.error('Error parsing user:', error)
    return null
  }
})

// ============================================
// PERMISOS BASADOS EN EL MODO Y ROLES
// ============================================
const permisosVista = computed(() => {
  // Determinar si es HOD basado en roles (1001) O en props.modo
  const esHodPorRol = userInfo.value?.roles?.includes(1001) || false
  const esModoHod = props.modo === 'hod'
  
  // Si tiene rol 1001 O props.modo='hod', entonces es HOD
  const isHod = esModoHod || esHodPorRol
  
  console.log('🔍 Evaluando permisos:', {
    esModoHod,
    esHodPorRol,
    isHod,
    departamentoFijo: isHod ? userInfo.value?.depa_id : null
  })
  
  return {
    puedeVerTodosDepartamentos: !isHod,
    departamentoFijo: isHod ? userInfo.value?.depa_id : null,
    puedeCambiarDepartamento: !isHod,
    descripcion: isHod ? 'Mi Departamento' : 'Todos los Departamentos',
    isHod: isHod
  }
})

// ============================================
// COMPUTED PROPERTIES
// ============================================
const meses = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
]

const añosDisponibles = computed(() => {
  const añoActual = new Date().getFullYear()
  return Array.from({ length: 5 }, (_, i) => añoActual - i)
})

const nombreMesActual = computed(() => {
  return meses[mesSeleccionado.value - 1]
})

const filtrosValidos = computed(() => {
  return anioSeleccionado.value && mesSeleccionado.value
})

// ============================================
// CARGAR DEPARTAMENTOS
// ============================================
const cargarDepartamentos = async () => {
  const esHodPorRol = userInfo.value?.roles?.includes(1001) || false
  const esModoHod = props.modo === 'hod'
  const isHod = esModoHod || esHodPorRol
  
  console.log('📋 Cargando departamentos - es HOD?', isHod)
  
  if (isHod) {
    departamentoSeleccionado.value = {
      id: userInfo.value?.depa_id,
      nombre: 'Mi Departamento',
      descripcion: 'Mi Departamento'
    }
    console.log('📋 Modo HOD - departamento fijo:', userInfo.value?.depa_id)
    return
  }

  cargandoDepartamentos.value = true
  try {
    const response = await apiV2.get('/departamentos/')
    departamentos.value = response.data
    console.log('✅ Departamentos cargados para admin:', departamentos.value)
  } catch (error) {
    console.error('❌ Error cargando departamentos:', error)
    mostrarAlerta('Error', 'No se pudieron cargar los departamentos', 'error')
  } finally {
    cargandoDepartamentos.value = false
  }
}

// ============================================
// GENERAR REPORTE
// ============================================
const generarReporte = async () => {
  if (!filtrosValidos.value) {
    mostrarAlerta('Faltan datos', 'Por favor, selecciona año y mes', 'warning')
    return
  }

  generandoReporte.value = true
  cargandoGlobal.value = true
  datosReporte.value = []
  paginaActual.value = 1

  try {
    const params = {
      anio: anioSeleccionado.value,
      mes: mesSeleccionado.value
    }

    // DETERMINAR SI ES HOD
    const esHodPorRol = userInfo.value?.roles?.includes(1001) || false
    const esModoHod = props.modo === 'hod'
    const isHod = esModoHod || esHodPorRol

    console.log('🎯 Evaluando modo para reporte:', {
      propsModo: props.modo,
      esModoHod,
      esHodPorRol,
      isHod,
      depa_id: userInfo.value?.depa_id
    })

    if (isHod) {
      if (userInfo.value?.depa_id) {
        params.departamento_id = userInfo.value.depa_id
        console.log('🔍 Modo HOD - Filtrando por departamento:', userInfo.value.depa_id)
      } else {
        mostrarAlerta('Error', 'No tiene un departamento asignado', 'error')
        return
      }
    } else {
      if (departamentoSeleccionado.value && departamentoSeleccionado.value.id) {
        params.departamento_id = departamentoSeleccionado.value.id
      }
    }

    console.log('📤 Enviando petición a V1 con params:', params)

    // Usar apiV1 para el endpoint de horarios (está en v1)
    const response = await apiV1.get('/endpoints/horario-planificado-json', { params })
    
    console.log('✅ Datos recibidos:', response.data.length, 'registros')
    datosReporte.value = response.data

    mostrarAlerta('¡Éxito!', `Reporte de ${nombreMesActual.value} generado correctamente`, 'success')
    
  } catch (error) {
    console.error('❌ Error generando reporte:', error)
    const mensajeError = error.response?.data?.detail || error.message
    mostrarAlerta('Error', `No se pudo generar el reporte: ${mensajeError}`, 'error')
  } finally {
    generandoReporte.value = false
    cargandoGlobal.value = false
  }
}

// ============================================
// EXPORTAR EXCEL
// ============================================
const exportarExcel = async () => {
  if (datosReporte.value.length === 0) {
    mostrarAlerta('Sin datos', 'No hay datos para exportar', 'warning')
    return
  }

  exportandoExcel.value = true
  cargandoGlobal.value = true

  try {
    const params = {
      anio: anioSeleccionado.value,
      mes: mesSeleccionado.value
    }

    // DETERMINAR SI ES HOD
    const esHodPorRol = userInfo.value?.roles?.includes(1001) || false
    const esModoHod = props.modo === 'hod'
    const isHod = esModoHod || esHodPorRol

    if (isHod) {
      if (userInfo.value?.depa_id) {
        params.departamento_id = userInfo.value.depa_id
      }
    } else {
      if (departamentoSeleccionado.value && departamentoSeleccionado.value.id) {
        params.departamento_id = departamentoSeleccionado.value.id
      }
    }

    if (terminoBusqueda.value) {
      params.busqueda = terminoBusqueda.value
    }

    console.log('📤 Exportando Excel con filtros a V1:', params)

    // Usar apiV1 para el endpoint de Excel (está en v1)
    const response = await apiV1.get('/endpoints/horario-planificado', { 
      params,
      responseType: 'blob'
    })

    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    
    let nombreArchivo = `reporte_horarios_${anioSeleccionado.value}_${mesSeleccionado.value.toString().padStart(2, '0')}`
    
    if (departamentoSeleccionado.value) {
      nombreArchivo += `_${departamentoSeleccionado.value.descripcion.replace(/\s+/g, '_')}`
    }
    
    if (terminoBusqueda.value) {
      nombreArchivo += `_busqueda_${terminoBusqueda.value.replace(/\s+/g, '_')}`
    }
    
    nombreArchivo += '.xlsx'
    
    link.setAttribute('download', nombreArchivo)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)

    mostrarAlerta('¡Éxito!', 'Archivo Excel exportado correctamente', 'success')
    
  } catch (error) {
    const mensajeError = error.response?.data?.detail || error.message
    mostrarAlerta('Error', `No se pudo exportar el Excel: ${mensajeError}`, 'error')
  } finally {
    exportandoExcel.value = false
    cargandoGlobal.value = false
  }
}

// ============================================
// FUNCIONES AUXILIARES
// ============================================
const diasDelMes = computed(() => {
  const diasEnMes = new Date(anioSeleccionado.value, mesSeleccionado.value, 0).getDate()
  return Array.from({ length: diasEnMes }, (_, i) => i + 1)
})

const datosFiltrados = computed(() => {
  if (!terminoBusqueda.value) return datosReporte.value
  
  const termino = terminoBusqueda.value.toLowerCase()
  return datosReporte.value.filter(empleado => 
    empleado.Empleado?.toLowerCase().includes(termino) ||
    empleado.Documento?.toLowerCase().includes(termino) ||
    empleado.Departamento?.toLowerCase().includes(termino) ||
    empleado.Cargo?.toLowerCase().includes(termino)
  )
})

const totalPaginas = computed(() => {
  return Math.max(1, Math.ceil(datosFiltrados.value.length / itemsPorPagina.value))
})

const inicioPagina = computed(() => {
  return (paginaActual.value - 1) * itemsPorPagina.value + 1
})

const finPagina = computed(() => {
  const fin = paginaActual.value * itemsPorPagina.value
  return Math.min(fin, datosFiltrados.value.length)
})

const datosPaginados = computed(() => {
  const inicio = (paginaActual.value - 1) * itemsPorPagina.value
  const fin = inicio + itemsPorPagina.value
  return datosFiltrados.value.slice(inicio, fin)
})

const paginasVisibles = computed(() => {
  const total = totalPaginas.value
  const actual = paginaActual.value
  const rango = 2
  
  let inicio = Math.max(1, actual - rango)
  let fin = Math.min(total, actual + rango)
  
  if (actual <= rango) {
    fin = Math.min(total, rango * 2 + 1)
  }
  if (actual >= total - rango) {
    inicio = Math.max(1, total - rango * 2)
  }
  
  return Array.from({ length: fin - inicio + 1 }, (_, i) => inicio + i)
})

const getClaseDia = (dia) => {
  const fecha = new Date(anioSeleccionado.value, mesSeleccionado.value - 1, dia)
  const hoy = new Date()
  
  if (fecha.toDateString() === hoy.toDateString()) {
    return 'bg-blue-100 text-blue-800'
  } else if (fecha.getDay() === 0 || fecha.getDay() === 6) {
    return 'bg-gray-100 text-gray-600'
  }
  return 'bg-white text-gray-700'
}

const getClaseCelda = (valor) => {
  if (!valor || valor === '-') return 'bg-gray-50 text-gray-400'
  if (valor.startsWith('TRAB')) return 'bg-green-100 text-green-800 border-green-200'
  if (valor.startsWith('FALTA')) return 'bg-red-100 text-red-800 border-red-200'
  if (valor.startsWith('PERM')) return 'bg-yellow-100 text-yellow-800 border-yellow-200'
  if (valor.startsWith('P&L')) return 'bg-orange-100 text-orange-800 border-orange-200'
  if (valor.startsWith('VAC')) return 'bg-blue-100 text-blue-800 border-blue-200'
  if (valor.startsWith('ERROR')) return 'bg-gray-200 text-gray-600 border-gray-300'
  return 'bg-gray-50 text-gray-600'
}

const getDisplayDia = (valor) => {
  if (!valor || valor === '-') return '-'
  if (valor.startsWith('TRAB')) {
    const partes = valor.split(':')
    return partes.length > 1 ? partes[1] : 'TRAB'
  }
  return valor.split(':')[0]
}

const mostrarAlerta = (titulo, mensaje, tipo = 'success') => {
  Swal.fire({
    title: titulo,
    text: mensaje,
    icon: tipo,
    confirmButtonText: 'Aceptar',
    confirmButtonColor: '#3B82F6',
    timer: tipo === 'success' ? 3000 : undefined,
    timerProgressBar: tipo === 'success',
  })
}

// ============================================
// WATCHERS
// ============================================
watch([anioSeleccionado, mesSeleccionado], () => {
  if (datosReporte.value.length > 0) {
    datosReporte.value = []
  }
})

watch(itemsPorPagina, () => {
  paginaActual.value = 1
})

watch(terminoBusqueda, () => {
  paginaActual.value = 1
})

watch(datosFiltrados, () => {
  if (paginaActual.value > totalPaginas.value) {
    paginaActual.value = Math.max(1, totalPaginas.value)
  }
})

// ============================================
// INICIALIZACIÓN
// ============================================
onMounted(() => {
  cargarDepartamentos()
})

</script>

<template>
  <!-- ============================================
       TEMPLATE - Con pequeñas modificaciones visuales
       ============================================ -->
  <div class="container mx-auto p-4">
    <!-- Loader global -->
    <div v-if="cargandoGlobal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded-lg shadow-xl flex flex-col items-center">
        <div class="loader-spinner mb-4"></div>
        <p class="text-gray-700 font-semibold">Generando reporte...</p>
      </div>
    </div>

    <!-- Header con filtros y controles -->
    <div class="bg-white rounded-lg shadow-md p-4 mb-4">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <!-- Selector de Año -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Año</label>
          <div class="relative">
            <select 
              v-model="anioSeleccionado"
              class="h-10 w-full py-2 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white"
            >
              <option v-for="anio in añosDisponibles" :key="anio" :value="anio">
                {{ anio }}
              </option>
            </select>
            <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <span class="text-gray-400">📅</span>
            </div>
          </div>
        </div>

        <!-- Selector de Mes -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Mes</label>
          <div class="relative">
            <select 
              v-model="mesSeleccionado"
              class="h-10 w-full py-2 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white"
            >
              <option v-for="(mes, index) in meses" :key="index" :value="index + 1">
                {{ mes }}
              </option>
            </select>
            <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <span class="text-gray-400">📅</span>
            </div>
          </div>
        </div>

        <!-- Filtro por Departamento - Solo visible si NO es HOD -->
        <div v-if="!permisosVista.isHod">
          <label class="block text-sm font-medium text-gray-700 mb-1">Departamento</label>
          <div class="relative">
            <select 
              v-model="departamentoSeleccionado"
              :disabled="cargandoDepartamentos"
              class="h-10 w-full py-2 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 transition-all duration-200 appearance-none bg-white"
            >
              <option value="">Todos los departamentos</option>
              <option v-for="depto in departamentos" :key="depto.id" :value="depto">{{ depto.nombre }}</option>
            </select>
            <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <span class="text-gray-400">🏢</span>
            </div>
          </div>
        </div>
        <!-- Mensaje informativo para HOD -->
        <div v-else class="flex items-center">
          <div class="bg-blue-50 p-2 rounded-lg border border-blue-200 w-full">
            <span class="text-blue-700 text-sm font-medium">
              📋 : {{ userInfo?.departamento || 'Mi Departamento' }}
            </span>
          </div>
        </div>

        <!-- Botones de acción -->
        <div class="flex items-end space-x-2">
          <button
            @click="generarReporte"
            :disabled="!filtrosValidos || generandoReporte"
            class="h-10 flex-1 bg-blue-500 hover:bg-blue-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
          >
            <span v-if="generandoReporte" class="flex items-center">
              <div class="loader-spinner-small mr-2"></div>
              Generando...
            </span>
            <span v-else class="flex items-center">
              🔄 Generar Reporte
            </span>
          </button>

          <button
            @click="exportarExcel"
            :disabled="datosReporte.length === 0 || exportandoExcel"
            class="h-10 flex-1 bg-green-500 hover:bg-green-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
          >
            <span v-if="exportandoExcel" class="flex items-center">
              <div class="loader-spinner-small mr-2"></div>
              Exportando...
            </span>
            <span v-else class="flex items-center">
              📊 Exportar Excel
            </span>
          </button>
        </div>
      </div>

      <!-- Información del reporte -->
      <div v-if="datosReporte.length > 0" class="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
        <div class="flex flex-wrap items-center justify-between">
          <div class="flex items-center space-x-4">
            <span class="text-blue-800 font-semibold">
              📋 Reporte de Horarios - {{ nombreMesActual }} {{ anioSeleccionado }}
            </span>
            <span class="text-blue-600 text-sm">
              Total de empleados: {{ datosReporte.length }}
            </span>
          </div>
          <div class="text-blue-600 text-sm">
            <!-- CORREGIDO: usar permisosVista.departamentoFijo -->
            Departamento: {{ permisosVista.departamentoFijo ? 
              (userInfo?.departamento || 'Mi Departamento') : 
              (departamentoSeleccionado?.descripcion || 'Todos') }}
          </div>
        </div>
      </div>
    </div>

    <!-- Tabla de resultados -->
    <div v-if="datosReporte.length > 0" class="bg-white rounded-lg shadow-md overflow-hidden">
      <!-- Controles de tabla -->
      <div class="p-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center space-x-2">
          <span class="text-sm text-gray-600">Mostrar</span>
          <select 
            v-model="itemsPorPagina"
            class="h-8 px-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="10">10</option>
            <option value="25">25</option>
            <option value="50">50</option>
            <option value="100">100</option>
          </select>
          <span class="text-sm text-gray-600">registros</span>
        </div>
        
        <div class="flex items-center space-x-2">
          <span class="text-sm text-gray-600">Buscar:</span>
          <input
            v-model="terminoBusqueda"
            type="text"
            placeholder="Buscar empleado..."
            class="h-8 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      <!-- Tabla -->
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <!-- Columnas fijas -->
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sticky left-0 bg-gray-50 z-10">
                Empleado
              </th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Departamento
              </th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Cargo
              </th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Grupo Contratación
              </th>
              
              <!-- Totales -->
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-blue-50">
                Horas Planif.
              </th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-green-50">
                Horas Trab.
              </th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-yellow-50">
                Atrasos
              </th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-red-50">
                Faltas
              </th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-purple-50">
                Permisos
              </th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-indigo-50">
                P&L
              </th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-cyan-50">
                Vacaciones
              </th>

              <!-- Días del mes -->
              <th 
                v-for="dia in diasDelMes" 
                :key="dia"
                class="px-2 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-l border-gray-200"
                :class="getClaseDia(dia)"
              >
                {{ dia }}
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr 
              v-for="empleado in datosPaginados" 
              :key="empleado.Documento"
              class="hover:bg-gray-50 transition-colors duration-150"
            >
              <!-- Datos del empleado -->
              <td class="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900 sticky left-0 bg-white z-10 border-r border-gray-200">
                <div class="flex flex-col">
                  <span class="font-semibold">{{ empleado.Empleado }}</span>
                  <span class="text-xs text-gray-500">{{ empleado.Documento }}</span>
                </div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                {{ empleado.Departamento }}
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                {{ empleado.Cargo }}
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                {{ empleado.Grupo_Contratacion }}
              </td>
              
              <!-- Totales -->
              <td class="px-4 py-3 whitespace-nowrap text-sm text-center font-medium bg-blue-50">
                {{ empleado.Total_Horas_Planificadas }}
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-sm text-center font-medium bg-green-50">
                {{ empleado.Total_Horas_Trabajadas }}
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-sm text-center font-medium bg-yellow-50">
                {{ empleado.Total_Atrasos }}
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-sm text-center font-medium bg-red-50">
                {{ empleado.Total_Faltas }}
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-sm text-center font-medium bg-purple-50">
                {{ empleado.Total_Permisos }}
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-sm text-center font-medium bg-indigo-50">
                {{ empleado.Total_Permisos_Licencias }}
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-sm text-center font-medium bg-cyan-50">
                {{ empleado.Total_Vacaciones }}
              </td>

              <!-- Días -->
              <td 
                v-for="dia in diasDelMes" 
                :key="dia"
                class="px-1 py-2 text-center text-xs border-l border-gray-200"
                :class="getClaseCelda(empleado[`Dia_${dia.toString().padStart(2, '0')}`])"
              >
                {{ getDisplayDia(empleado[`Dia_${dia.toString().padStart(2, '0')}`]) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Paginación -->
      <div class="px-4 py-3 bg-gray-50 border-t border-gray-200 flex flex-wrap items-center justify-between">
        <div class="text-sm text-gray-700">
          Mostrando {{ inicioPagina }} a {{ finPagina }} de {{ datosFiltrados.length }} registros
        </div>
        <div class="flex space-x-1">
          <button
            @click="paginaActual = 1"
            :disabled="paginaActual === 1"
            class="px-3 py-1 text-sm border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed"
          >
            «
          </button>
          <button
            @click="paginaActual--"
            :disabled="paginaActual === 1"
            class="px-3 py-1 text-sm border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ‹
          </button>
          
          <span 
            v-for="pagina in paginasVisibles" 
            :key="pagina"
            @click="paginaActual = pagina"
            class="px-3 py-1 text-sm border border-gray-300 rounded cursor-pointer"
            :class="pagina === paginaActual ? 'bg-blue-500 text-white border-blue-500' : 'hover:bg-gray-100'"
          >
            {{ pagina }}
          </span>
          
          <button
            @click="paginaActual++"
            :disabled="paginaActual === totalPaginas"
            class="px-3 py-1 text-sm border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ›
          </button>
          <button
            @click="paginaActual = totalPaginas"
            :disabled="paginaActual === totalPaginas"
            class="px-3 py-1 text-sm border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed"
          >
            »
          </button>
        </div>
      </div>
    </div>

    <!-- Estado vacío -->
    <div v-else-if="!cargandoGlobal" class="bg-white rounded-lg shadow-md p-12 text-center">
      <div class="text-gray-400 mb-4">
        <div class="text-6xl">📊</div>
      </div>
      <h3 class="text-xl font-semibold text-gray-600 mb-2">Reporte de Horarios</h3>
      <p class="text-gray-500 mb-6">Selecciona un mes y año para generar el reporte consolidado de horarios</p>
      <div class="flex justify-center space-x-8">
        <div class="text-center">
          <div class="text-2xl mb-2">📅</div>
          <p class="text-sm text-gray-600">Selecciona Mes y Año</p>
        </div>
        <div class="text-center">
          <div class="text-2xl mb-2">🏢</div>
          <p class="text-sm text-gray-600">Filtra por Departamento</p>
        </div>
        <div class="text-center">
          <div class="text-2xl mb-2">📊</div>
          <p class="text-sm text-gray-600">Genera Reporte</p>
        </div>
      </div>
    </div>

    <!-- Leyenda -->
    <div v-if="datosReporte.length > 0" class="mt-4 bg-white rounded-lg shadow-md p-4">
      <h3 class="text-sm font-semibold text-gray-700 mb-3">🎨 Leyenda de Códigos</h3>
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2 text-xs">
        <div class="flex items-center">
          <div class="w-3 h-3 rounded mr-2 bg-green-100 border border-green-300"></div>
          <span class="text-gray-600">TRAB: Horas trabajadas</span>
        </div>
        <div class="flex items-center">
          <div class="w-3 h-3 rounded mr-2 bg-red-100 border border-red-300"></div>
          <span class="text-gray-600">FALTA: Día sin asistencia</span>
        </div>
        <div class="flex items-center">
          <div class="w-3 h-3 rounded mr-2 bg-yellow-100 border border-yellow-300"></div>
          <span class="text-gray-600">PERM: Permisos personales</span>
        </div>
        <div class="flex items-center">
          <div class="w-3 h-3 rounded mr-2 bg-orange-100 border border-orange-300"></div>
          <span class="text-gray-600">P&L: Permisos y licencias</span>
        </div>
        <div class="flex items-center">
          <div class="w-3 h-3 rounded mr-2 bg-blue-100 border border-blue-300"></div>
          <span class="text-gray-600">VAC: Vacaciones</span>
        </div>
        <div class="flex items-center">
          <div class="w-3 h-3 rounded mr-2 bg-gray-100 border border-gray-300"></div>
          <span class="text-gray-600">-: Sin actividad</span>
        </div>
      </div>
    </div>
    
  </div>

</template>

<style scoped>
.loader-spinner {
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3498db;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 2s linear infinite;
}

.loader-spinner-small {
  border: 2px solid #f3f3f3;
  border-top: 2px solid #3498db;
  border-radius: 50%;
  width: 16px;
  height: 16px;
  animation: spin 2s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>