<!-- src/components/Talento/Main/FaltasReporte.vue  -->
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
        <label class="block text-xs font-medium text-gray-700 mb-1">Tipo de Reporte xxxx </label>
        <div class="relative">
          <select 
            v-model="tipoReporte"
            class="h-8 w-full text-sm py-0 px-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200 appearance-none bg-white">
            <!-- <option value="departamento">Por Departamento</option> -->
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
            class="h-8 w-full text-xs py-0 px-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 disabled:opacity-50 transition-all duration-200 appearance-none bg-white"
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
          <span v-else>Servidor/Trabajador</span>
        </label>
        <div class="relative">
          <select 
            v-model="empleadoSeleccionado"
            :disabled="cargandoEmpleados || esSTAFF || !hayEmpleadosCargados"
            @change="onEmpleadoChange"
            class="h-8 w-full text-xs py-1 px-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 disabled:opacity-50 transition-all duration-200 appearance-none bg-white"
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
        <label for="fecha-inicio" class="block text-xs font-medium text-gray-700 mb-1">Fecha de Inicio</label>
        <div class="relative">
          <input
            type="date"
            v-model="fechaInicio"
            class="h-8 w-full px-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200 appearance-none bg-white"
          />
          <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <span class="text-gray-400">📅</span>
          </div>
        </div>
      </div>

      <!-- Fecha de Fin -->
      <div class="col-span-1">
        <label for="fecha-fin" class="block text-xs font-medium text-gray-700 mb-1">Fecha de Fin</label>
        <div class="relative">
          <input
            type="date"
            v-model="fechaFin"
            class="h-8 w-full px-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200 appearance-none bg-white"
          />
          <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <span class="text-gray-400">📅</span>
          </div>
        </div>
      </div>

      <!-- OPCIÓN 1: Versión mejorada con toggle más claro -->
      <div class="col-span-1">
        <label class="block text-xs font-medium text-gray-700">🔔Timbres ({{ modoMinimoTimbresText }})</label>
        <div class="flex items-start space-x-3 bg-gray-50 pt-1 ounded-lg">          
          <!-- Toggle switch profesional -->
          <button
            type="button"
            @click="toggleModoTimbres"
            :class="[
              'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2',
              modoMinimoTimbres === 0 ? 'bg-red-600' : 'bg-gray-300'
            ]"
            role="switch"
            :aria-checked="modoMinimoTimbres === 0"
          >
            <span class="sr-only">Modo de timbres mínimos</span>
            <span
              :class="[
                'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out',
                modoMinimoTimbres === 0 ? 'translate-x-5' : 'translate-x-0'
              ]"
            />
          </button>
        </div><span class="text-xs text-gray-600">   {{ modoMinimoTimbresDescripcion }}</span>
      </div>

      <!-- Boton Generar Reporte -->
      <div class="col-span-1">
        <div class="mb-2 pb-4"></div>
        <button
          @click="generarReporteFaltas"
          :disabled="!filtrosValidos || generandoReporte"
          class="h-8 w-full bg-red-500 hover:bg-red-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center">
          <span v-if="generandoReporte" class="flex items-center">
            <div class="loader-spinner-small mr-2"></div>Generando...
          </span>
          <span v-else class="flex items-center">📊 Generar Reporte</span>
        </button>
      </div>

      <!-- <div class="col-span-full text-xs text-gray-600 pt-1 border-t border-gray-300 text-end"> 
        Período Seleccionado | Del {{ formatFechaParaPeriodo(fechaInicio) }} al {{ formatFechaParaPeriodo(fechaFin) }}
        <span class="text-blue-600 font-semibold">({{ diasPeriodo }} días)</span>
      </div> -->

    </div>



    

    <!-- FILA 2 => Contenido principal para reporte por departamento -->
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
                <span class="text-orange-700 font-medium">Empleados con Faltas</span>
                <span class="text-orange-900 font-bold text-xl">
                    {{ datosReporte.resumen_general.empleados_con_faltas }}
                    <span class="text-sm font-normal">({{ datosReporte.resumen_general.porcentaje_empleados_con_faltas }}%)</span>
                </span>
                </div>
            </div>

            <div class="bg-purple-50 p-3 rounded-lg border border-purple-200">
                <div class="flex items-center justify-between">
                <span class="text-purple-700 font-medium">Total Faltas Departamento</span>
                <span class="text-purple-900 font-bold text-xl">{{ datosReporte.resumen_general.total_faltas_departamento }}</span>
                </div>
            </div>

            <div class="bg-blue-50 p-3 rounded-lg border border-blue-200">
                <div class="flex items-center justify-between">
                <span class="text-blue-700 font-medium">Promedio Faltas/Empleado</span>
                <span class="text-blue-900 font-bold text-xl">{{ datosReporte.resumen_general.promedio_faltas_por_empleado?.toFixed(2) }}</span>
                </div>
            </div>

            <div class="bg-green-50 p-3 rounded-lg border border-green-200">
                <div class="flex items-center justify-between">
                <span class="text-green-700 font-medium">Empleados sin Faltas</span>
                <span class="text-green-900 font-bold text-xl">{{ datosReporte.resumen_general.empleados_sin_faltas }}</span>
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
            class="w-full mt-4 p-3 bg-red-500 hover:bg-red-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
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

        <!-- Columna 2-4: Detalle de empleados con faltas -->
        <div v-if="datosReporte.detalle_por_empleado" class="lg:col-span-3 bg-white rounded-lg shadow-md p-4 overflow-hidden">
            <div class="flex items-center justify-between mb-4">
            <h2 class="text-sm font-semibold text-gray-800">
                👥 Empleados con Faltas
                <span class="text-sm font-normal text-gray-500 ml-2">
                ({{ datosReporte.detalle_por_empleado.length }} empleados)
                </span>
            </h2>

            <div class="relative w-64">
                <input
                v-model="filtroEmpleados"
                placeholder="Buscar empleado..."
                class="w-full p-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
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
                    <th class="p-3 text-center font-semibold text-gray-700">Total Faltas</th>
                    <th class="p-3 text-center font-semibold text-gray-700">Días Trabajados</th>
                    <th class="p-3 text-center font-semibold text-gray-700">% Faltas</th>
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
                        <div class="bg-red-100 p-2 rounded-full mr-3">
                            <span class="text-red-600">👤</span>
                        </div>
                        <div>
                            <div class="font-medium text-gray-900">{{ empleado.nombre_completo }}</div>
                            <div class="text-xs text-gray-400">ID: {{ empleado.cedula }}</div>
                        </div>
                        </div>
                    </td>
                    
                    <td class="p-3 text-center">
                        <span class="text-red-600 font-bold text-sm">{{ empleado.total_faltas }}</span>
                    </td>
                    
                    <td class="p-3 text-center font-mono">
                        <span class="text-blue-600">{{ empleado.dias_trabajados }}</span>
                    </td>
                    
                    <td class="p-3 text-center">
                        <span :class="{
                        'text-green-600': empleado.porcentaje_faltas <= 5,
                        'text-yellow-600': empleado.porcentaje_faltas > 5 && empleado.porcentaje_faltas <= 15,
                        'text-orange-600': empleado.porcentaje_faltas > 15 && empleado.porcentaje_faltas <= 30,
                        'text-red-600': empleado.porcentaje_faltas > 30
                        }" class="font-bold">
                        {{ empleado.porcentaje_faltas }}%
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
                <p>¡No hay empleados con faltas en este período!</p>
                <p class="text-sm">Todos los empleados han cumplido con su asistencia</p>
            </div>
            </div>
        </div>

    </div>



    <!-- CONTENIDO PRINCIPAL PARA MOSTRAR EL REPORTE DE FALTAS -->
    <div v-if="datosReporte && (tipoReporte === 'trabajador' || esSTAFF)" class="flex-1 flex-row gap-4 min-h-0 border border-slate-300 rounded-md">
         <!-- DETALLE DE FALTAS =>     -->
        <div class="bg-white border-b border-slate-300 overflow-hidden mb-2">    

            <div class="text-lg font-bold text-gray-800 flex justify-between gap-2 p-4 border-b border-slate-300">
                <span class="text-xl">👤 Resumen Individual</span>  
                <span class="font-medium text-gray-700">Período Seleccionado Desde: {{ formatFechaParaPeriodo(fechaInicio) }} Hasta: {{ formatFechaParaPeriodo(fechaFin) }}</span>
                <span class="ml-2 px-2 py-0.5 font-medium text-gray-700">{{ diasPeriodo }} días</span>  
                <span class="ml-2 px-4 py-0.5 font-medium text-gray-700">{{ empleadoSeleccionado.nombre_completo }}</span>                  
            </div>

            <div class="grid grid-cols-2 md:grid-cols-6 gap-4 p-4 bg-slate-100">
                <div class="bg-white p-4 text-center hover:bg-gray-50 transition-colors border border-slate-300 rounded-md">
                    <p class="text-[10px] uppercase tracking-wider text-blue-500 font-bold mb-1">Jornadas Trabajadas</p>
                    <p class="text-2xl font-black text-blue-900">{{ datosReporte.resumen_faltas.dias_trabajados }}</p>
                </div>

                <div class="bg-white p-4 text-center hover:bg-gray-50 transition-colors border border-slate-300 rounded-md">
                    <p class="text-[10px] uppercase tracking-wider text-orange-500 font-bold mb-1">Días Período</p>
                    <p class="text-2xl font-black text-orange-900">{{ datosReporte.resumen_faltas.dias_periodo }}</p>
                </div>

                <div class="bg-white p-4 text-center hover:bg-gray-50 transition-colors border border-slate-300 rounded-md">
                    <p class="text-[10px] uppercase tracking-wider text-purple-500 font-bold mb-1">% Faltas</p>
                    <p class="text-2xl font-black text-purple-900">{{ datosReporte.resumen_faltas.porcentaje_faltas }}%</p>
                </div>

                <div class="bg-white p-4 text-center hover:bg-gray-50 transition-colors border border-slate-300 rounded-md">
                    <p class="text-[10px] uppercase tracking-wider text-gray-500 font-bold mb-1">Gravedad</p>
                    <span :class="{
                            'bg-green-100 text-green-700': datosReporte.resumen_faltas.porcentaje_faltas <= 5,
                            'bg-yellow-100 text-yellow-700': datosReporte.resumen_faltas.porcentaje_faltas > 5 && datosReporte.resumen_faltas.porcentaje_faltas <= 15,
                            'bg-orange-100 text-orange-700': datosReporte.resumen_faltas.porcentaje_faltas > 15 && datosReporte.resumen_faltas.porcentaje_faltas <= 30,
                            'bg-red-100 text-red-700': datosReporte.resumen_faltas.porcentaje_faltas > 30
                        }" class="px-2 py-1 rounded text-xs font-bold uppercase self-center">
                        {{ clasificarGravedadIndividual(datosReporte.resumen_faltas.porcentaje_faltas) }}
                    </span>
                </div>

                <div class="bg-white p-4 text-center hover:bg-gray-50 transition-colors border border-slate-300 rounded-md bg-red-100">
                    <p class="text-[12px] uppercase tracking-wider text-red-700 font-bold mb-1">Total Faltas</p>
                    <p class="text-2xl font-black text-red-900">{{ datosReporte.resumen_faltas.total_faltas }}</p>
                </div>

                <!-- BOTN PARA EXPORTAR REPORTE PDF -->
                <div class="flex items-center justify-center">
                    <button
                        @click="exportarPDF"
                        :disabled="generandoPDF"
                        class="relative inline-flex items-center justify-center w-full h-full px-6 py-3 overflow-hidden font-bold text-red-600 hover:text-white border border-red-300 transition-all duration-300 rounded-xl group bg-red-100 hover:bg-red-700 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                    >
                        <span class="absolute inset-0 w-full h-full transition duration-300 ease-out opacity-0 bg-gradient-to-br from-white/10 to-transparent group-hover:opacity-100"></span>
                        
                        <div class="relative flex items-center justify-center gap-3">
                            <template v-if="generandoPDF">
                                <svg class="w-8 h-8 text-white animate-spin" fill="none" viewBox="0 0 24 24">
                                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <span class="tracking-wide">Procesando Documento...</span>
                            </template>

                            <template v-else>
                                <div class="p-1.5 bg-white/20 rounded-md group-hover:bg-white/30 transition-colors">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                    </svg>
                                </div>
                                <span class="uppercase text-xs tracking-widest">Descargar Reporte PDF</span>
                            </template>
                        </div>
                    </button>
                </div>

            </div>

        </div>

        <!-- LISTADO DE FALTAS POR MES  -->
        <div class="bg-white flex flex-col h-full">
            <div class="p-4 border-b border-gray-50 flex items-center justify-between bg-gray-50/50 rounded-t-xl">
                <h2 class="text-xs font-bold text-gray-600 uppercase tracking-wider flex items-center gap-2"><span class="text-lg">📅</span> Detalle de Faltas por Mes </h2>
                <span v-if="Object.keys(datosReporte.resumen_faltas.faltas_por_mes).length > 0"  class="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold"> Interactivo </span>
            </div>
            <!-- LISTADO DE FALTAS POR MES PARA ABRIR EL CALENDARIO  -->
            <div class="p-4 overflow-y-auto custom-scrollbar" style="max-height: 500px;">        
                <div v-if="Object.keys(datosReporte.resumen_faltas.faltas_por_mes).length > 0"  class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-10 gap-3">            
                    <div 
                        v-for="(mes, key) in datosReporte.resumen_faltas.faltas_por_mes" 
                        :key="key"
                        @click="abrirPlanificacionParaMes(key)"
                        class="bg-gradient-to-br from-red-50 to-pink-50 p-2 rounded-lg border border-red-200 hover:shadow-md transition-all duration-200 hover:scale-105 cursor-pointer group relative"
                        :title="`Click para planificar ${key}`">
                        <!-- Indicador de click (nuevo) -->
                        <div class="absolute -top-2 -right-2 bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"> 📅 </div>                
                        <div class="flex flex-col   items-center justify-between gap-2">
                            <div class="flex text-sm font-semibold">{{ key }}</div>
                            <div class="border border-red-300 rounded-md px-1 bg-red-600 text-white">{{ mes.total_faltas }} falta{{ mes.total_faltas !== 1 ? 's' : '' }}</div>  
                        </div>
                        <div class="text-xs text-blue-600 font-medium mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">  Click para ver horario</div>
                    </div>
                </div>
                <div v-else class="flex flex-col items-center justify-center py-10 text-center">
                    <div class="w-16 h-16 bg-green-50 text-7xl flex items-center justify-center rounded-full mb-6 pb-6">🎉</div>
                    <p class="text-2xl font-bold text-gray-800">¡Todo al día!</p>
                    <p class="text-xl text-blue-600 font-bold">No se registran faltas en el período actual.</p>
                </div>
            </div>
        </div>

    </div>

    <!-- Mensaje cuando no hay datos de reporte -->
    <div v-if="datosReporte && !datosReporte.resumen_general && !datosReporte.resumen_faltas" class="flex-1 flex items-center justify-center">
        <div class="text-center text-gray-400">
            <div class="text-6xl mb-4">📊</div>
            <h3 class="text-xl font-semibold text-gray-600 mb-2">Datos del Reporte</h3>
            <p class="text-gray-500">El reporte se generó pero no contiene datos para mostrar</p>
            <p class="text-sm text-gray-400 mt-2">Estructura recibida: {{ Object.keys(datosReporte) }}</p>
        </div>
    </div>
  

    <!-- Drawer reutilizable de planificación -->
    <PlanificacionDrawer
      :abierto="mostrarPlanificacion"
      :empleado="datosInicialesPlanificacion.empleado"
      :departamento="datosInicialesPlanificacion.departamento"
      :mes="datosInicialesPlanificacion.mes"
      :tipo-visualizacion="datosInicialesPlanificacion.tipoVisualizacion"
      origen="faltas"
      @cerrar="cerrarPlanificacion"
    />

  </div>
 
