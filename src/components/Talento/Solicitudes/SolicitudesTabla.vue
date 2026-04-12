<!-- src/components/Talento/CalendarioConsolidado.vue -->
<template>
  <div class="container mx-auto p-4">
    <!-- Loader global -->
    <div v-if="cargandoGlobal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded-lg shadow-xl flex flex-col items-center">
        <div class="loader-spinner mb-4"></div>
        <p class="text-gray-700 font-semibold">Cargando calendario...</p>
      </div>
    </div>

    <!-- Header con filtros -->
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

        <!-- Selector de Empleado -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Empleado</label>
          <div class="relative">
            <select 
              v-model="empleadoSeleccionado"
              :disabled="cargandoEmpleados"
              class="h-10 w-full py-2 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 transition-all duration-200 appearance-none bg-white"
            >
              <option value="">Seleccionar empleado...</option>
              <option v-for="emp in empleados" :key="emp.empl_id" :value="emp">
                {{ emp.nombre_completo }} - {{ emp.cedula }}
              </option>
            </select>
            <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <span class="text-gray-400">👤</span>
            </div>
          </div>
        </div>

        <!-- Botones de acción -->
        <div class="flex items-end space-x-2">
          <button
            @click="cargarCalendario"
            :disabled="!filtrosValidos || cargandoCalendario"
            class="h-10 flex-1 bg-blue-500 hover:bg-blue-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
          >
            <span v-if="cargandoCalendario" class="flex items-center">
              <div class="loader-spinner-small mr-2"></div>
              Cargando...
            </span>
            <span v-else class="flex items-center">
              🔄 Cargar Calendario
            </span>
          </button>
        </div>
      </div>

      <!-- Información del reporte -->
      <div v-if="empleadoConsolidado" class="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
        <div class="flex flex-wrap items-center justify-between">
          <div class="flex items-center space-x-4">
            <span class="text-blue-800 font-semibold">
              📅 Calendario Consolidado - {{ nombreMesActual }} {{ anioSeleccionado }}
            </span>
            <span class="text-blue-600 text-sm">
              Empleado: {{ empleadoConsolidado.Empleado }}
            </span>
          </div>
          <div class="text-blue-600 text-sm">
            Cédula: {{ empleadoConsolidado.Documento }}
          </div>
        </div>
      </div>
    </div>

    <!-- Estadísticas rápidas -->
    <div v-if="empleadoConsolidado" class="bg-white rounded-lg shadow-md p-4 mb-4">
      <h3 class="text-lg font-semibold text-gray-800 mb-3">📊 Estadísticas del Mes</h3>
      <div class="grid grid-cols-2 md:grid-cols-6 gap-4">
        <div class="text-center p-3 bg-green-50 rounded-lg border border-green-200">
          <div class="text-2xl font-bold text-green-600">{{ totalDiasTrabajados }}</div>
          <div class="text-sm text-green-700">Días Trabajados</div>
        </div>
        <div class="text-center p-3 bg-red-50 rounded-lg border border-red-200">
          <div class="text-2xl font-bold text-red-600">{{ empleadoConsolidado.Total_Faltas || 0 }}</div>
          <div class="text-sm text-red-700">Faltas</div>
        </div>
        <div class="text-center p-3 bg-yellow-50 rounded-lg border border-yellow-200">
          <div class="text-2xl font-bold text-yellow-600">{{ empleadoConsolidado.Total_Permisos || 0 }}</div>
          <div class="text-sm text-yellow-700">Permisos</div>
        </div>
        <div class="text-center p-3 bg-orange-50 rounded-lg border border-orange-200">
          <div class="text-2xl font-bold text-orange-600">{{ empleadoConsolidado.Total_Permisos_Licencias || 0 }}</div>
          <div class="text-sm text-orange-700">P&L</div>
        </div>
        <div class="text-center p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div class="text-2xl font-bold text-blue-600">{{ empleadoConsolidado.Total_Vacaciones || 0 }}</div>
          <div class="text-sm text-blue-700">Vacaciones</div>
        </div>
        <div class="text-center p-3 bg-purple-50 rounded-lg border border-purple-200">
          <div class="text-2xl font-bold text-purple-600">{{ totalHorasTrabajadas }}</div>
          <div class="text-sm text-purple-700">Horas Trab.</div>
        </div>
      </div>
    </div>

    <!-- Calendario -->
    <div v-if="empleadoConsolidado" class="bg-white rounded-lg shadow-md overflow-hidden">
      <!-- Header del calendario -->
      <div class="p-4 border-b border-gray-200 flex items-center justify-between">
        <h3 class="text-lg font-semibold text-gray-800">
          📅 Vista Mensual - {{ nombreMesActual }} {{ anioSeleccionado }}
        </h3>
        <div class="text-sm text-gray-600">
          {{ diasDelMes.length }} días • {{ totalDiasConDatos }} con información
        </div>
      </div>

      <!-- Grid del calendario -->
      <div class="p-4">
        <!-- Días de la semana -->
        <div class="grid grid-cols-7 gap-2 mb-4">
          <div 
            v-for="diaSemana in diasSemana" 
            :key="diaSemana"
            class="text-center font-semibold text-gray-600 py-2"
          >
            {{ diaSemana }}
          </div>
        </div>

        <!-- Días del mes -->
        <div class="grid grid-cols-7 gap-2">
          <div 
            v-for="(dia, index) in diasCalendario" 
            :key="index"
            class="min-h-[120px] border border-gray-200 rounded-lg"
            :class="{
              'bg-gray-50': !dia.esDelMes,
              'bg-white': dia.esDelMes
            }"
          >
            <!-- Cabecera del día -->
            <div 
              class="p-2 border-b border-gray-200 text-center font-semibold"
              :class="getClaseDia(dia)"
            >
              {{ dia.numero }}
            </div>

            <!-- Contenido del día -->
            <div v-if="dia.esDelMes" class="p-1 h-20 overflow-y-auto">
              <div 
                v-if="getDiaInfo(dia.numero)"
                class="text-xs space-y-1 cursor-pointer hover:bg-gray-50 rounded p-1"
                @click="abrirModalDia(dia)"
              >
                <!-- Código de horario -->
                <div class="font-bold text-center" :class="getClaseTextoHorario(getDiaInfo(dia.numero).codigoHorario)">
                  {{ getDiaInfo(dia.numero).codigoHorario || 'SIN' }}
                </div>
                
                <!-- Información de timbres -->
                <div class="text-center">
                  <span class="text-[10px]" :class="getDiaInfo(dia.numero).tieneTimbres ? 'text-green-600' : 'text-gray-500'">
                    📋 {{ getDiaInfo(dia.numero).textoTimbres }}
                  </span>
                </div>
                
                <!-- Información de vacaciones/permisos -->
                <div v-if="getDiaInfo(dia.numero).tieneVacaciones || getDiaInfo(dia.numero).tienePermiso" class="text-center">
                  <span v-if="getDiaInfo(dia.numero).tieneVacaciones" class="text-[10px] text-blue-600">
                    🏖️ {{ getDiaInfo(dia.numero).textoVacaciones }}
                  </span>
                  <span v-if="getDiaInfo(dia.numero).tienePermiso" class="text-[10px] text-orange-600">
                    🟢 {{ getDiaInfo(dia.numero).textoPermiso }}
                  </span>
                </div>
                
                <!-- Botón de acción -->
                <button 
                  class="w-full mt-1 bg-blue-500 hover:bg-blue-600 text-white rounded text-[8px] py-0.5 transition-colors"
                  @click.stop="abrirModalAcciones(dia)"
                >
                  [+]
                </button>
              </div>
              <div v-else class="text-gray-400 text-xs text-center h-full flex items-center justify-center">
                Sin datos
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Estado vacío -->
    <div v-else-if="!cargandoGlobal" class="bg-white rounded-lg shadow-md p-12 text-center">
      <div class="text-gray-400 mb-4">
        <div class="text-6xl">📅</div>
      </div>
      <h3 class="text-xl font-semibold text-gray-600 mb-2">Calendario Consolidado</h3>
      <p class="text-gray-500 mb-6">Selecciona un mes, año y empleado para cargar el calendario</p>
      <div class="flex justify-center space-x-8">
        <div class="text-center">
          <div class="text-2xl mb-2">📅</div>
          <p class="text-sm text-gray-600">Selecciona Mes y Año</p>
        </div>
        <div class="text-center">
          <div class="text-2xl mb-2">👤</div>
          <p class="text-sm text-gray-600">Elige un Empleado</p>
        </div>
        <div class="text-center">
          <div class="text-2xl mb-2">🔄</div>
          <p class="text-sm text-gray-600">Carga Calendario</p>
        </div>
      </div>
    </div>

    <!-- Modal de acciones -->
    <div v-if="mostrarModalAcciones" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        <div class="p-6">
          <h3 class="text-lg font-semibold text-gray-800 mb-4">
            📅 Acciones para {{ diaSeleccionado?.fechaFormateada }}
          </h3>
          
          <!-- Información del día -->
          <div class="mb-4 p-3 bg-gray-50 rounded-lg">
            <h4 class="font-medium text-gray-700 mb-2">Estado Actual</h4>
            <div class="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span class="text-gray-600">Código:</span>
                <span class="font-semibold ml-2">{{ diaInfoSeleccionado?.codigoHorario || 'No asignado' }}</span>
              </div>
              <div>
                <span class="text-gray-600">Estado:</span>
                <span class="font-semibold ml-2" :class="getClaseEstado(diaInfoSeleccionado?.estadoDia)">
                  {{ diaInfoSeleccionado?.estadoDia || 'Sin información' }}
                </span>
              </div>
            </div>
          </div>

          <div class="space-y-3">
            <div class="grid grid-cols-2 gap-4">
              <!-- Corrección de Horario -->
              <button 
                @click="abrirModalHorario" 
                class="w-full p-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg flex items-center justify-center transition"
              >
                📋 Corrección
              </button>
              
              <!-- Cambio de Turno -->
              <button 
                @click="abrirModalTurno" 
                class="w-full p-3 bg-purple-500 hover:bg-purple-600 text-white rounded-lg flex items-center justify-center transition"
              >
                🔄 Cambio Turno
              </button>
            </div>
            
            <div class="grid grid-cols-2 gap-4">
              <!-- Asignación de Timbres -->
              <button 
                @click="abrirModalTimbre" 
                class="w-full p-3 bg-green-500 hover:bg-green-600 text-white rounded-lg flex items-center justify-center transition"
              >
                🔔 Timbres
              </button>
              
              <!-- Solicitud Permiso -->
              <button 
                @click="abrirModalPermiso" 
                class="w-full p-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg flex items-center justify-center transition"
              >
                🟢 Permiso
              </button>
            </div>
            
            <div>              
              <button @click="cerrarModal" class="w-full p-3 bg-gray-400 hover:bg-gray-600 text-white rounded-lg flex items-center justify-center transition">
                ❌ Cancelar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Leyenda -->
    <div v-if="empleadoConsolidado" class="mt-4 bg-white rounded-lg shadow-md p-4">
      <h3 class="text-sm font-semibold text-gray-700 mb-3">🎨 Leyenda de Estados</h3>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
        <div class="flex items-center">
          <div class="w-3 h-3 rounded mr-2 bg-green-100 border border-green-300"></div>
          <span class="text-gray-600">TRABAJADO</span>
        </div>
        <div class="flex items-center">
          <div class="w-3 h-3 rounded mr-2 bg-red-100 border border-red-300"></div>
          <span class="text-gray-600">FALTA</span>
        </div>
        <div class="flex items-center">
          <div class="w-3 h-3 rounded mr-2 bg-yellow-100 border border-yellow-300"></div>
          <span class="text-gray-600">PERMISO</span>
        </div>
        <div class="flex items-center">
          <div class="w-3 h-3 rounded mr-2 bg-blue-100 border border-blue-300"></div>
          <span class="text-gray-600">VACACIONES</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import apiLocal from '../../../services/apiLocal'
