<!-- src/components/Talento/AtrasosComp.vue -->
<template>
  <div class="container mx-auto p-1 flex flex-col">
    <!-- Loader global -->
    <div v-if="cargandoGlobal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded-lg shadow-xl flex flex-col items-center">
        <div class="loader-spinner mb-4"></div>
        <p class="text-gray-700 font-semibold">Cargando datos...</p>
      </div>
    </div>

    <!-- Header con filtros -->
    <div class="grid grid-cols-1 md:grid-cols-7 gap-4 p-2">  
      
      <!-- Selector de Tipo de Reporte - SOLO PARA ADMIN -->
      <div v-if="esADMIN" class="col-span-1">
        <label class="block text-xs font-medium text-gray-700 mb-1">Tipo de Reporte</label>
        <div class="relative">
          <select 
            v-model="tipoReporte"
            class="h-8 w-full text-sm py-0 px-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-200 appearance-none bg-white">
            <option value="trabajador">Por Trabajador</option>
          </select>
          <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <span class="text-gray-400">📋</span>
          </div>
        </div>
      </div>

      <!-- Para otros roles, mostrar tipo fijo -->
      <div v-else class="col-span-1">
        <label class="block text-xs font-medium text-gray-700 mb-1">Tipo de Reporte</label>
        <div class="h-8 w-full py-1 px-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 text-xs">
          <span v-if="esSTAFF">👤 Reporte Individual</span>
          <span v-else-if="esHOD">🏢 Reporte por Departamento</span>
          <span v-else-if="esSHOD">🎯 Reporte Jerárquico</span>
        </div>
      </div>

      <!-- Departamento (visible para ADMIN, SHOD, HOD) -->
      <div v-if="mostrarSelectorDepartamento" class="col-span-1">
        <label class="block text-xs font-medium text-gray-700 mb-1">
          <span v-if="esHOD">🏢 Mi Departamento</span>
          <span v-else-if="esSHOD">🎯 Departamentos a Cargo</span>
          <span v-else>Departamento</span>
        </label>
        <div class="relative">
          <select 
            v-model="departamentoSeleccionado"
            :disabled="cargandoDepartamentos || esHOD"
            @change="onDepartamentoChange"
            class="h-8 w-full text-xs py-0 px-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 disabled:opacity-50 transition-all duration-200 appearance-none bg-white"
          >
            <option value="">Seleccionar departamento...</option>
            <option v-for="depto in departamentos" :key="depto.depa_id || depto.id" :value="depto">
              {{ depto.descripcion || depto.nombre }}
            </option>
          </select>
          <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <span class="text-gray-400">🏢</span>
          </div>
        </div>
        <div v-if="esHOD" class="text-xs text-blue-600 mt-1">
          ✅ Departamento asignado
        </div>
        <div v-if="esSHOD" class="text-xs text-green-600 mt-1">
          🎯 {{ departamentos.length }} departamentos a cargo
        </div>
        <div v-if="esADMIN" class="text-xs text-purple-600 mt-1">
          👑 Modo Administrador
        </div>
      </div>

      <!-- Empleado -->
      <div v-if="mostrarSelectorEmpleado" class="col-span-1">
        <label class="block text-xs font-medium text-gray-700 mb-1">
          <span v-if="esSTAFF">👤 Empleado</span>
          <span v-else>Trabajador</span>
        </label>
        <div class="relative">
          <select 
            v-model="empleadoSeleccionado"
            :disabled="cargandoEmpleados || esSTAFF || !hayEmpleadosCargados"
            @change="onEmpleadoChange"
            class="h-8 w-full text-xs py-1 px-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 disabled:opacity-50 transition-all duration-200 appearance-none bg-white"
          >
            <option :value="null">Seleccionar empleado...</option>
            <option v-for="emp in empleados" :key="emp.empl_id" :value="emp">
              {{ emp.nombre_completo }} - {{ emp.cedula }}
            </option>
          </select>
          <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <span class="text-gray-400">👤</span>
          </div>
        </div>
        <div v-if="cargandoEmpleados" class="text-xs text-blue-600 mt-1">
          🔄 Cargando empleados...
        </div>
        <div v-else-if="esSTAFF" class="text-xs text-blue-600 mt-1">
          ✅ Visualizando sus datos
        </div>
        <div v-else-if="!hayEmpleadosCargados && tipoReporte === 'trabajador'" class="text-xs text-orange-600 mt-1">
          ⚠️ Selecciona un departamento primero
        </div>
        <div v-else-if="hayEmpleadosCargados" class="text-xs text-green-600 mt-1">
          ✅ {{ empleados.length }} empleado(s) cargado(s)
        </div>
      </div>

      <!-- Fecha de Inicio -->
      <div class="col-span-1">
        <label class="block text-xs font-medium text-gray-700 mb-1">Fecha de Inicio</label>
        <div class="relative">
          <input
            type="date"
            v-model="fechaInicio"
            class="h-8 w-full px-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-200 appearance-none bg-white"
          />
          <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <span class="text-gray-400">📅</span>
          </div>
        </div>
      </div>

      <!-- Fecha de Fin -->
      <div class="col-span-1">
        <label class="block text-xs font-medium text-gray-700 mb-1">Fecha de Fin</label>
        <div class="relative">
          <input
            type="date"
            v-model="fechaFin"
            class="h-8 w-full px-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-200 appearance-none bg-white"
          />
          <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <span class="text-gray-400">📅</span>
          </div>
        </div>
      </div>

      <!-- Botón Generar Reporte -->
      <div class="col-span-1">
        <div class="mb-2 pb-4"></div>
        <button
          @click="generarReporteAtrasos"
          :disabled="!filtrosValidos || generandoReporte"
          class="h-8 w-full bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
        >
          <span v-if="generandoReporte" class="flex items-center">
            <div class="loader-spinner-small mr-2"></div>Generando...
          </span>
          <span v-else class="flex items-center">⏰ Generar Reporte</span>
        </button>
      </div>

      <div class="col-span-full text-xs text-gray-600 pt-1 border-t border-gray-300 text-end"> 
        Período Seleccionado | Del {{ formatFechaParaPeriodo(fechaInicio) }} al {{ formatFechaParaPeriodo(fechaFin) }}
        <span class="text-blue-600 font-semibold">({{ diasPeriodo }} días)</span>
      </div>
    </div>

    <!-- Contenido principal para reporte por departamento -->
    <div v-if="datosReporte && (tipoReporte === 'departamento' || esHOD || esSHOD)" class="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4 min-h-0">
      <!-- Columna 1: Resumen general del departamento -->
      <div v-if="datosReporte.resumen_general" class="bg-white rounded-lg shadow-md p-4 overflow-hidden">
        <h2 class="text-sm font-semibold text-gray-800 mb-4">📈 Resumen del Departamento</h2>
        
        <div class="space-y-3">
          <div class="bg-red-50 p-3 rounded-lg border border-red-200">
            <div class="flex items-center justify-between">
              <span class="text-red-700 font-medium">Total Empleados</span>
              <span class="text-red-900 font-bold text-xl">{{ datosReporte.resumen_general.total_empleados }}</span>
            </div>
          </div>

          <div class="bg-orange-50 p-3 rounded-lg border border-orange-200">
            <div class="flex items-center justify-between">
              <span class="text-orange-700 font-medium">Empleados con Atrasos</span>
              <span class="text-orange-900 font-bold text-xl">
                {{ datosReporte.resumen_general.empleados_con_atrasos }}
                <span class="text-sm font-normal">({{ datosReporte.resumen_general.porcentaje_empleados_con_atrasos }}%)</span>
              </span>
            </div>
          </div>

          <div class="bg-purple-50 p-3 rounded-lg border border-purple-200">
            <div class="flex items-center justify-between">
              <span class="text-purple-700 font-medium">Total Atrasos</span>
              <span class="text-purple-900 font-bold text-xl">{{ datosReporte.resumen_general.total_atrasos_formateado }}</span>
            </div>
          </div>

          <div class="bg-blue-50 p-3 rounded-lg border border-blue-200">
            <div class="flex items-center justify-between">
              <span class="text-blue-700 font-medium">Promedio Atrasos/Empleado</span>
              <span class="text-blue-900 font-bold text-xl">{{ datosReporte.resumen_general.promedio_atraso_formateado }}</span>
            </div>
          </div>

          <div class="bg-green-50 p-3 rounded-lg border border-green-200">
            <div class="flex items-center justify-between">
              <span class="text-green-700 font-medium">Empleados sin Atrasos</span>
              <span class="text-green-900 font-bold text-xl">{{ datosReporte.resumen_general.empleados_sin_atrasos }}</span>
            </div>
          </div>

          <div class="bg-gray-50 p-3 rounded-lg border border-gray-200">
            <div class="flex items-center justify-between">
              <span class="text-gray-700 font-medium">Días del Período</span>
              <span class="text-gray-900 font-bold text-xl">{{ datosReporte.periodo?.dias_totales }}</span>
            </div>
          </div>
        </div>

        <!-- Botón Exportar PDF -->
        <button
          @click="exportarPDF"
          :disabled="generandoPDF"
          class="w-full mt-4 p-3 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
        >
          <span v-if="generandoPDF" class="flex items-center">
            <div class="loader-spinner-small mr-2"></div>
            Generando PDF...
          </span>
          <span v-else class="flex items-center">
            📄 Exportar PDF
          </span>
        </button>
      </div>

      <!-- Columna 2-4: Detalle de empleados con atrasos -->
      <div v-if="datosReporte.detalle_por_empleado" class="lg:col-span-3 bg-white rounded-lg shadow-md p-4 overflow-hidden">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-sm font-semibold text-gray-800">
            👥 Empleados con Atrasos
            <span class="text-sm font-normal text-gray-500 ml-2">
              ({{ datosReporte.detalle_por_empleado.length }} empleados)
            </span>
          </h2>

          <div class="relative w-64">
            <input
              v-model="filtroEmpleados"
              placeholder="Buscar empleado..."
              class="w-full p-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
            />
            <div class="absolute left-3 top-2.5 text-gray-400">
              🔍
            </div>
          </div>
        </div>

        <div class="overflow-y-auto">
          <div class="overflow-x-auto">
            <table class="min-w-full text-sm">
              <thead class="bg-gray-100 sticky top-0 z-10">
                <tr>
                  <th class="p-3 text-left font-semibold text-gray-700">Empleado</th>
                  <th class="p-3 text-center font-semibold text-gray-700">Total Atrasos</th>
                  <th class="p-3 text-center font-semibold text-gray-700">Días con Atraso</th>
                  <th class="p-3 text-center font-semibold text-gray-700">Días Trabajados</th>
                  <th class="p-3 text-center font-semibold text-gray-700">% Días con Atraso</th>
                  <th class="p-3 text-center font-semibold text-gray-700">Gravedad</th>
                  <th class="p-3 text-center font-semibold text-gray-700">Cargo</th>
                </tr>
              </thead>
              <tbody>
                <tr 
                  v-for="empleado in empleadosFiltrados" 
                  :key="empleado.empleado_id"
                  class="border-b hover:bg-gray-50 transition-colors duration-150"
                >
                  <td class="p-3">
                    <div class="flex items-center">
                      <div class="bg-yellow-100 p-2 rounded-full mr-3">
                        <span class="text-yellow-600">⏰</span>
                      </div>
                      <div>
                        <div class="font-medium text-gray-900">{{ empleado.nombre_completo }}</div>
                        <div class="text-xs text-gray-400">ID: {{ empleado.cedula }}</div>
                      </div>
                    </div>
                  </td>
                  
                  <td class="p-3 text-center">
                    <span class="text-yellow-600 font-bold text-sm">{{ empleado.total_atrasos_formateado }}</span>
                  </td>
                  
                  <td class="p-3 text-center">
                    <span class="text-orange-600">{{ empleado.dias_con_atraso }}</span>
                  </td>
                  
                  <td class="p-3 text-center font-mono">
                    <span class="text-blue-600">{{ empleado.dias_trabajados }}</span>
                  </td>
                  
                  <td class="p-3 text-center">
                    <span :class="{
                      'text-green-600': empleado.porcentaje_atraso <= 5,
                      'text-yellow-600': empleado.porcentaje_atraso > 5 && empleado.porcentaje_atraso <= 15,
                      'text-orange-600': empleado.porcentaje_atraso > 15 && empleado.porcentaje_atraso <= 30,
                      'text-red-600': empleado.porcentaje_atraso > 30
                    }" class="font-bold">
                      {{ empleado.porcentaje_atraso }}%
                    </span>
                  </td>
                  
                  <td class="p-3 text-center">
                    <span :class="{
                      'bg-green-100 text-green-800': empleado.gravedad === 'LEVE',
                      'bg-yellow-100 text-yellow-800': empleado.gravedad === 'MODERADO',
                      'bg-orange-100 text-orange-800': empleado.gravedad === 'GRAVE',
                      'bg-red-100 text-red-800': empleado.gravedad === 'MUY GRAVE',
                      'bg-gray-100 text-gray-800': empleado.gravedad?.includes('SIN')
                    }" class="px-2 py-1 text-xs rounded-full font-medium">
                      {{ empleado.gravedad }}
                    </span>
                  </td>
                  
                  <td class="p-3 text-center text-sm text-gray-600">
                    {{ empleado.cargo || 'Sin especificar' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div v-if="empleadosFiltrados.length === 0" class="text-center py-8 text-gray-400">
            <div class="text-4xl mb-2">🎉</div>
            <p>¡No hay empleados con atrasos en este período!</p>
            <p class="text-sm">Todos los empleados han cumplido con su horario de entrada</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Contenido principal para reporte por trabajador -->
    <div v-if="datosReporte && (tipoReporte === 'trabajador' || esSTAFF)" class="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4 min-h-0">
      <!-- Columna 1: Resumen individual -->
      <div class="bg-white rounded-lg shadow-md p-4 overflow-hidden">
        <h2 class="text-sm font-semibold text-gray-800 mb-4">⏰ Resumen Individual de Atrasos</h2>
        
        <div class="space-y-3">
          <div class="grid grid-cols-3 gap-2">
            <div class="text-center bg-red-50 border border-red-200 rounded-md">
              <span class="text-xs text-red-700 font-medium">Total Atrasos</span><br>
              <span class="text-sm text-red-900 font-bold">{{ datosReporte.resumen_atrasos.total_atrasos_formateado }}</span>
            </div>
            <div class="text-center bg-orange-50 border border-orange-200 rounded-md">
              <span class="text-xs text-orange-700 font-medium">Días con Atraso</span><br>
              <span class="text-sm text-orange-900 font-bold">{{ datosReporte.resumen_atrasos.dias_con_atraso }}</span>
            </div>
            <div class="text-center bg-blue-50 border border-blue-200 rounded-md">
              <span class="text-xs text-blue-700 font-medium">Días Trabajados</span><br>
              <span class="text-sm text-blue-900 font-bold">{{ datosReporte.resumen_atrasos.dias_trabajados }}</span>
            </div>
            <div class="text-center bg-purple-50 border border-purple-200 rounded-md">
              <span class="text-xs text-purple-700 font-medium">% Días con Atraso</span><br>
              <span class="text-sm text-purple-900 font-bold">{{ datosReporte.resumen_atrasos.porcentaje_dias_con_atraso }}%</span>
            </div>
            <div class="text-center bg-gray-50 border border-gray-200 rounded-md">
              <span class="text-xs text-gray-700 font-medium">Días del Período</span><br>
              <span class="text-sm text-gray-900 font-bold">{{ datosReporte.periodo.dias_periodo }}</span>
            </div>
            <div class="text-center bg-yellow-50 border border-yellow-200 rounded-md">
              <span class="text-xs text-yellow-700 font-medium">Gravedad</span><br>
              <span :class="{
                'text-green-600': datosReporte.resumen_atrasos.porcentaje_dias_con_atraso <= 5,
                'text-yellow-600': datosReporte.resumen_atrasos.porcentaje_dias_con_atraso > 5 && datosReporte.resumen_atrasos.porcentaje_dias_con_atraso <= 15,
                'text-orange-600': datosReporte.resumen_atrasos.porcentaje_dias_con_atraso > 15 && datosReporte.resumen_atrasos.porcentaje_dias_con_atraso <= 30,
                'text-red-600': datosReporte.resumen_atrasos.porcentaje_dias_con_atraso > 30
              }" class="font-bold text-sm">
                {{ clasificarGravedadIndividual(datosReporte.resumen_atrasos.porcentaje_dias_con_atraso) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Botón Exportar PDF -->
        <button
          @click="exportarPDF"
          :disabled="generandoPDF"
          class="w-full mt-4 p-3 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
        >
          <span v-if="generandoPDF" class="flex items-center">
            <div class="loader-spinner-small mr-2"></div>
            Generando PDF...
          </span>
          <span v-else class="flex items-center">
            📄 Exportar PDF
          </span>
        </button>
      </div>

      <!-- Columna 2-4: Detalle de atrasos del trabajador -->
      <div class="lg:col-span-3 bg-white rounded-lg shadow-md p-4 overflow-hidden">
        <div class="grid grid-cols-1 xl:grid-cols-2 gap-6 h-full">
          
          <!-- 📅 Columna izquierda: Atrasos por Mes -->
          <div class="flex flex-col">
            <h2 class="text-sm font-semibold text-gray-800 mb-4">📅 Atrasos por Mes</h2>
            
            <div class="grid grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-3 gap-3">
              <div 
                v-for="(mes, key) in datosReporte.atrasos_por_mes" 
                :key="key"
                class="bg-gradient-to-br from-yellow-50 to-orange-50 p-2 rounded-lg border border-yellow-200 hover:shadow-md transition-all duration-200 hover:scale-105 cursor-pointer"
              >
                <div class="flex items-center justify-between gap-2">
                  <div class="flex text-sm font-semibold">{{ mes.mes }}</div>
                  <div class="border border-yellow-300 rounded-md px-1 bg-yellow-500 text-white">
                    {{ mes.total_atrasos_formateado }}
                  </div>
                </div>
                <div class="text-xs text-gray-600 mt-1">
                  {{ mes.dias_con_atraso }} día(s) con atraso
                </div>
              </div>
            </div>

            <div v-if="Object.keys(datosReporte.atrasos_por_mes || {}).length === 0" 
                class="text-center py-8 text-gray-400 col-span-full">
              <div class="text-4xl mb-2">🎉</div>
              <p>No hay atrasos registrados por mes</p>
            </div>
          </div>

          <!-- 📋 Columna derecha: Resumen de Salidas Anticipadas -->
          <div class="flex flex-col">
            <h2 class="text-sm font-semibold text-gray-800 mb-4">🏃 Salidas Anticipadas por Mes</h2>
            
            <div class="grid grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-3 gap-3">
              <div 
                v-for="(mes, key) in datosReporte.salidas_por_mes" 
                :key="key"
                class="bg-gradient-to-br from-blue-50 to-cyan-50 p-2 rounded-lg border border-blue-200 hover:shadow-md transition-all duration-200 hover:scale-105 cursor-pointer"
              >
                <div class="flex items-center justify-between gap-2">
                  <div class="flex text-sm font-semibold">{{ mes.mes }}</div>
                  <div class="border border-blue-300 rounded-md px-1 bg-blue-500 text-white">
                    {{ mes.total_salidas_formateado }}
                  </div>
                </div>
                <div class="text-xs text-gray-600 mt-1">
                  {{ mes.dias_con_salida }} día(s) con salida anticipada
                </div>
              </div>
            </div>

            <div v-if="Object.keys(datosReporte.salidas_por_mes || {}).length === 0" 
                class="text-center py-8 text-gray-400 col-span-full">
              <div class="text-4xl mb-2">🎉</div>
              <p>No hay salidas anticipadas registradas por mes</p>
            </div>
          </div>
        </div>

        <!-- Detalle diario de atrasos -->
        <div class="mt-6">
          <h2 class="text-sm font-semibold text-gray-800 mb-4">📋 Detalle Diario de Atrasos</h2>
          <div class="overflow-x-auto max-h-64 overflow-y-auto">
            <table class="min-w-full text-sm">
              <thead class="bg-gray-100 sticky top-0 z-10">
                <tr>
                  <th class="p-2 text-left">Fecha</th>
                  <th class="p-2 text-left">Día</th>
                  <th class="p-2 text-left">Código</th>
                  <th class="p-2 text-left">Hora Planif.</th>
                  <th class="p-2 text-left">Hora Real</th>
                  <th class="p-2 text-left">Atraso</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="atraso in datosReporte.detalle_atrasos" :key="atraso.fecha" class="border-b hover:bg-gray-50">
                  <td class="p-2">{{ formatFecha(atraso.fecha) }}</td>
                  <td class="p-2">{{ atraso.dia_semana }}</td>
                  <td class="p-2">{{ atraso.codigo_horario }}</td>
                  <td class="p-2">{{ atraso.hora_entrada_planificada?.slice(0,5) || '-' }}</td>
                  <td class="p-2">{{ atraso.hora_entrada_real?.slice(0,5) || '-' }}</td>
                  <td class="p-2 text-red-600 font-medium">{{ atraso.atraso_formateado }}</td>
                </tr>
                <tr v-if="datosReporte.detalle_atrasos?.length === 0">
                  <td colspan="6" class="p-4 text-center text-gray-400">No hay atrasos registrados en el período</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Detalle diario de salidas anticipadas -->
        <div class="mt-6">
          <h2 class="text-sm font-semibold text-gray-800 mb-4">🏃 Detalle Diario de Salidas Anticipadas</h2>
          <div class="overflow-x-auto max-h-64 overflow-y-auto">
            <table class="min-w-full text-sm">
              <thead class="bg-gray-100 sticky top-0 z-10">
                <tr>
                  <th class="p-2 text-left">Fecha</th>
                  <th class="p-2 text-left">Día</th>
                  <th class="p-2 text-left">Código</th>
                  <th class="p-2 text-left">Hora Planif.</th>
                  <th class="p-2 text-left">Hora Real</th>
                  <th class="p-2 text-left">Salida Antes</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="salida in datosReporte.detalle_salidas" :key="salida.fecha" class="border-b hover:bg-gray-50">
                  <td class="p-2">{{ formatFecha(salida.fecha) }}</td>
                  <td class="p-2">{{ salida.dia_semana }}</td>
                  <td class="p-2">{{ salida.codigo_horario }}</td>
                  <td class="p-2">{{ salida.hora_salida_planificada?.slice(0,5) || '-' }}</td>
                  <td class="p-2">{{ salida.hora_salida_real?.slice(0,5) || '-' }}</td>
                  <td class="p-2 text-blue-600 font-medium">{{ salida.salida_formateado }}</td>
                </tr>
                <tr v-if="datosReporte.detalle_salidas?.length === 0">
                  <td colspan="6" class="p-4 text-center text-gray-400">No hay salidas anticipadas registradas en el período</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Mensaje cuando no hay datos de reporte -->
    <div v-if="datosReporte && !datosReporte.resumen_general && !datosReporte.resumen_atrasos" class="flex-1 flex items-center justify-center">
      <div class="text-center text-gray-400">
        <div class="text-6xl mb-4">⏰</div>
        <h3 class="text-xl font-semibold text-gray-600 mb-2">Datos del Reporte</h3>
        <p class="text-gray-500">El reporte se generó pero no contiene datos para mostrar</p>
        <p class="text-sm text-gray-400 mt-2">Estructura recibida: {{ Object.keys(datosReporte) }}</p>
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
const tipoReporte = ref('departamento')
const fechaInicio = ref('')
const fechaFin = ref('')
const filtroEmpleados = ref('')
const datosReporte = ref(null)
const generandoReporte = ref(false)
const generandoPDF = ref(false)
const cargandoDepartamentos = ref(false)
const cargandoEmpleados = ref(false)
const cargandoGlobal = ref(false)
const debugMode = ref(true)

// Computed properties
const usuario = computed(() => getUserData())

// ✅ SISTEMA DE ROLES BASADO EN codigo_jde
const esADMIN = computed(() => usuario.value.codigo_jde === 1666)
const esSHOD = computed(() => usuario.value.codigo_jde === 1000)
const esHOD = computed(() => usuario.value.codigo_jde === 1001)
const esSTAFF = computed(() => !usuario.value.codigo_jde || (usuario.value.codigo_jde !== 1666 && usuario.value.codigo_jde !== 1000 && usuario.value.codigo_jde !== 1001))

const mostrarSelectorDepartamento = computed(() => {
  return esADMIN.value || esSHOD.value || esHOD.value
})

const mostrarSelectorEmpleado = computed(() => {
  return tipoReporte.value === 'trabajador' || esSTAFF.value
})

const hayEmpleadosCargados = computed(() => {
  return empleados.value && empleados.value.length > 0
})

const filtrosValidos = computed(() => { 
  if (esSTAFF.value) {
    return fechaInicio.value && fechaFin.value
  } else if (esHOD.value) {
    return fechaInicio.value && fechaFin.value && departamentoSeleccionado.value
  } else if (esSHOD.value) {
    if (tipoReporte.value === 'departamento') {
      return fechaInicio.value && fechaFin.value && departamentoSeleccionado.value
    } else {
      return fechaInicio.value && fechaFin.value && departamentoSeleccionado.value && empleadoSeleccionado.value
    }
  } else if (esADMIN.value) {
    if (tipoReporte.value === 'departamento') {
      return fechaInicio.value && fechaFin.value && departamentoSeleccionado.value
    } else {
      return fechaInicio.value && fechaFin.value && departamentoSeleccionado.value && empleadoSeleccionado.value
    }
  }
  return false
})

const diasPeriodo = computed(() => {
  if (!fechaInicio.value || !fechaFin.value) return 0
  const start = parseFechaLocal(fechaInicio.value)
  const end = parseFechaLocal(fechaFin.value)
  const diffTime = Math.abs(end - start)
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
})

const empleadosFiltrados = computed(() => {
  if (!datosReporte.value?.detalle_por_empleado) return []
  if (!filtroEmpleados.value) return datosReporte.value.detalle_por_empleado
  
  const termino = filtroEmpleados.value.toLowerCase()
  return datosReporte.value.detalle_por_empleado.filter(emp => 
    emp.nombre_completo?.toLowerCase().includes(termino) ||
    emp.cedula?.includes(termino)
  )
})

// Funciones auxiliares
const obtenerDepaId = (departamento) => {
  if (!departamento) return null
  return departamento.depa_id || departamento.id
}

const parseFechaLocal = (fechaStr) => {
  if (!fechaStr) return null
  const [anio, mes, dia] = fechaStr.split('-').map(Number)
  return new Date(anio, mes - 1, dia)
}

const formatFecha = (fechaStr) => {
  if (!fechaStr) return ''
  try {
    if (fechaStr.includes('T')) {
      const fecha = new Date(fechaStr)
      if (isNaN(fecha.getTime())) return fechaStr
      const dia = fecha.getDate().toString().padStart(2, '0')
      const mes = (fecha.getMonth() + 1).toString().padStart(2, '0')
      const anio = fecha.getFullYear()
      return `${dia}/${mes}/${anio}`
    } else {
      const [anio, mes, dia] = fechaStr.split('-')
      return `${dia}/${mes}/${anio}`
    }
  } catch {
    return fechaStr
  }
}

const formatFechaParaPeriodo = (fechaStr) => {
  if (!fechaStr) return ''
  const fecha = parseFechaLocal(fechaStr)
  if (!fecha || isNaN(fecha.getTime())) return fechaStr
  const dia = fecha.getDate().toString().padStart(2, '0')
  const mes = (fecha.getMonth() + 1).toString().padStart(2, '0')
  const anio = fecha.getFullYear()
  return `${dia}/${mes}/${anio}`
}

const clasificarGravedadIndividual = (porcentaje) => {
  if (porcentaje <= 5) return 'LEVE'
  if (porcentaje <= 15) return 'MODERADO'
  if (porcentaje <= 30) return 'GRAVE'
  return 'MUY GRAVE'
}

const mostrarAlerta = (titulo, mensaje, tipo = 'success') => {
  Swal.fire({
    title: titulo,
    text: mensaje,
    icon: tipo,
    confirmButtonText: 'Aceptar',
    confirmButtonColor: '#EAB308',
    timer: tipo === 'success' ? 3000 : undefined,
    timerProgressBar: tipo === 'success',
  })
}

// Cargar departamentos
const cargarDepartamentos = async () => {
  cargandoDepartamentos.value = true
  try {   
    if (esADMIN.value) {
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
        }
      }
    } else if (esSHOD.value) {
      const response = await departamentosAPI.getDepartamentosHijos(usuario.value.depa_id)
      departamentos.value = response.data
    } else if (esHOD.value) {
      const response = await departamentosAPI.getDepartamentosPorRol('HOD', usuario.value.depa_id)
      departamentos.value = response.data
      if (departamentos.value.length > 0) {
        departamentoSeleccionado.value = departamentos.value[0]
      }
    }
  } catch (error) {
    mostrarAlerta('Error', 'No se pudieron cargar los departamentos', 'error')
  } finally {
    cargandoDepartamentos.value = false
  }
}

// Cargar empleados
const cargarEmpleados = async () => {
  if (esSTAFF.value) {
    // STAFF carga sus datos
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
      response = await empleadosAPI.getEmpleados({ empl_id: usuario.value.empl_id })
    } else if (esADMIN.value) {
      response = await empleadosAPI.getEmpleadosPorDepartamento(depaId)
    } else if (esSHOD.value) {
      response = await empleadosAPI.getEmpleadosPorJerarquia(depaId)
    } else if (esHOD.value) {
      response = await empleadosAPI.getEmpleadosPorDepartamento(depaId)
    }

    if (response && response.data) {
      empleados.value = response.data
      if (empleados.value.length > 0 && (tipoReporte.value === 'trabajador' || esSTAFF.value)) {
        empleadoSeleccionado.value = empleados.value[0]
      }
    }
  } catch (error) {
    mostrarAlerta('Error', 'No se pudieron cargar los empleados', 'error')
  } finally {
    cargandoEmpleados.value = false
  }
}