</template>

<script setup>
    import { ref, computed, onMounted, watch } from 'vue'
    import { departamentosAPI, empleadosAPI } from '@/services/apiLocal2'
    // import apiV2 from '@/services/apiLocal2'
    import { apiV2, faltasAPI } from '@/services/api'
    import Swal from 'sweetalert2'
    import { usePermissions } from '@/composables/usePermissions'
    import PlanificacionDrawer from '@/components/Talento/Drawer/PlanificacionDrawer.vue'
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
    const modoMinimoTimbres = ref(1)

    const mostrarPlanificacion = ref(false)
    const mesParaPlanificar = ref('')
    const datosInicialesPlanificacion = ref({
    empleado: null,
    departamento: null,
    mes: null,
    tipoVisualizacion: 'trabajador'
    })

    const cerrarPlanificacion = () => {
    mostrarPlanificacion.value = false
    // Limpiar datos es opcional, pero recomendado
    datosInicialesPlanificacion.value = {
        empleado: null,
        departamento: null,
        mes: null,
        tipoVisualizacion: 'trabajador'
    }
    }


    // Computed properties - SISTEMA ACTUALIZADO CON ADMIN 1666
    const usuario = computed(() => getUserData())

    // ✅ SISTEMA DE ROLES BASADO EN codigo_jde
    const esADMIN = computed(() => usuario.value.codigo_jde === 1666)
    const esSHOD = computed(() => usuario.value.codigo_jde === 1000)
    const esHOD = computed(() => usuario.value.codigo_jde === 1001)
    const esSTAFF = computed(() => !usuario.value.codigo_jde || (usuario.value.codigo_jde !== 1666 && usuario.value.codigo_jde !== 1000 && usuario.value.codigo_jde !== 1001))

    const modoMinimoTimbresText = computed(() => { return modoMinimoTimbres.value === 0 ? 'Modo Normal' : 'Modo Estricto'})

    const modoMinimoTimbresDescripcion = computed(() => {
    return modoMinimoTimbres.value === 0 
        ? '✅ 1 timbre para evitar falta' 
        : '❌ 2+ timbres para evitar falta'
    })



    // 141220250747 DRAWER PLANIFICACION
    const abrirPlanificacionParaMes = (mesTexto) => {
    if (!empleadoSeleccionado.value) {
        mostrarAlerta('Empleado requerido', 'Selecciona un empleado primero', 'warning')
        return
    }
    const mesFormateado = convertirMesTextoAFormato(mesTexto)
    datosInicialesPlanificacion.value = {
        empleado: empleadoSeleccionado.value,
        departamento: departamentoSeleccionado.value,
        mes: mesFormateado,
        tipoVisualizacion: 'trabajador'
    }
    mostrarPlanificacion.value = true
    }

    // Función para convertir "ago-2022" a "2022-08"
    // Función mejorada: maneja tanto "ago-2022" como "2022-12"
    const convertirMesTextoAFormato = (mesTexto) => {
    try {
        // Caso 1: Ya está en formato "YYYY-MM" (ej: "2022-12")
        if (/^\d{4}-\d{2}$/.test(mesTexto)) {
        const [año, mes] = mesTexto.split('-')
        const mesNum = parseInt(mes, 10)
        if (mesNum >= 1 && mesNum <= 12) {
            return `${año}-${mes}`
        }
        }

        // Caso 2: Formato "mmm-YYYY" (ej: "ago-2022")
        const [mesStr, añoStr] = mesTexto.split('-')
        if (añoStr && mesStr) {
        const mesesMap = {
            'ene': '01', 'feb': '02', 'mar': '03', 'abr': '04',
            'may': '05', 'jun': '06', 'jul': '07', 'ago': '08',
            'sep': '09', 'oct': '10', 'nov': '11', 'dic': '12'
        }
        const mesNumero = mesesMap[mesStr.toLowerCase()]
        if (mesNumero) {
            return `${añoStr}-${mesNumero}`
        }
        }

        // Si nada funciona, usar mes actual
        throw new Error(`Formato de mes no reconocido: ${mesTexto}`)
    } catch (error) {
        // console.warn('Error convirtiendo mes, usando mes actual:', error)
        const hoy = new Date()
        return `${hoy.getFullYear()}-${(hoy.getMonth() + 1).toString().padStart(2, '0')}`
    }
    }



    // Función auxiliar para obtener mes actual
    const obtenerMesActual = () => {
    const hoy = new Date()
    return `${hoy.getFullYear()}-${(hoy.getMonth() + 1).toString().padStart(2, '0')}`
    }
    // 141220250747 FIN DRAWER PLANIFICACION

    const modoMinimoTimbresIcon = computed(() => {return modoMinimoTimbres.value === 0 ? '🔓' : '🔒'})

    const modoMinimoTimbresBadge = computed(() => {
    return modoMinimoTimbres.value === 0 
        ? 'bg-green-100 text-green-800 border-green-200' 
        : 'bg-yellow-100 text-yellow-800 border-yellow-200'
    })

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

    // ✅ FUNCIONES AUXILIARES
    // Función para alternar el modo
    const toggleModoTimbres = () => {
        modoMinimoTimbres.value = modoMinimoTimbres.value === 0 ? 1 : 0
        
        // Mostrar feedback visual
        const toast = Swal.mixin({
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            didOpen: (toast) => {
            toast.addEventListener('mouseenter', Swal.stopTimer)
            toast.addEventListener('mouseleave', Swal.resumeTimer)
            }
        })
        
        toast.fire({
            icon: modoMinimoTimbres.value === 0 ? 'success' : 'warning',
            title: modoMinimoTimbresText.value,
            text: modoMinimoTimbresDescripcion.value
        })
        
        // Limpiar reporte actual si existe
        if (datosReporte.value) {
            datosReporte.value = null
            mostrarAlerta('Modo cambiado', 'El modo de timbres ha sido cambiado. Por favor, genere el reporte nuevamente.', 'info')
        }
    }

    const obtenerDepaId = (departamento) => {
    if (!departamento) return null
    const depaId = departamento.depa_id || departamento.id
    return depaId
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
        confirmButtonColor: '#EF4444',
        timer: tipo === 'success' ? 3000 : undefined,
        timerProgressBar: tipo === 'success',
    })
    }






    // ============================================================
    // CARGAR DEPARTAMENTOS - VERSIÓN REFACTORIZADA CON apiV2
    // ============================================================

    const cargarDepartamentos = async () => {
    cargandoDepartamentos.value = true
    
    try {
        // ADMIN (codigo_jde === 1666): Puede ver todos los departamentos
        if (esADMIN.value) {
        console.log('👑 ADMIN: Cargando todos los departamentos')
        
        // Intentar diferentes endpoints para ADMIN
        let response = null
        
        try {
            // Primero intentar endpoint general
            response = await apiV2.get('/departamentos/')
            departamentos.value = response.data || []
            
            if (departamentos.value.length === 0) {
            // Si no hay resultados, intentar con parámetros específicos
            response = await apiV2.get('/departamentos/', {
                params: {
                usuario_rol: 'ADMIN',
                usuario_depa_id: usuario.value.depa_id
                }
            })
            departamentos.value = response.data || []
            }
            
            if (departamentos.value.length === 0 && usuario.value.depa_id) {
            // Último intento: obtener jerarquía desde su departamento
            response = await apiV2.get(`/departamentos/jerarquia/${usuario.value.depa_id}`)
            departamentos.value = response.data || []
            }
            
        } catch (error) {
            console.error('❌ ADMIN: Error cargando departamentos:', error)
            departamentos.value = []
        }
        
        console.log(`✅ ADMIN: ${departamentos.value.length} departamentos cargados`)
        }
        
        // SHOD (codigo_jde === 1000): Solo ve departamentos bajo su jerarquía
        else if (esSHOD.value) {
        console.log('🎯 SHOD: Cargando departamentos jerárquicos')
        
        try {
            const response = await apiV2.get(`/departamentos/jerarquia/${usuario.value.depa_id}`)
            departamentos.value = response.data || []
            console.log(`✅ SHOD: ${departamentos.value.length} departamentos a cargo`)
        } catch (error) {
            console.error('❌ SHOD: Error cargando departamentos jerárquicos:', error)
            departamentos.value = []
            mostrarAlerta('Error', 'No se pudieron cargar los departamentos a su cargo', 'error')
        }
        }
        
        // HOD (codigo_jde === 1001): Solo ve su propio departamento
        else if (esHOD.value) {
        console.log('🏢 HOD: Cargando su departamento')
        
        try {
            const response = await apiV2.get('/departamentos/', {
            params: {
                usuario_rol: 'HOD',
                usuario_depa_id: usuario.value.depa_id
            }
            })
            
            departamentos.value = response.data || []
            
            // Auto-seleccionar su departamento
            if (departamentos.value.length > 0) {
            departamentoSeleccionado.value = departamentos.value[0]
            console.log(`✅ HOD: Departamento asignado - ${departamentoSeleccionado.value.descripcion || departamentoSeleccionado.value.nombre}`)
            } else {
            console.warn('⚠️ HOD: No se encontró su departamento')
            mostrarAlerta('Advertencia', 'No se encontró su departamento asignado', 'warning')
            }
        } catch (error) {
            console.error('❌ HOD: Error cargando departamento:', error)
            departamentos.value = []
            mostrarAlerta('Error', 'No se pudo cargar su departamento', 'error')
        }
        }
        
        // STAFF (cualquier otro código): No ve departamentos, solo sus datos
        else {
        console.log('👤 STAFF: No aplica selector de departamentos')
        departamentos.value = []
        departamentoSeleccionado.value = null
        }
        
        // Debug: Mostrar resumen de departamentos cargados
        if (departamentos.value.length > 0) {
        console.log('📋 Departamentos cargados:', departamentos.value.map(d => ({
            id: d.depa_id || d.id,
            nombre: d.descripcion || d.nombre
        })))
        }
        
    } catch (error) {
        console.error('❌ Error general en cargarDepartamentos:', error)
        mostrarAlerta('Error', 'No se pudieron cargar los departamentos. Contacte al administrador.', 'error')
        departamentos.value = []
    } finally {
        cargandoDepartamentos.value = false
    }
    }










    // CORREGIR cargarEmpleados

    const cargarEmpleados = async () => {
    // Verificar si debemos cargar empleados
    if (esSTAFF.value) {
        // STAFF siempre carga sus datos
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
        

        // Auto-seleccionar el primer empleado si es necesario
        if (empleados.value.length > 0) {
            if (tipoReporte.value === 'trabajador' || esSTAFF.value) {
            empleadoSeleccionado.value = empleados.value[0]
            }
        } else {
            
        }
        } else {
        
        }
        
    } catch (error) {    
        mostrarAlerta('Error', 'No se pudieron cargar los empleados', 'error')
    } finally {
        cargandoEmpleados.value = false
        debugEstadoCompleto() // Debug después de cargar
    }
    }



    const exportarPDF = async () => {
    if (!datosReporte.value) {
        mostrarAlerta('Error', 'No hay datos de reporte para exportar', 'error')
        return
    }

    // Obtener el ID del departamento si es necesario
    const depaId = obtenerDepaId(departamentoSeleccionado.value)
    
    // Validar que tenemos los datos necesarios según el tipo de reporte
    if (tipoReporte.value === 'departamento' && !depaId && !esSTAFF.value) {
        mostrarAlerta('Error', 'No se pudo obtener el ID del departamento para exportar', 'error')
        return
    }
    
    if (tipoReporte.value === 'trabajador' && !empleadoSeleccionado.value && !esSTAFF.value) {
        mostrarAlerta('Error', 'No se pudo obtener el empleado para exportar', 'error')
        return
    }

    generandoPDF.value = true
    cargandoGlobal.value = true
    
    try {
        // 🔥 CORRECCIÓN: Usar la baseURL correcta
        // En lugar de construir URL manual, usar apiV2 que ya tiene la baseURL configurada
        const params = {
            fecha_inicio: fechaInicio.value,
            fecha_fin: fechaFin.value,
            tipo_reporte: tipoReporte.value,
            modo_minimo_timbres: modoMinimoTimbres.value,
        }
        
        // Agregar modo_admin para ADMIN
        if (esADMIN.value) {
            params.modo_admin = true
        }
        
        // Agregar parámetros según tipo de reporte
        if (tipoReporte.value === 'departamento' || esHOD.value || esSHOD.value) {
            if (depaId) {
                params.depa_id = depaId
            }
        } else {
            if (empleadoSeleccionado.value) {
                params.empleado_id = empleadoSeleccionado.value.empl_id
            } else if (esSTAFF.value && usuario.value.empl_id) {
                params.empleado_id = usuario.value.empl_id
            }
        }
        
        // Para SHOD, pasar el departamento padre
        if (esSHOD.value && usuario.value.depa_id) {
            params.depa_padre_id = usuario.value.depa_id
        }
        
        console.log('📄 Generando PDF con parámetros:', params)
        
        // 🔥 USAR apiV2 en lugar de fetch directo
        // Pero necesitamos responseType: 'blob'
        const response = await apiV2.get('/reporte-faltas-pdf/', { 
            params,
            responseType: 'blob'
        })
        
        // Verificar respuesta
        if (response.status !== 200) {
            throw new Error(`Error ${response.status}: ${response.statusText}`)
        }
        
        // Obtener el blob del PDF
        const blob = response.data
        
        // Verificar que sea un PDF
        if (blob.type !== 'application/pdf') {
            console.warn('⚠️ Respuesta no es PDF:', blob.type)
        }
        
        // Crear URL para el blob
        const urlBlob = window.URL.createObjectURL(blob)
        
        // Crear elemento link para descarga
        const link = document.createElement('a')
        link.href = urlBlob
        
        // Generar nombre del archivo
        let nombreArchivo = `reporte_faltas_`
        
        if (tipoReporte.value === 'departamento' || esHOD.value || esSHOD.value) {
            const deptoNombre = departamentoSeleccionado.value?.descripcion || 
                                departamentoSeleccionado.value?.nombre || 
                                'departamento'
            nombreArchivo += `${deptoNombre.replace(/[^a-zA-Z0-9]/g, '_')}`
        } else {
            const nombreEmpleado = empleadoSeleccionado.value?.nombre_completo || 
                                   usuario.value?.nombre_completo || 
                                   'empleado'
            nombreArchivo += `${nombreEmpleado.replace(/[^a-zA-Z0-9]/g, '_')}`
        }
        
        nombreArchivo += `_${fechaInicio.value}_a_${fechaFin.value}.pdf`
        
        link.setAttribute('download', nombreArchivo)
        document.body.appendChild(link)
        
        // Simular click para descargar
        link.click()
        
        // Limpiar
        link.remove()
        window.URL.revokeObjectURL(urlBlob)

        mostrarAlerta('¡Éxito!', 'PDF generado y descargado exitosamente')
        
    } catch (error) {
        console.error('❌ Error generando PDF:', error)
        
        let mensajeError = 'No se pudo generar el PDF'
        
        if (error.response?.status === 404) {
            mensajeError = 'El endpoint de PDF no está disponible. Verifique que el servidor esté corriendo.'
        } else if (error.response?.status === 401) {
            mensajeError = 'Sesión expirada. Por favor, inicie sesión nuevamente.'
        } else if (error.response?.status === 403) {
            mensajeError = 'No tiene permisos para generar este reporte.'
        } else if (error.response?.data) {
            // Intentar leer mensaje de error del blob
            try {
                const text = await new Response(error.response.data).text()
                const json = JSON.parse(text)
                mensajeError = json.detail || json.message || mensajeError
            } catch {
                mensajeError = error.message || mensajeError
            }
        } else {
            mensajeError = error.message || mensajeError
        }
        
        mostrarAlerta('Error', mensajeError, 'error')
    } finally {
        generandoPDF.value = false
        cargandoGlobal.value = false
    }
}


    const onEmpleadoChange = () => {
    datosReporte.value = null
    }

    // CORREGIR generarReporteFaltas
    const generarReporteFaltas = async () => {
    debugEstadoCompleto() // Debug antes de generar
    
    if (!filtrosValidos.value) {
        mostrarAlerta('Faltan datos', 'Por favor, complete todos los filtros', 'warning')
        return
    }

    const depaId = obtenerDepaId(departamentoSeleccionado.value)
    
    // Validaciones específicas por rol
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
        fecha_fin: fechaFin.value,
        modo_minimo_timbres: modoMinimoTimbres.value
        }

        if (tipoReporte.value === 'departamento' || esHOD.value || esSHOD.value) {
        endpoint = '/resumen-faltas-departamento/'
        params.depa_id = depaId
        } else {
        endpoint = '/resumen-faltas-trabajador/'
        params.empleado_id = empleadoSeleccionado.value.empl_id
        }

        // Parámetros específicos por rol
        if (esSHOD.value) {
        params.modo_shod = true
        params.depa_padre_id = usuario.value.depa_id
        } else if (esADMIN.value) {
        params.modo_admin = true
        }

        const response = await apiV2.get(endpoint, { params })
        
        if (response.data.success) {
        datosReporte.value = response.data
        mostrarAlerta('¡Reporte generado!', 'Reporte de faltas generado correctamente.')
        } else {
        throw new Error('Error en la respuesta del servidor: ' + (response.data.message || 'Unknown error'))
        }
        
    } catch (error) {
        const mensajeError = error.response?.data?.detail || error.response?.data?.message || error.message
        mostrarAlerta('Error', `No se pudo generar el reporte: ${mensajeError}`, 'error')
    } finally {
        generandoReporte.value = false
        cargandoGlobal.value = false
        debugEstadoCompleto() // Debug después de generar
    }
    }

    const inicializarFechas = () => {
    const hoy = new Date()
    const primerDiaMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1)
    const ultimoDiaMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0)
    
    fechaInicio.value = primerDiaMes.toISOString().split('T')[0]
    fechaFin.value = ultimoDiaMes.toISOString().split('T')[0]
    }






    // ============================================================
    // DEBUG - Función para depurar el estado actual
    // ============================================================

    const debugEstadoCompleto = () => {
    if (!debugMode.value) return
    
    console.log('================== DEBUG ESTADO COMPLETO ==================')
    console.log('📌 USUARIO:', {
        empl_id: usuario.value?.empl_id,
        nombre_completo: usuario.value?.nombre_completo,
        codigo_jde: usuario.value?.codigo_jde,
        depa_id: usuario.value?.depa_id,
        rol: esADMIN.value ? 'ADMIN' : esSHOD.value ? 'SHOD' : esHOD.value ? 'HOD' : 'STAFF'
    })
    
    console.log('📌 FILTROS:', {
        tipo_reporte: tipoReporte.value,
        departamento: departamentoSeleccionado.value ? {
        id: obtenerDepaId(departamentoSeleccionado.value),
        nombre: departamentoSeleccionado.value?.descripcion || departamentoSeleccionado.value?.nombre
        } : null,
        empleado: empleadoSeleccionado.value ? {
        id: empleadoSeleccionado.value?.empl_id,
        nombre: empleadoSeleccionado.value?.nombre_completo
        } : null,
        fecha_inicio: fechaInicio.value,
        fecha_fin: fechaFin.value,
        modo_timbres: modoMinimoTimbres.value === 0 ? 'Normal (1 timbre)' : 'Estricto (2+ timbres)'
    })
    
    console.log('📌 DATOS CARGADOS:', {
        departamentos: departamentos.value.length,
        empleados: empleados.value.length,
        hayReporte: !!datosReporte.value,
        filtrosValidos: filtrosValidos.value
    })
    
    console.log('📌 ESTADOS:', {
        cargandoDepartamentos: cargandoDepartamentos.value,
        cargandoEmpleados: cargandoEmpleados.value,
        generandoReporte: generandoReporte.value,
        generandoPDF: generandoPDF.value,
        cargandoGlobal: cargandoGlobal.value
    })
    
    console.log('============================================================')
    }










    // Agregar función para probar endpoints de empleados
    const debugEndpointsEmpleados = async () => {        
        if (!departamentoSeleccionado.value) { return }        
        const depaId = obtenerDepaId(departamentoSeleccionado.value)        
        try {
            // Probar endpoint de empleados por departamento
            const response1 = await apiV2.get(`/empleados/empleados-por-departamento/?depa_id=${depaId}`)            
            // Probar endpoint general de empleados
            const response2 = await apiV2.get('/empleados-por-departamento/', { params: { depa_id: depaId } })            
        } catch (error) {
            // console.error('❌ Error probando endpoints de empleados:', error)
            // console.error('❌ Response error:', error.response?.data)
        }
    }

    // Llamar cuando se seleccione un departamento
    const onDepartamentoChange = () => {
    datosReporte.value = null
    debugEstadoCompleto()
    
    // Probar endpoints cuando se selecciona un departamento
    if (departamentoSeleccionado.value) {
        debugEndpointsEmpleados()
    }
    
    if (departamentoSeleccionado.value && (tipoReporte.value === 'trabajador' || esADMIN.value || esSHOD.value || esHOD.value)) {
        cargarEmpleados()
    }
    }

    // Llamar después de cada cambio importante
    watch(departamentoSeleccionado, (newVal) => {
    datosReporte.value = null
    debugEstadoCompleto()
    
    if (newVal && (tipoReporte.value === 'trabajador' || esADMIN.value || esSHOD.value || esHOD.value)) {
        cargarEmpleados()
    }
    })

    watch(empleadoSeleccionado, (newVal) => {
    datosReporte.value = null
    debugEstadoCompleto()
    })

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

    onMounted(() => {inicializarFechas()})

</script>

<style scoped>
    /* Estilos se mantienen igual */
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
    border: 4px solid #EF4444;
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



    .custom-scrollbar::-webkit-scrollbar {
     width: 5px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
        background: transparent;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
        background: #e5e7eb;
        border-radius: 10px;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover {
        background: #d1d5db;
    }


</style>