import apiLocal2 from '../../../services/apiLocal2'
import Swal from 'sweetalert2'
import { RolePermissions } from '@/utils/rolePermissions'

// Estados reactivos
const anioSeleccionado = ref(new Date().getFullYear())
const mesSeleccionado = ref(new Date().getMonth() + 1)
const empleadoSeleccionado = ref(null)
const empleados = ref([])
const datosConsolidados = ref([])
const cargandoGlobal = ref(false)
const cargandoCalendario = ref(false)
const cargandoEmpleados = ref(false)

// Estados para modales
const mostrarModalAcciones = ref(false)
const diaSeleccionado = ref(null)
const diaInfoSeleccionado = ref(null)

// Computed properties
const meses = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
]

const diasSemana = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

const permisosUsuario = computed(() => {
  const user = RolePermissions.getUsuario()
  const rol = user.rol_sistema
  
  return {
    rol: rol,
    puedeVerDepartamentos: rol === 'ADMIN' || rol === 'HOD',
    puedeVerTodosEmpleados: rol === 'ADMIN',
    soloVerSuDepartamento: rol === 'HOD',
    soloVerseASiMismo: rol === 'USER',
    empl_id: user.empl_id,
    depa_id: user.depa_id
  }
})

const añosDisponibles = computed(() => {
  const añoActual = new Date().getFullYear()
  return Array.from({ length: 5 }, (_, i) => añoActual - i)
})

