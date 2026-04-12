<!-- src/components/Talento/Reportes/VacacionesComp.vue -->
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

        <!-- Sección de Resumen de Vacaciones en el template -->
        <div v-if="datosReporte && datosReporte.resumen_anual" class="mb-6 p-4">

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

      
          
          <div class="overflow-x-auto">
            <table class="min-w-full text-sm border-collapse">
              <thead>
                <tr class="bg-gray-100">
                  <th class="p-3 text-left font-semibold text-gray-700 border">Concepto</th>
                  <th v-for="anio in datosReporte.resumen_anual" :key="anio.anio" 
                      class="p-3 text-center font-semibold text-gray-700 border">
                    Año {{ anio.anio }}
                  </th>
                  <th class="p-3 text-center font-semibold text-gray-700 border bg-gray-200">Total</th>
                </tr>
              </thead>
              <tbody>
                <!-- Vacaciones Generadas -->
                <tr class="hover:bg-gray-50">
                  <td class="p-3 border font-medium">Vacaciones Generadas</td>
                  <td v-for="anio in datosReporte.resumen_anual" :key="'gen-' + anio.anio" 
                      class="p-3 text-center border">
                    {{ anio.vacaciones_generadas.toFixed(2) }}
                  </td>
                  <td class="p-3 text-center border bg-gray-50 font-bold">
                    {{ datosReporte.vacaciones.total_generadas.toFixed(2) }}
                  </td>
                </tr>
                
                <!-- Vacaciones Consumidas -->
                <tr class="hover:bg-gray-50">
                  <td class="p-3 border font-medium text-red-600">(-) Vacaciones Consumidas</td>
                  <td v-for="anio in datosReporte.resumen_anual" :key="'con-' + anio.anio" 
                      class="p-3 text-center border text-red-600">
                    {{ anio.vacaciones_consumidas.toFixed(2) }}
                  </td>
                  <td class="p-3 text-center border bg-gray-50 font-bold text-red-600">
                    {{ datosReporte.vacaciones.total_consumidas.toFixed(2) }}
                  </td>
                </tr>
                
                <!-- Permisos Sin Goce -->
                <tr class="hover:bg-gray-50">
              <td class="p-3 border font-medium text-orange-600">(-) Permisos Sin Goce (C/D)</td>
              <td v-for="anio in datosReporte.resumen_anual" :key="'per-' + anio.anio" 
                  class="p-3 text-center border text-orange-600">
                {{ anio.permisos_sin_goce.toFixed(2) }}
              </td>
              <td class="p-3 text-center border bg-gray-50 font-bold text-orange-600">
                {{ datosReporte.vacaciones.total_permisos_sin_goce.toFixed(2) }}
              </td>
            </tr>

                <!-- <tr class="hover:bg-gray-50">
                  <td class="p-3 border font-medium text-purple-600">(-) Permisos Asuntos Personales</td>
                  <td v-for="anio in datosReporte.resumen_anual" :key="'ap-' + anio.anio" 
                      class="p-3 text-center border text-purple-600">
                    {{ (anio.permisos_asuntos_personales || 0).toFixed(2) }}
                  </td>
                  <td class="p-3 text-center border bg-gray-50 font-bold text-purple-600">
                    {{ datosReporte.vacaciones.total_permisos_asuntos_personales?.toFixed(2) || 0 }}
                  </td>
                </tr> -->
                
                <!-- Faltas -->
                <tr class="hover:bg-gray-50">
                  <td class="p-3 border font-medium text-red-700">(-) Faltas</td>
                  <td v-for="anio in datosReporte.resumen_anual" :key="'fal-' + anio.anio" 
                      class="p-3 text-center border text-red-700">
                    {{ anio.faltas.toFixed(2) }}
                  </td>
                  <td class="p-3 text-center border bg-gray-50 font-bold text-red-700">
                    {{ datosReporte.vacaciones.total_faltas.toFixed(2) }}
                  </td>
                </tr>
                
                <!-- Atrasos -->
                <tr class="hover:bg-gray-50">
                  <td class="p-3 border font-medium text-yellow-600">(-) Atrasos</td>
                  <td v-for="anio in datosReporte.resumen_anual" :key="'atr-' + anio.anio" 
                      class="p-3 text-center border text-yellow-600">
                    {{ anio.atrasos.toFixed(2) }}
                  </td>
                  <td class="p-3 text-center border bg-gray-50 font-bold text-yellow-600">
                    {{ datosReporte.vacaciones.total_atrasos.toFixed(2) }}
                  </td>
                </tr>
                
                <!-- Salidas Anticipadas -->
                <tr class="hover:bg-gray-50">
                  <td class="p-3 border font-medium text-yellow-600">(-) Salidas Anticipadas</td>
                  <td v-for="anio in datosReporte.resumen_anual" :key="'sal-' + anio.anio" 
                      class="p-3 text-center border text-yellow-600">
                    {{ anio.salidas_anticipadas.toFixed(2) }}
                  </td>
                  <td class="p-3 text-center border bg-gray-50 font-bold text-yellow-600">
                    {{ datosReporte.vacaciones.total_salidas_anticipadas.toFixed(2) }}
                  </td>
                </tr>
                
                <!-- Otras Ausencias -->
                <tr class="hover:bg-gray-50">
                  <td class="p-3 border font-medium text-gray-600">(-) Otras</td>
                  <td v-for="anio in datosReporte.resumen_anual" :key="'otr-' + anio.anio" 
                      class="p-3 text-center border text-gray-600">
                    {{ anio.otras.toFixed(2) }}
                  </td>
                  <td class="p-3 text-center border bg-gray-50 font-bold text-gray-600">
                    {{ datosReporte.vacaciones.total_otras.toFixed(2) }}
                  </td>
                </tr>
                
                <!-- Línea separadora -->
                <tr class="bg-gray-100">
                  <td colspan="100%" class="p-2 border"></td>
                </tr>
                
                <!-- Total (Saldo) -->
                <tr class="bg-green-50">
                  <td class="p-3 border font-bold text-green-700">Total (Saldo)</td>
                  <td v-for="anio in datosReporte.resumen_anual" :key="'tot-' + anio.anio" 
                      class="p-3 text-center border font-bold"
                      :class="{
                        'text-green-600': (anio.vacaciones_generadas - 
                          (anio.vacaciones_consumidas + anio.permisos_sin_goce + anio.faltas + 
                          anio.atrasos + anio.salidas_anticipadas + anio.otras)) >= 0,
                        'text-red-600': (anio.vacaciones_generadas - 
                          (anio.vacaciones_consumidas + anio.permisos_sin_goce + anio.faltas + 
                          anio.atrasos + anio.salidas_anticipadas + anio.otras)) < 0
                      }">
                    {{ (anio.vacaciones_generadas - (anio.vacaciones_consumidas + anio.permisos_sin_goce + 
                      anio.faltas + anio.atrasos + anio.salidas_anticipadas + anio.otras)).toFixed(2) }}
                  </td>
                  <td class="p-3 text-center border bg-green-100 font-bold text-green-700">
                    {{ datosReporte.vacaciones.saldo_final.toFixed(2) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- BOTONES - Debe estar dentro del div con v-if="datosReporte" -->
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

          
          <!-- Nota explicativa -->
          <div class="mt-3 p-3 bg-blue-50 rounded-lg text-sm text-blue-800">
            <span class="font-semibold">ℹ️ Nota:</span> Los valores están expresados en días. 
            Las vacaciones generadas se calculan según LOSEP (30 días por año, prorrateadas).
            El saldo final es el resultado de restar todos los conceptos de descuento.
          </div>
        </div>






      </div><!-- #R1 -C2  Días del reporte -->

    </div>

    <!-- R2 - Resultados del Reporte -->
    <div v-if="datosReporte" class="bg-white rounded-lg border border-gray-300 py-1 px-4 mt-4">
      <div class="overflow-x-auto">
        <table class="min-w-full text-sm border-collapse">
          <thead>
            <tr class="bg-gray-100">
              <th class="p-3 text-left font-semibold text-gray-700 border">Concepto</th>
              <th v-for="anio in datosReporte.resumen_anual" :key="anio.anio" 
                  class="p-3 text-center font-semibold text-gray-700 border">
                Año {{ anio.anio }}
              </th>
              <th class="p-3 text-center font-semibold text-gray-700 border bg-gray-200">Total</th>
             </tr>
          </thead>
          <tbody>
            <!-- Vacaciones Generadas -->
            <tr class="hover:bg-gray-50">
              <td class="p-3 border font-medium">Vacaciones Generadas</td>
              <td v-for="anio in datosReporte.resumen_anual" :key="'gen-' + anio.anio" 
                  class="p-3 text-center border">
                {{ anio.vacaciones_generadas.toFixed(2) }}
              </td>
              <td class="p-3 text-center border bg-gray-50 font-bold">
                {{ datosReporte.vacaciones.total_generadas.toFixed(2) }}
              </td>
            </tr>
            
            <!-- Vacaciones Consumidas -->
            <tr class="hover:bg-gray-50">
              <td class="p-3 border font-medium text-red-600">(-) Vacaciones Consumidas</td>
              <td v-for="anio in datosReporte.resumen_anual" :key="'con-' + anio.anio" 
                  class="p-3 text-center border text-red-600">
                {{ anio.vacaciones_consumidas.toFixed(2) }}
              </td>
              <td class="p-3 text-center border bg-gray-50 font-bold text-red-600">
                {{ datosReporte.vacaciones.total_consumidas.toFixed(2) }}
              </td>
            </tr>
            
            <!-- 🔥 PERMISOS SIN GOCE - Este es el TOTAL de permisos que descuentan -->
            <tr class="hover:bg-gray-50">
              <td class="p-3 border font-medium text-orange-600">
                (-) Permisos Sin Goce (C/D)
                <span class="text-xs text-gray-500 block">
                  (Incluye: Asuntos Personales, Descuento por Falta, y otros no autorizados/no legalizados)
                </span>
              </td>
              <td v-for="anio in datosReporte.resumen_anual" :key="'per-' + anio.anio" 
                  class="p-3 text-center border text-orange-600">
                {{ anio.permisos_sin_goce.toFixed(2) }}
              </td>
              <td class="p-3 text-center border bg-gray-50 font-bold text-orange-600">
                {{ datosReporte.vacaciones.total_permisos_sin_goce.toFixed(2) }}
              </td>
            </tr>
            
            <!-- 🔥 Detalle de Asuntos Personales (opcional, para mayor claridad) -->
            <tr v-if="hayAsuntosPersonales" class="hover:bg-gray-50 bg-gray-50">
              <td class="p-3 border pl-8 text-gray-600 text-sm">
                └─ Asuntos Personales (tipe_id=1)
              </td>
              <td v-for="anio in datosReporte.resumen_anual" :key="'ap-' + anio.anio" 
                  class="p-3 text-center border text-gray-600 text-sm">
                {{ (anio.permisos_asuntos_personales || 0).toFixed(2) }}
              </td>
              <td class="p-3 text-center border bg-gray-50 font-bold text-gray-600 text-sm">
                {{ datosReporte.vacaciones.total_asuntos_personales?.toFixed(2) || 0 }}
              </td>
            </tr>
            
            <!-- Faltas -->
            <tr class="hover:bg-gray-50">
              <td class="p-3 border font-medium text-red-700">(-) Faltas</td>
              <td v-for="anio in datosReporte.resumen_anual" :key="'fal-' + anio.anio" 
                  class="p-3 text-center border text-red-700">
                {{ anio.faltas.toFixed(2) }}
              </td>
              <td class="p-3 text-center border bg-gray-50 font-bold text-red-700">
                {{ datosReporte.vacaciones.total_faltas.toFixed(2) }}
              </td>
            </tr>
            
            <!-- Atrasos -->
            <tr class="hover:bg-gray-50">
              <td class="p-3 border font-medium text-yellow-600">(-) Atrasos</td>
              <td v-for="anio in datosReporte.resumen_anual" :key="'atr-' + anio.anio" 
                  class="p-3 text-center border text-yellow-600">
                {{ anio.atrasos.toFixed(2) }}
              </td>
              <td class="p-3 text-center border bg-gray-50 font-bold text-yellow-600">
                {{ datosReporte.vacaciones.total_atrasos.toFixed(2) }}
              </td>
            </tr>
            
            <!-- Salidas Anticipadas -->
            <tr class="hover:bg-gray-50">
              <td class="p-3 border font-medium text-yellow-600">(-) Salidas Anticipadas</td>
              <td v-for="anio in datosReporte.resumen_anual" :key="'sal-' + anio.anio" 
                  class="p-3 text-center border text-yellow-600">
                {{ anio.salidas_anticipadas.toFixed(2) }}
              </td>
              <td class="p-3 text-center border bg-gray-50 font-bold text-yellow-600">
                {{ datosReporte.vacaciones.total_salidas_anticipadas.toFixed(2) }}
              </td>
            </tr>
            
            <!-- Línea separadora -->
            <tr class="bg-gray-100">
              <td colspan="100%" class="p-2 border"></td>
            </tr>
            
            <!-- Total (Saldo) -->
            <tr class="bg-green-50">
              <td class="p-3 border font-bold text-green-700">Total (Saldo)</td>
              <td v-for="anio in datosReporte.resumen_anual" :key="'tot-' + anio.anio" 
                  class="p-3 text-center border font-bold"
                  :class="{
                    'text-green-600': (anio.vacaciones_generadas - 
                      (anio.vacaciones_consumidas + anio.permisos_sin_goce + anio.faltas + 
                      anio.atrasos + anio.salidas_anticipadas)) >= 0,
                    'text-red-600': (anio.vacaciones_generadas - 
                      (anio.vacaciones_consumidas + anio.permisos_sin_goce + anio.faltas + 
                      anio.atrasos + anio.salidas_anticipadas)) < 0
                  }">
                {{ (anio.vacaciones_generadas - (anio.vacaciones_consumidas + anio.permisos_sin_goce + 
                  anio.faltas + anio.atrasos + anio.salidas_anticipadas)).toFixed(2) }}
              </td>
              <td class="p-3 text-center border bg-green-100 font-bold text-green-700">
                {{ datosReporte.vacaciones.saldo_final.toFixed(2) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <!-- Nota explicativa actualizada -->
      <div class="mt-3 p-3 bg-blue-50 rounded-lg text-sm text-blue-800">
        <span class="font-semibold">ℹ️ Nota:</span> 
        Los valores están expresados en días. 
        <strong>Permisos sin goce (C/D):</strong> Incluye Descuento por Falta (ID 1023), 
        Vacaciones - NO USAR (ID 1005), Asuntos Personales (ID 1), y cualquier otro permiso 
        no autorizado o no legalizado.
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


const hayAsuntosPersonales = computed(() => {
  if (!datosReporte.value?.resumen_anual) return false
  return datosReporte.value.resumen_anual.some(anio => anio.permisos_asuntos_personales > 0)
})



// ✅ SISTEMA DE ROLES BASADO EN codigo_jde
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

// Funciones de carga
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
          console.error('Error cargando departamentos:', finalError)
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
      cargarEmpleadosStaff()
    } else if (esHOD.value || esSHOD.value || esADMIN.value) {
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