<!-- src/components/Talento/VacacionesComp.vue -->
<template>
  <div class="container mx-auto p-4">
    <!-- Loader global -->
    <div v-if="cargandoGlobal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded-lg shadow-xl flex flex-col items-center">
        <div class="loader-spinner mb-4"></div>
        <p class="text-gray-700 font-semibold">Generando reporte...</p>
      </div>
    </div>

    <!-- Header -->
    <div class="mb-4 flex">
      <h1 class="text-2xl font-bold text-gray-800 flex items-center"><span class="mr-3">🏖️</span>Reporte de Saldo de Vacaciones</h1>
      <p class="text-gray-600 pl-4 pt-2">| Genera el reporte consolidado anual de vacaciones en formato A2</p>
    </div>

    <!-- R1  -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <!-- #R1 -C1  Filtros del reporte -->
      <div class="bg-white rounded-lg border border-gray-300 p-6 ">
        <div class="row">
          <!-- Departamento -->
          <div v-if="mostrarSelectorDepartamento" class="my-2">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              <span class="flex items-center">
                <span class="mr-2">🏢</span>
                Departamento
              </span>
            </label>
            <div class="relative col-span-2">
              <select 
                v-model="departamentoSeleccionado"
                :disabled="cargandoDepartamentos || esHOD"
                @change="onDepartamentoChange"
                class="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white"
              >
                <option :value="null">Seleccionar departamento...</option>
                <option v-for="depto in departamentos" :key="depto.depa_id || depto.id" :value="depto">
                  {{ depto.descripcion || depto.nombre }}
                </option>
              </select>
              <div class="absolute left-3 top-3.5 text-gray-400">
                🏢
              </div>
            </div>
            <div v-if="cargandoDepartamentos" class="text-xs text-blue-600 mt-2">
              🔄 Cargando departamentos...
            </div>
          </div>

          <!-- Empleado -->
          <div class="my-2">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              <span class="flex items-center">
                <span class="mr-2">👤</span>
                Empleado
              </span>
            </label>
            <div class="relative col-span-2">
              <select 
                v-model="empleadoSeleccionado"
                :disabled="cargandoEmpleados || esSTAFF || !hayEmpleadosCargados"
                @change="onEmpleadoChange"
                class="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white"
              >
                <option :value="null">Seleccionar empleado...</option>
                <option v-for="emp in empleados" :key="emp.empl_id" :value="emp">
                  {{ emp.nombre_completo }} - {{ emp.cedula }}
                </option>
              </select>
              <div class="absolute left-3 top-3.5 text-gray-400">
                👤
              </div>
            </div>
            <div v-if="cargandoEmpleados" class="text-xs text-blue-600 mt-2">
              🔄 Cargando empleados...
            </div>
            <div v-else-if="esSTAFF" class="text-xs text-blue-600 mt-2">
              ✅ Visualizando sus datos
            </div>
            <div v-else-if="!hayEmpleadosCargados && mostrarSelectorDepartamento" class="text-xs text-orange-600 mt-2">
              ⚠️ Selecciona un departamento primero
            </div>
            <div v-else-if="hayEmpleadosCargados" class="text-xs text-green-600 mt-2">
              ✅ {{ empleados.length }} empleado(s) cargado(s)
            </div>
          </div>

          <!-- Fechas -->
          <div class="flex justify-between mt-8 gap-4">
            <!-- Fecha de Inicio -->
            <div class="w-full">
              <label for="fecha-inicio" class="block text-sm font-medium text-gray-700 mb-2">
                <span class="flex items-center">
                  <span class="mr-2">📅</span>
                  Fecha de Inicio
                </span>
              </label>
              <div class="relative">
                <input
                  type="date"
                  v-model="fechaInicio"
                  class="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white"
                />
                <div class="absolute left-3 top-3.5 text-gray-400">
                  📅
                </div>
              </div>
            </div>

            <!-- Fecha de Fin -->
            <div class="w-full">
              <label for="fecha-fin" class="block text-sm font-medium text-gray-700 mb-2">
                <span class="flex items-center">
                  <span class="mr-2">📅</span>
                  Fecha de Fin
                </span>
              </label>
              <div class="relative">
                <input
                  type="date"
                  v-model="fechaFin"
                  class="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white"
                />
                <div class="absolute left-3 top-3.5 text-gray-400">
                  📅
                </div>
              </div>
            </div>
          </div>

          <!-- Información del período -->
          <div class="my-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">            
            <div v-if="fechaInicio && fechaFin" class="">
              <div class="flex items-center text-blue-800">
                <span class="mr-2">📋</span>
                <span class="font-medium">Período seleccionado:</span>
              </div>

              <div class="mt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="text-sm">
                  <span class="text-gray-600">Desde:</span>
                  <span class="font-semibold ml-2">{{ formatFecha(fechaInicio) }}</span>
                </div>
                <div class="text-sm">
                  <span class="text-gray-600">Hasta:</span>
                  <span class="font-semibold ml-2">{{ formatFecha(fechaFin) }}</span>
                </div>
                <div class="text-sm">
                  <span class="text-gray-600">Días totales:</span>
                  <span class="font-semibold ml-2">{{ diasPeriodo }} días</span>
                </div>
                <div class="text-sm">
                  <span class="text-gray-600">Meses trabajados:</span>
                  <span class="font-semibold ml-2">{{ mesesTrabajados }} meses</span>
                </div>
              </div>
            </div>
          </div><!-- # 2.1  fin-->

          <!-- Botón para generar reporte -->
          <button
            @click="generarReporteVacaciones"
            :disabled="!filtrosValidos || generandoReporte"
            class="w-full flex-1 p-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center shadow-lg"
          >
            <span v-if="generandoReporte" class="flex items-center"><div class="loader-spinner-small mr-3"></div>Generando Reporte...</span>
            <span v-else class="flex items-center text-lg"><span class="mr-3">📊</span>Calcular Vacaciones</span>
          </button>

        </div>
      </div>

      <!-- #R1 -C2  Días del reporte -->
      <div class="col-span-2 bg-white rounded-lg border border-gray-300 row"> 
        
        <!-- Sin resultados -->
        <div v-if="!datosReporte && !cargandoGlobal" class="text-center py-16">
          <div class="text-6xl mb-6">🏖️</div>
          <h3 class="text-xl font-semibold text-gray-600 mb-2">Genera tu reporte de vacaciones</h3>
          <p class="text-gray-500 mb-8">Selecciona un empleado y el período para generar el reporte A2</p>
          
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
            <div class="p-4 bg-blue-50 rounded-lg">
              <div class="text-2xl mb-2">{{ esSTAFF ? '👤' : '🏢' }}</div>
              <div class="font-medium">{{ esSTAFF ? 'Tu información' : 'Selecciona departamento' }}</div>
            </div>
            <div class="p-4 bg-green-50 rounded-lg">
              <div class="text-2xl mb-2">👤</div>
              <div class="font-medium">{{ esSTAFF ? 'Datos cargados' : 'Selecciona empleado' }}</div>
            </div>
            <div class="p-4 bg-purple-50 rounded-lg">
              <div class="text-2xl mb-2">📅</div>
              <div class="font-medium">Define período</div>
            </div>
          </div>
        </div>

        <div v-if="datosReporte" class=" rounded-lg p-6"> <!-- # R1 -C2.2 Resultado del reporte -INICIO -->
          <div class="flex items-center justify-between pb-4">
            <h2 class="text-xl font-bold text-gray-800 flex items-center">
              <span class="mr-3">🏖️</span> Resumen de Vacaciones              
            </h2>
            <span class="ml-3 text-sm font-normal bg-blue-100 text-blue-800 px-3 py-1 rounded-full border border-blue-300">Formato A2</span>
          </div>

          <!-- Información del empleado -->
          <div class="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-300">
            <div class="grid grid-cols-3 gap-4 mb-4">
              <div>
                <span class="text-sm text-gray-600">Empleado:</span>
                <p class="font-semibold">{{ datosReporte.empleado.nombre_completo }}</p>
              </div>
              <div>
                <span class="text-sm text-gray-600">Cédula:</span>
                <p class="font-semibold">{{ datosReporte.empleado.cedula }}</p>
              </div>
              <div>
                <span class="text-sm text-gray-600">Departamento:</span>
                <p class="font-semibold">{{ datosReporte.empleado.departamento }}</p>
              </div>
            </div>
          </div>

          <!-- Cálculo de Vacaciones -->
          <div class="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center"><span class="mr-2">🧮</span> Cálculo de Vacaciones </h3>
          
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <!-- Vacaciones acumuladas -->
              <div class="bg-blue-50 p-4 rounded-lg border border-blue-300">
                <div class="flex items-center justify-between">
                  <div>
                    <div class="text-sm font-semibold text-gray-700 mb-1">Vacaciones Acumuladas</div>
                    <div class="text-4xl font-bold text-blue-700 mt-4">
                      {{ datosReporte.vacaciones.total_vacaciones_dias.toFixed(1) }} días
                    </div>
                    <div class="text-sm text-gray-600 mt-1">
                      {{ datosReporte.vacaciones.total_vacaciones_horas.toFixed(0) }} horas
                    </div>
                     <div class="text-xs text-gray-500 mt-2">
                      {{ datosReporte.vacaciones.meses_trabajados }} meses × 2.5 días/mes
                    </div>
                  </div>
                  <div class="text-4xl">🏖️</div>
                </div>
              </div>

              <!-- Descuentos -->
              <div class="bg-red-50 p-4 rounded-lg border border-red-300">
                <div class="flex items-center justify-between">
                  <div>
                    <div class="text-sm font-semibold text-gray-700 mb-1">Total Descuentos</div>
                    <div class="text-4xl font-bold text-red-700 mt-4">
                      {{ datosReporte.vacaciones.total_descuentos_dias.toFixed(1) }} días
                    </div>
                    <div class="text-sm text-gray-600 mt-1">
                      {{ datosReporte.vacaciones.total_descuentos_horas.toFixed(0) }} horas
                    </div>
                  </div>
                  <div class="text-4xl">📉</div>
                </div>
              </div>

              <!-- Saldo final -->
              <div class="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg border border-green-300">
                <div class="flex items-center justify-between">
                  <div>
                    <div class="text-sm font-semibold text-gray-700 mb-1">Saldo de Vacaciones</div>
                    <div class="text-4xl font-bold text-green-700 mt-4">
                      {{ datosReporte.vacaciones.saldo_vacaciones_dias.toFixed(1) }} días
                    </div>
                    <div class="text-sm text-gray-600 mt-1">
                      {{ datosReporte.vacaciones.saldo_vacaciones_horas.toFixed(0) }} horas
                    </div>
                  </div>
                  <div class="text-4xl">🎯</div>
                </div>
              </div>
            </div>
          </div>


          <!-- BOTONES-->
          <div class="flex justify-between pt-4 mt-4 gap-4">
            <button
              @click="limpiarFiltros"
              class="flex-1 p-4 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white rounded-lg transition-all duration-200 flex items-center justify-center shadow-lg"
            >
              <span class="flex items-center text-lg">
                <span class="mr-3">🗑️</span>
                Limpiar
              </span>
            </button>

            <button
              @click="generarPDF"
              :disabled="!datosReporte || generandoPDF"
              class="flex-1 p-4 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center shadow-lg"
            >
              <span v-if="generandoPDF" class="flex items-center">
                <div class="loader-spinner-small mr-3"></div>
                Generando PDF...
              </span>
              <span v-else class="flex items-center text-lg">
                <span class="mr-3">📄</span>
                Descargar PDF
              </span>
            </button>

          </div>

        </div>  <!-- # R1 -C2.2 Resultado del reporte -FIN--> 

      </div><!-- #R1 -C2  Días del reporte -->

    </div>

    <!-- R2 - Resultados del Reporte -->
    <div v-if="datosReporte" class="bg-white rounded-lg border border-gray-300 py-1 px-4 mt-4">

      <!-- Información del usuario -->
      <div v-if="usuarioInfo" class="flex justify-between mt-1 p-3 ">
        <div class="flex items-center text-sm text-gray-600">
          <span class="mr-2">👤</span>
          <span class="font-medium">{{ usuarioInfo.nombre_completo }}</span>
          <span class="mx-2">•</span>
          <span :class="{
            'text-purple-600': esADMIN,
            'text-green-600': esSHOD,
            'text-blue-600': esHOD,
            'text-gray-600': esSTAFF
          }" class="font-semibold">
            {{ rolUsuario }}
          </span>
        </div>

        <button
          @click="toggleExpandirResumen"
          class="text-blue-600 hover:text-blue-800 flex items-center"
        >
          <span v-if="expandirResumen" class="mr-1">⬆️</span>
          <span v-else class="mr-1">⬇️</span>
          {{ expandirResumen ? 'Contraer' : 'Expandir' }}
        </button>

      </div>

      <!-- Información del empleado -->
      <!-- <div class="mb-6 p-4 bg-gray-50 rounded-lg">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <span class="text-sm text-gray-600">Empleado:</span>
            <p class="font-semibold">{{ datosReporte.empleado.nombre_completo }}</p>
          </div>
          <div>
            <span class="text-sm text-gray-600">Cédula:</span>
            <p class="font-semibold">{{ datosReporte.empleado.cedula }}</p>
          </div>
          <div>
            <span class="text-sm text-gray-600">Departamento:</span>
            <p class="font-semibold">{{ datosReporte.empleado.departamento }}</p>
          </div>
        </div>
      </div> -->

      <!-- Resumen principal -->
      <div v-if="expandirResumen" class="space-y-6">
        
        <!-- Desglose mensual -->
        <div>
          <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <span class="mr-2">📅</span>
            Desglose Mensual
          </h3>
          
          <div class="overflow-x-auto">
            <table class="min-w-full text-sm">
              <thead class="bg-gray-100">
                <tr>
                  <th class="p-3 text-left font-semibold text-gray-700">Mes</th>
                  <th class="p-3 text-center font-semibold text-gray-700">Horas Planificadas</th>
                  <th class="p-3 text-center font-semibold text-gray-700">Horas Trabajadas</th>
                  <th class="p-3 text-center font-semibold text-gray-700">Vacaciones</th>
                  <th class="p-3 text-center font-semibold text-gray-700">Descuento</th>
                  <th class="p-3 text-center font-semibold text-gray-700">Días Descuento</th>
                </tr>
              </thead>
              <tbody>
                <tr 
                  v-for="mes in datosReporte.resumen_mensual" 
                  :key="mes.mes"
                  class="border-b hover:bg-gray-50 transition-colors"
                >
                  <td class="p-3 font-medium">{{ mes.mes }}</td>
                  <td class="p-3 text-center">
                    <span class="text-blue-600">{{ formatHoras(mes.planificadas_horas) }}</span>
                  </td>
                  <td class="p-3 text-center">
                    <span class="text-green-600">{{ formatHoras(mes.trabajadas_horas) }}</span>
                  </td>
                  <td class="p-3 text-center">
                    <span class="text-purple-600">{{ formatHoras(mes.vacaciones_horas) }}</span>
                  </td>
                  <td class="p-3 text-center">
                    <span class="text-red-600">{{ formatHoras(mes.descuento_horas) }}</span>
                  </td>
                  <td class="p-3 text-center font-bold">
                    <span :class="{
                      'text-green-600': mes.descuento_dias <= 1,
                      'text-yellow-600': mes.descuento_dias > 1 && mes.descuento_dias <= 3,
                      'text-red-600': mes.descuento_dias > 3
                    }">
                      {{ mes.descuento_dias.toFixed(2) }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Detalle de ausencias -->
        <div>
          <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <span class="mr-2">📋</span>
            Detalle de Ausencias
          </h3>
          
          <div class="space-y-3">
            <div 
              v-for="ausencia in datosReporte.detalle_ausencias" 
              :key="ausencia.desde + ausencia.tipo"
              class="p-4 border rounded-lg hover:shadow-sm transition-shadow"
            >
              <div class="flex items-start justify-between">
                <div class="flex-1">
                  <div class="flex items-center mb-2">
                    <span :class="{
                      'bg-red-100 text-red-800': ausencia.tipo.includes('Falta'),
                      'bg-yellow-100 text-yellow-800': ausencia.tipo.includes('Permiso') && !ausencia.legalizado,
                      'bg-blue-100 text-blue-800': ausencia.tipo.includes('Permiso') && ausencia.legalizado,
                      'bg-green-100 text-green-800': ausencia.tipo.includes('Vacaciones'),
                      'bg-orange-100 text-orange-800': ausencia.tipo.includes('Atraso') || ausencia.tipo.includes('Salida')
                    }" class="px-3 py-1 text-xs rounded-full font-medium mr-3">
                      {{ ausencia.tipo }}
                    </span>
                    
                    <span class="text-sm text-gray-600">
                      {{ formatFechaParaDetalle(ausencia.desde) }} 
                      <span v-if="ausencia.desde !== ausencia.hasta">- {{ formatFechaParaDetalle(ausencia.hasta) }}</span>
                    </span>
                  </div>
                  
                  <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span class="text-gray-600">Horas:</span>
                      <span class="font-semibold ml-2">{{ ausencia.horas.toFixed(2) }}</span>
                    </div>
                    <div>
                      <span class="text-gray-600">Días:</span>
                      <span class="font-semibold ml-2">{{ ausencia.dias.toFixed(2) }}</span>
                    </div>
                    <div>
                      <span class="text-gray-600">Autorizado:</span>
                      <span :class="ausencia.autorizado ? 'text-green-600' : 'text-red-600'" class="font-semibold ml-2">
                        {{ ausencia.autorizado ? 'Sí' : 'No' }}
                      </span>
                    </div>
                    <div>
                      <span class="text-gray-600">Descuento:</span>
                      <span :class="ausencia.descuento ? 'text-red-600' : 'text-green-600'" class="font-semibold ml-2">
                        {{ ausencia.descuento ? 'Sí' : 'No' }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>

    <!-- Alerta de error -->
    <div v-if="mensajeError" class="fixed bottom-4 right-4 z-50">
      <div class="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-lg shadow-lg max-w-md">
        <div class="flex items-center">
          <span class="text-xl mr-3">❌</span>
          <div>
            <p class="font-bold">Error</p>
            <p>{{ mensajeError }}</p>
          </div>
          <button @click="mensajeError = ''" class="ml-auto text-red-500 hover:text-red-700">
            ✕
          </button>
        </div>
      </div>
    </div>

    <!-- Alerta de éxito -->
    <div v-if="mensajeExito" class="fixed bottom-4 right-4 z-50">
      <div class="bg-green-100 border border-green-400 text-green-700 px-6 py-4 rounded-lg shadow-lg max-w-md">
        <div class="flex items-center">
          <span class="text-xl mr-3">✅</span>
          <div>
            <p class="font-bold">¡Éxito!</p>
            <p>{{ mensajeExito }}</p>
          </div>
          <button @click="mensajeExito = ''" class="ml-auto text-green-500 hover:text-green-700">
            ✕
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { departamentosAPI, empleadosAPI } from '@/services/apiLocal2'
import apiLocal from '@/services/apiLocal2'
import Swal from 'sweetalert2'
import { usePermissions } from '@/composables/usePermissions'

const { esSuperHod, esHod, esStaff, getUserData } = usePermissions()

// Estados reactivos
const departamentos = ref([])
const empleados = ref([])
const departamentoSeleccionado = ref(null)
const empleadoSeleccionado = ref(null)
const fechaInicio = ref('')
const fechaFin = ref('')
const datosReporte = ref(null)
const cargandoDepartamentos = ref(false)
const cargandoEmpleados = ref(false)
const cargandoGlobal = ref(false)
const generandoReporte = ref(false)
const generandoPDF = ref(false)
const expandirResumen = ref(true)
const mensajeError = ref('')
const mensajeExito = ref('')

// Computed properties
const usuario = computed(() => getUserData())

// ✅ SISTEMA DE ROLES BASADO EN codigo_jde (igual que FaltasComp.vue)
const esADMIN = computed(() => usuario.value?.codigo_jde === 1666)
const esSHOD = computed(() => usuario.value?.codigo_jde === 1000)
const esHOD = computed(() => usuario.value?.codigo_jde === 1001)
const esSTAFF = computed(() => {
  if (!usuario.value?.codigo_jde) return true
  return usuario.value.codigo_jde !== 1666 && 
         usuario.value.codigo_jde !== 1000 && 
         usuario.value.codigo_jde !== 1001
})

const usuarioInfo = computed(() => {
  if (!usuario.value) return null
  return {
    nombre_completo: `${usuario.value.nombre} ${usuario.value.apellido}`,
    rol: usuario.value.codigo_jde
  }
})

const rolUsuario = computed(() => {
  if (esADMIN.value) return '👑 Administrador'
  if (esSHOD.value) return '🎯 Super Jefe de Departamento'
  if (esHOD.value) return '🏢 Jefe de Departamento'
  return '👤 Empleado'
})

const mostrarSelectorDepartamento = computed(() => {
  return esADMIN.value || esSHOD.value || esHOD.value
})

const hayEmpleadosCargados = computed(() => {
  return empleados.value && empleados.value.length > 0
})

const filtrosValidos = computed(() => {
  if (esSTAFF.value) {
    return fechaInicio.value && fechaFin.value
  } else {
    return fechaInicio.value && fechaFin.value && 
           empleadoSeleccionado.value && 
           (departamentoSeleccionado.value || !mostrarSelectorDepartamento.value)
  }
})

const diasPeriodo = computed(() => {
  if (!fechaInicio.value || !fechaFin.value) return 0
  const start = parseFechaLocal(fechaInicio.value)
  const end = parseFechaLocal(fechaFin.value)
  const diffTime = Math.abs(end - start)
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
})

const mesesTrabajados = computed(() => {
  if (!fechaInicio.value || !fechaFin.value) return 0
  
  const start = new Date(fechaInicio.value)
  const end = new Date(fechaFin.value)
  
  // Calcular diferencia en meses
  let months = (end.getFullYear() - start.getFullYear()) * 12
  months -= start.getMonth()
  months += end.getMonth()
  
  return Math.max(1, months + 1)
})

// Funciones de utilidad
const parseFechaLocal = (fechaStr) => {
  if (!fechaStr) return null
  const [anio, mes, dia] = fechaStr.split('-').map(Number)
  return new Date(anio, mes - 1, dia)
}

const formatFecha = (fechaStr) => {
  if (!fechaStr) return ''
  const fecha = parseFechaLocal(fechaStr)
  if (!fecha || isNaN(fecha.getTime())) return fechaStr
  
  const dia = fecha.getDate().toString().padStart(2, '0')
  const mes = (fecha.getMonth() + 1).toString().padStart(2, '0')
  const anio = fecha.getFullYear()
  return `${dia}/${mes}/${anio}`
}

const formatFechaParaDetalle = (fechaStr) => {
  try {
    if (fechaStr.includes(' ')) {
      return fechaStr.split(' ')[0]
    } else if (fechaStr.includes('-')) {
      const fecha = new Date(fechaStr)
      return fecha.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      })
    }
    return fechaStr
  } catch {
    return fechaStr
  }
}