const nombreMesActual = computed(() => {
  return meses[mesSeleccionado.value - 1]
})

const filtrosValidos = computed(() => {
  return anioSeleccionado.value && mesSeleccionado.value && empleadoSeleccionado.value
})

const empleadoConsolidado = computed(() => {
  return datosConsolidados.value.length > 0 ? datosConsolidados.value[0] : null
})

const diasDelMes = computed(() => {
  const diasEnMes = new Date(anioSeleccionado.value, mesSeleccionado.value, 0).getDate()
  return Array.from({ length: diasEnMes }, (_, i) => i + 1)
})

// Calendario computado
const diasCalendario = computed(() => {
  const primerDia = new Date(anioSeleccionado.value, mesSeleccionado.value - 1, 1)
  const ultimoDia = new Date(anioSeleccionado.value, mesSeleccionado.value, 0)
  
  const dias = []
  const diaInicioSemana = primerDia.getDay() // 0 = Domingo, 1 = Lunes, etc.
  
  // Días del mes anterior
  for (let i = 0; i < diaInicioSemana; i++) {
    dias.push({ numero: '', esDelMes: false })
  }
  
  // Días del mes actual
  for (let dia = 1; dia <= ultimoDia.getDate(); dia++) {
    dias.push({ 
      numero: dia, 
      esDelMes: true,
      fecha: `${anioSeleccionado.value}-${mesSeleccionado.value.toString().padStart(2, '0')}-${dia.toString().padStart(2, '0')}`,
      fechaFormateada: `${dia.toString().padStart(2, '0')}/${mesSeleccionado.value.toString().padStart(2, '0')}/${anioSeleccionado.value}`
    })
  }
  
  return dias
})