// Exportar PDF
const exportarPDF = async () => {
  if (!datosReporte.value) {
    mostrarAlerta('Error', 'No hay datos de reporte para exportar', 'error')
    return
  }

  const depaId = obtenerDepaId(departamentoSeleccionado.value)
  
  if (tipoReporte.value === 'departamento' && !depaId && !esSTAFF.value) {
    mostrarAlerta('Error', 'No se pudo obtener el ID del departamento para exportar', 'error')
    return
  }
  
  if (tipoReporte.value === 'trabajador' && !empleadoSeleccionado.value) {
    mostrarAlerta('Error', 'No se pudo obtener el empleado para exportar', 'error')
    return
  }

  generandoPDF.value = true
  cargandoGlobal.value = true
  
  try {
    const params = {
      fecha_inicio: fechaInicio.value,
      fecha_fin: fechaFin.value,
      tipo_reporte: tipoReporte.value
    }
    
    if (tipoReporte.value === 'departamento' || esHOD.value || esSHOD.value) {
      params.depa_id = depaId
    } else {
      params.cedula = empleadoSeleccionado.value.cedula
    }

    if (esSHOD.value) {
      params.modo_shod = true
      params.depa_padre_id = usuario.value.depa_id
    } else if (esADMIN.value) {
      params.modo_admin = true
    }

    const response = await apiLocal.get('/generar-reporte-atrasos-pdf-individual/', { 
      params,
      responseType: 'blob'
    })

    const blob = new Blob([response.data], { type: 'application/pdf' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    
    let nombreArchivo = `atrasos_`
    if (tipoReporte.value === 'departamento' || esHOD.value || esSHOD.value) {
      const deptoNombre = departamentoSeleccionado.value?.descripcion || 
                         departamentoSeleccionado.value?.nombre || 
                         'departamento'
      nombreArchivo += `${deptoNombre.replace(/[^a-zA-Z0-9]/g, '_')}`
    } else {
      nombreArchivo += `${empleadoSeleccionado.value.nombre_completo.replace(/[^a-zA-Z0-9]/g, '_')}`
    }
    nombreArchivo += `_${fechaInicio.value}_a_${fechaFin.value}.pdf`
    
    link.setAttribute('download', nombreArchivo)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)

    mostrarAlerta('¡Éxito!', 'PDF generado y descargado exitosamente')
    
  } catch (error) {
    let mensajeError = 'No se pudo generar el PDF'
    if (error.response?.status === 404) {
      mensajeError = 'El endpoint de PDF no está disponible. Contacte al administrador.'
    } else if (error.response?.data) {
      try {
        const errorText = await new Response(error.response.data).text()
        const errorData = JSON.parse(errorText)
        mensajeError = errorData.detail || errorData.message || mensajeError
      } catch {
        mensajeError = error.response.data.detail || error.response.data.message || mensajeError
      }
    }
    mostrarAlerta('Error', mensajeError, 'error')
  } finally {
    generandoPDF.value = false
    cargandoGlobal.value = false
  }
}

// Generar reporte de atrasos
const generarReporteAtrasos = async () => {
  if (!filtrosValidos.value) {
    mostrarAlerta('Faltan datos', 'Por favor, complete todos los filtros', 'warning')
    return
  }

  const depaId = obtenerDepaId(departamentoSeleccionado.value)
  
  if (tipoReporte.value === 'departamento' && !depaId && !esSTAFF.value) {
    mostrarAlerta('Error', 'No se pudo obtener el ID del departamento seleccionado', 'error')
    return
  }
  
  if (tipoReporte.value === 'trabajador' && !empleadoSeleccionado.value) {
    mostrarAlerta('Error', 'Debe seleccionar un empleado', 'error')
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
    let endpoint = ''
    let params = {
      fecha_inicio: fechaInicio.value,
      fecha_fin: fechaFin.value
    }

    if (tipoReporte.value === 'departamento' || esHOD.value || esSHOD.value) {
      endpoint = '/resumen-atrasos-departamento/'
      params.depa_id = depaId
    } else {
      endpoint = '/reporte-atrasos-individual/'
      params.cedula = empleadoSeleccionado.value.cedula
    }

    if (esSHOD.value) {
      params.modo_shod = true
      params.depa_padre_id = usuario.value.depa_id
    } else if (esADMIN.value) {
      params.modo_admin = true
    }

    const response = await apiLocal.get(endpoint, { params })
    
    if (response.data) {
      datosReporte.value = response.data
      mostrarAlerta('¡Reporte generado!', 'Reporte de atrasos generado correctamente.')
    } else {
      throw new Error('Error en la respuesta del servidor')
    }
    
  } catch (error) {
    const mensajeError = error.response?.data?.detail || error.response?.data?.message || error.message
    mostrarAlerta('Error', `No se pudo generar el reporte: ${mensajeError}`, 'error')
  } finally {
    generandoReporte.value = false
    cargandoGlobal.value = false
  }
}

// Event handlers
const onEmpleadoChange = () => {
  datosReporte.value = null
}

const onDepartamentoChange = () => {
  datosReporte.value = null
  if (departamentoSeleccionado.value && (tipoReporte.value === 'trabajador' || esADMIN.value || esSHOD.value || esHOD.value)) {
    cargarEmpleados()
  }
}

const inicializarFechas = () => {
  const hoy = new Date()
  const primerDiaMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1)
  const ultimoDiaMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0)
  
  fechaInicio.value = primerDiaMes.toISOString().split('T')[0]
  fechaFin.value = ultimoDiaMes.toISOString().split('T')[0]
}

// Watchers
watch(() => usuario.value, (nuevoUsuario) => {
  if (nuevoUsuario.empl_id) {     
    if (esSTAFF.value) {
      tipoReporte.value = 'trabajador'
      cargarEmpleados()
    } else if (esHOD.value || esSHOD.value || esADMIN.value) {
      tipoReporte.value = 'departamento'
      cargarDepartamentos()
    }
  }
}, { immediate: true })

onMounted(() => {
  inicializarFechas()
})
</script>

<style scoped>
.loader-spinner-small {
  width: 16px;
  height: 16px;
  border: 2px solid #ffffff;
  border-bottom-color: transparent;
  border-radius: 50%;
  display: inline-block;
  animation: rotation 1s linear infinite;
}

.loader-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #EAB308;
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
</style>