const formatHoras = (horas) => {
  if (horas === 0 || horas === null || horas === undefined) return '-'
  const horasInt = Math.floor(horas)
  const minutos = Math.round((horas - horasInt) * 60)
  return `${horasInt.toString().padStart(2, '0')}:${minutos.toString().padStart(2, '0')}`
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

const obtenerDepaId = (departamento) => {
  if (!departamento) return null
  return departamento.depa_id || departamento.id
}

// Funciones de carga (IGUAL que FaltasComp.vue)
const cargarDepartamentos = async () => {
  cargandoDepartamentos.value = true
  try {   
    if (esADMIN.value) {
      // ADMIN: Intentar diferentes endpoints
      try {
        const response = await departamentosAPI.getDepartamentos()
        departamentos.value = response.data
        
        if (departamentos.value.length === 0) {
          const responseWithParams = await departamentosAPI.getDepartamentos({
            usuario_rol: 'ADMIN',
            usuario_depa_id: usuario.value.depa_id
          })
          departamentos.value = responseWithParams.data
        }
        
        if (departamentos.value.length === 0 && usuario.value.depa_id) {
          const responseHierarchy = await departamentosAPI.getDepartamentosHijos(usuario.value.depa_id)
          departamentos.value = responseHierarchy.data
        }
        
      } catch (error) {        
        try {
          const response = await apiLocal.get('/departamentos/')
          departamentos.value = response.data
        } catch (finalError) {
          console.error('Error cargando departamentos:', finalError)
        }
      }
    } else if (esSHOD.value) {
      // SHOD: Cargar todos los departamentos hijos
      const response = await departamentosAPI.getDepartamentosHijos(usuario.value.depa_id)
      departamentos.value = response.data
    } else if (esHOD.value) {
      // HOD: Cargar solo su departamento
      const response = await departamentosAPI.getDepartamentosPorRol('HOD', usuario.value.depa_id)
      departamentos.value = response.data
      
      if (departamentos.value.length > 0) {
        departamentoSeleccionado.value = departamentos.value[0]
        await cargarEmpleados()
      }
    }
    
  } catch (error) {
    console.error('Error cargando departamentos:', error)
    mostrarAlerta('Error', 'No se pudieron cargar los departamentos', 'error')
  } finally {
    cargandoDepartamentos.value = false
  }
}

const cargarEmpleados = async () => {
  if (esSTAFF.value) {
    // STAFF siempre carga sus datos
    await cargarEmpleadosStaff()
  } else if (!departamentoSeleccionado.value) {
    empleados.value = []
    empleadoSeleccionado.value = null
    return
  }

  cargandoEmpleados.value = true
  empleados.value = []
  empleadoSeleccionado.value = null

  try {
    let response
    const depaId = obtenerDepaId(departamentoSeleccionado.value)

    if (esSTAFF.value) {
      // STAFF: Cargar solo su información
      response = await empleadosAPI.getEmpleados({ empl_id: usuario.value.empl_id })
    } else if (esADMIN.value) {
      // ADMIN: Puede ver empleados de cualquier departamento
      response = await empleadosAPI.getEmpleadosPorDepartamento(depaId)
    } else if (esSHOD.value) {
      // SHOD: Cargar empleados de toda la jerarquía
      response = await empleadosAPI.getEmpleadosPorJerarquia(depaId)
    } else if (esHOD.value) {
      // HOD: Cargar empleados de su departamento
      response = await empleadosAPI.getEmpleadosPorDepartamento(depaId)
    }

    if (response && response.data) {
      empleados.value = response.data

      // Auto-seleccionar el primer empleado
      if (empleados.value.length > 0) {
        empleadoSeleccionado.value = empleados.value[0]
      }
    }
    
  } catch (error) {    
    console.error('Error cargando empleados:', error)
    mostrarAlerta('Error', 'No se pudieron cargar los empleados', 'error')
  } finally {
    cargandoEmpleados.value = false
  }
}

const cargarEmpleadosStaff = async () => {
  cargandoEmpleados.value = true
  try {
    // STAFF: Cargar solo su información
    const response = await empleadosAPI.getEmpleados({ empl_id: usuario.value.empl_id })
    
    if (response && response.data) {
      empleados.value = response.data
      
      if (empleados.value.length > 0) {
        empleadoSeleccionado.value = empleados.value[0]
      }
    }
  } catch (error) {
    console.error('Error cargando datos del empleado:', error)
    mostrarAlerta('Error', 'No se pudieron cargar tus datos', 'error')
  } finally {
    cargandoEmpleados.value = false
  }
}

const onDepartamentoChange = () => {
  datosReporte.value = null
  if (departamentoSeleccionado.value) {
    cargarEmpleados()
  }
}

const onEmpleadoChange = () => {
  datosReporte.value = null
}

const generarReporteVacaciones = async () => {
  if (!filtrosValidos.value) {
    mostrarAlerta('Faltan datos', 'Por favor, complete todos los filtros', 'warning')
    return
  }

  const inicio = parseFechaLocal(fechaInicio.value)
  const fin = parseFechaLocal(fechaFin.value)
  
  if (inicio > fin) {
    mostrarAlerta('Error en fechas', 'La fecha de inicio debe ser anterior a la fecha de fin', 'error')
    return
  }

  generandoReporte.value = true
  cargandoGlobal.value = true
  
  try {
    const params = {
      empleado_id: empleadoSeleccionado.value.empl_id,
      fecha_inicio: fechaInicio.value,
      fecha_fin: fechaFin.value
    }

    // Usar el endpoint de reporte saldo vacaciones
    const response = await apiLocal.get('/reporte-saldo-vacaciones-individual/', { params })
    
    if (response.data) {
      datosReporte.value = response.data
      expandirResumen.value = true
      mensajeExito.value = 'Reporte generado exitosamente'
      mostrarAlerta('¡Éxito!', 'Reporte de vacaciones generado correctamente')
    } else {
      throw new Error('No se recibieron datos del servidor')
    }
    
  } catch (error) {
    console.error('Error generando reporte:', error)
    const mensaje = error.response?.data?.detail || error.response?.data?.message || error.message
    mostrarAlerta('Error', `No se pudo generar el reporte: ${mensaje}`, 'error')
    mensajeError.value = mensaje
  } finally {
    generandoReporte.value = false
    cargandoGlobal.value = false
  }
}

const generarPDF = async () => {
  if (!empleadoSeleccionado.value || !fechaInicio.value || !fechaFin.value) {
    mostrarAlerta('Faltan datos', 'Selecciona un empleado y un período primero', 'warning')
    return
  }

  generandoPDF.value = true
  cargandoGlobal.value = true
  
  try {
    const params = {
      cedula: empleadoSeleccionado.value.cedula,
      fecha_inicio: fechaInicio.value,
      fecha_fin: fechaFin.value
    }

    // Usar el endpoint específico para PDF de vacaciones
    const response = await apiLocal.get('/generar-reporte-saldo-vacaciones-pdf-individual/', {
      params,
      responseType: 'blob'
    })

    // Crear blob y descargar
    const blob = new Blob([response.data], { 
      type: response.headers['content-type'] || 'application/pdf' 
    })
    
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    
    // Generar nombre del archivo
    const nombreArchivo = `vacaciones_${empleadoSeleccionado.value.cedula}_${fechaInicio.value}_${fechaFin.value}.pdf`
    
    link.setAttribute('download', nombreArchivo)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)

    mensajeExito.value = 'PDF descargado exitosamente'
    mostrarAlerta('¡Éxito!', 'PDF generado y descargado exitosamente')
    
  } catch (error) {
    console.error('Error generando PDF:', error)
    let mensaje = 'No se pudo generar el PDF'
    
    if (error.response?.status === 404) {
      mensaje = 'El endpoint de PDF no está disponible. Contacte al administrador.'
    } else if (error.response?.data) {
      try {
        const errorText = await new Response(error.response.data).text()
        const errorData = JSON.parse(errorText)
        mensaje = errorData.detail || errorData.message || mensaje
      } catch {
        mensaje = error.response.data.detail || error.response.data.message || mensaje
      }
    } else {
      mensaje = error.message || mensaje
    }
    
    mostrarAlerta('Error', mensaje, 'error')
    mensajeError.value = mensaje
  } finally {
    generandoPDF.value = false
    cargandoGlobal.value = false
  }
}