// Estadísticas
const totalDiasTrabajados = computed(() => {
  if (!empleadoConsolidado.value) return 0
  let count = 0
  for (let dia = 1; dia <= diasDelMes.value.length; dia++) {
    const diaStr = dia.toString().padStart(2, '0')
    const valorDia = empleadoConsolidado.value[`Dia_${diaStr}`]
    if (valorDia && valorDia.startsWith('TRAB')) {
      count++
    }
  }
  return count
})

const totalDiasConDatos = computed(() => {
  if (!empleadoConsolidado.value) return 0
  let count = 0
  for (let dia = 1; dia <= diasDelMes.value.length; dia++) {
    const diaStr = dia.toString().padStart(2, '0')
    const valorDia = empleadoConsolidado.value[`Dia_${diaStr}`]
    if (valorDia && valorDia !== '-') {
      count++
    }
  }
  return count
})

const totalHorasTrabajadas = computed(() => {
  if (!empleadoConsolidado.value) return '00:00'
  return empleadoConsolidado.value.Total_Horas_Trabajadas || '00:00'
})

// Funciones de utilidad
const getClaseDia = (dia) => {
  if (!dia.esDelMes) return 'text-gray-300'
  
  const fecha = new Date(anioSeleccionado.value, mesSeleccionado.value - 1, dia.numero)
  const hoy = new Date()
  
  if (fecha.toDateString() === hoy.toDateString()) {
    return 'bg-blue-500 text-white'
  } else if (fecha.getDay() === 0 || fecha.getDay() === 6) {
    return 'bg-gray-100 text-gray-600'
  }
  return 'bg-white text-gray-700'
}

const getDiaInfo = (diaNumero) => {
  if (!empleadoConsolidado.value || !diaNumero) return null
  
  const diaStr = diaNumero.toString().padStart(2, '0')
  const valorDia = empleadoConsolidado.value[`Dia_${diaStr}`] || '-'
  
  return obtenerInformacionDia(valorDia)
}

const obtenerInformacionDia = (valorDia) => {
  if (!valorDia || valorDia === '-') return null
  
  let codigoHorario = 'SIN'
  let estadoDia = 'SIN_INFO'
  let tieneTimbres = false
  let textoTimbres = 'Sin Timbres'
  let tieneVacaciones = false
  let textoVacaciones = ''
  let tienePermiso = false
  let textoPermiso = ''
  
  if (valorDia.startsWith('TRAB')) {
    estadoDia = 'TRABAJADO'
    tieneTimbres = true
    const horas = valorDia.split(':')[1] || '0h'
    textoTimbres = `${horas} trabajadas`
    codigoHorario = 'TRAB'
  } else if (valorDia.startsWith('FALTA')) {
    estadoDia = 'FALTA'
    textoTimbres = 'Sin Timbres'
    codigoHorario = 'FALTA'
  } else if (valorDia.startsWith('PERM')) {
    estadoDia = 'PERMISO'
    tienePermiso = true
    textoPermiso = valorDia.replace('PERM:', '')
    textoTimbres = 'Con Permiso'
    codigoHorario = 'PERM'
  } else if (valorDia.startsWith('P&L')) {
    estadoDia = 'PERMISO_LICENCIA'
    tienePermiso = true
    textoPermiso = valorDia.replace('P&L:', '')
    textoTimbres = 'Con P&L'
    codigoHorario = 'P&L'
  } else if (valorDia.startsWith('VAC')) {
    estadoDia = 'VACACIONES'
    tieneVacaciones = true
    textoVacaciones = valorDia.replace('VAC:', '')
    textoTimbres = 'De Vacaciones'
    codigoHorario = 'VAC'
  }
  
  return {
    codigoHorario,
    estadoDia,
    tieneTimbres,
    textoTimbres,
    tieneVacaciones,
    textoVacaciones,
    tienePermiso,
    textoPermiso,
    valorOriginal: valorDia
  }
}

const getClaseTextoHorario = (codigoHorario) => {
  const colores = {
    'TRAB': 'text-green-600',
    'FALTA': 'text-red-600',
    'PERM': 'text-yellow-600',
    'P&L': 'text-orange-600',
    'VAC': 'text-blue-600'
  }
  return colores[codigoHorario] || 'text-gray-600'
}

const getClaseEstado = (estado) => {
  const clases = {
    'TRABAJADO': 'text-green-600',
    'FALTA': 'text-red-600',
    'PERMISO': 'text-yellow-600',
    'PERMISO_LICENCIA': 'text-orange-600',
    'VACACIONES': 'text-blue-600'
  }
  return clases[estado] || 'text-gray-600'
}