const limpiarFiltros = () => {
  empleadoSeleccionado.value = null
  departamentoSeleccionado.value = null
  fechaInicio.value = ''
  fechaFin.value = ''
  datosReporte.value = null
  mensajeError.value = ''
  mensajeExito.value = ''
  
  // Recargar empleados si es STAFF
  if (esSTAFF.value) {
    cargarEmpleadosStaff()
  }
}

const toggleExpandirResumen = () => {
  expandirResumen.value = !expandirResumen.value
}

const inicializarFechas = () => {
  const hoy = new Date()
  const primerDiaAnio = new Date(hoy.getFullYear(), 0, 1)
  const ultimoDiaAnio = new Date(hoy.getFullYear(), 11, 31)
  
  fechaInicio.value = primerDiaAnio.toISOString().split('T')[0]
  fechaFin.value = ultimoDiaAnio.toISOString().split('T')[0]
}

// Watchers
watch(() => usuario.value, (nuevoUsuario) => {
  if (nuevoUsuario?.empl_id) {
    if (esSTAFF.value) {
      // STAFF: cargar solo sus datos
      cargarEmpleadosStaff()
    } else if (esHOD.value || esSHOD.value || esADMIN.value) {
      // Otros roles: cargar departamentos primero
      cargarDepartamentos()
    }
  }
}, { immediate: true })

// Inicialización
onMounted(() => {
  inicializarFechas()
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

.loader-spinner-small {
  width: 16px;
  height: 16px;
  border: 2px solid #ffffff;
  border-bottom-color: transparent;
  border-radius: 50%;
  display: inline-block;
  animation: rotation 1s linear infinite;
}

@keyframes rotation {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

/* Estilos para la tabla */
table {
  border-collapse: separate;
  border-spacing: 0;
}

th {
  position: sticky;
  top: 0;
  background-color: #f9fafb;
  z-index: 10;
}

td, th {
  border-right: 1px solid #e5e7eb;
  border-bottom: 1px solid #e5e7eb;
}

td:first-child, th:first-child {
  border-left: 1px solid #e5e7eb;
}

tr:first-child th {
  border-top: 1px solid #e5e7eb;
}

/* Scrollbar personalizado */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a1a1a1;
}
</style>