// CORREGIR: Función cargarEmpleados
const cargarEmpleados = async () => {
  cargandoEmpleados.value = true
  try {
    const permisos = permisosUsuario.value
    
    if (permisos.soloVerseASiMismo) {
      const response = await apiLocal2.get('/mi-informacion/')
      empleados.value = [response.data]
      if (empleados.value.length > 0) {
        empleadoSeleccionado.value = empleados.value[0]
      }
      return
    }

    // CORRECCIÓN: Usar depa_id en lugar de usuario_depa_id
    const params = {
      usuario_rol: permisos.rol,
      usuario_empl_id: permisos.empl_id,
      depa_id: permisos.depa_id  // ← CAMBIADO AQUÍ
    }
    
    console.log('📤 Cargando empleados con params:', params)
    
    const response = await apiLocal2.get('/empleados-por-departamento/', { params })
    empleados.value = response.data

    console.log('✅ Empleados cargados:', empleados.value.length)

  } catch (error) {
    console.error('❌ Error cargando empleados:', error)
    console.error('Detalles del error:', {
      status: error.response?.status,
      data: error.response?.data,
      url: error.config?.url
    })
    mostrarAlerta('Error', 'No se pudieron cargar los empleados', 'error')
  } finally {
    cargandoEmpleados.value = false
  }
}

// Cargar calendario
const cargarCalendario = async () => {
  if (!filtrosValidos.value) {
    mostrarAlerta('Faltan datos', 'Por favor, selecciona año, mes y empleado', 'warning')
    return
  }

  cargandoCalendario.value = true
  cargandoGlobal.value = true
  datosConsolidados.value = []

  try {
    const params = {
      anio: anioSeleccionado.value,
      mes: mesSeleccionado.value
    }

    console.log('📤 Cargando datos del calendario:', params)

    const response = await apiLocal.get('/endpoints/horario-planificado-json', { params })
    
    console.log('✅ Datos brutos cargados:', response.data.length, 'empleados')

    // Filtrar por empleado seleccionado
    const empleadoFiltrado = response.data.find(emp => 
      emp.Documento === empleadoSeleccionado.value.cedula
    )

    if (empleadoFiltrado) {
      datosConsolidados.value = [empleadoFiltrado]
      console.log('🎯 Empleado encontrado:', empleadoFiltrado.Empleado)
      mostrarAlerta('¡Éxito!', `Calendario de ${nombreMesActual.value} cargado correctamente`, 'success')
    } else {
      console.warn('⚠️ No se encontró el empleado seleccionado')
      mostrarAlerta('Sin datos', 'No se encontraron datos para el empleado seleccionado', 'warning')
    }
    
  } catch (error) {
    console.error('❌ Error cargando calendario:', error)
    const mensajeError = error.response?.data?.detail || error.message
    mostrarAlerta('Error', `No se pudo cargar el calendario: ${mensajeError}`, 'error')
  } finally {
    cargandoCalendario.value = false
    cargandoGlobal.value = false
  }
}

// Funciones de modales
const abrirModalAcciones = (dia) => {
  diaSeleccionado.value = dia
  diaInfoSeleccionado.value = getDiaInfo(dia.numero)
  mostrarModalAcciones.value = true
}

const abrirModalHorario = () => {
  console.log('Abrir modal horario para:', diaSeleccionado.value)
  // Implementar lógica del modal de horario
  cerrarModal()
}

const abrirModalTurno = () => {
  console.log('Abrir modal turno para:', diaSeleccionado.value)
  // Implementar lógica del modal de turno
  cerrarModal()
}

const abrirModalTimbre = () => {
  console.log('Abrir modal timbre para:', diaSeleccionado.value)
  // Implementar lógica del modal de timbre
  cerrarModal()
}

const abrirModalPermiso = () => {
  console.log('Abrir modal permiso para:', diaSeleccionado.value)
  // Implementar lógica del modal de permiso
  cerrarModal()
}

const cerrarModal = () => {
  mostrarModalAcciones.value = false
  diaSeleccionado.value = null
  diaInfoSeleccionado.value = null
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

// Watchers
watch([anioSeleccionado, mesSeleccionado], () => {
  datosConsolidados.value = []
})

// Inicialización
onMounted(() => {
  cargarEmpleados()
})
</script>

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