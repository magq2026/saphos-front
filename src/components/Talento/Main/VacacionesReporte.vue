<!-- src/components/Talento/Main/VacacionesReporte.vue -->
<template>
    <div class="container mx-auto p-1">
        <!-- Loader global -->
        <div v-if="cargandoGlobal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div class="bg-white p-6 rounded-lg shadow-xl flex flex-col items-center">
                <div class="loader-spinner mb-4"></div>
                <p class="text-gray-700 font-semibold">Generando reporte...</p>
            </div>
        </div>

        <!-- Header con filtros -->
        <div class="flex justify-evenly gap-4 py-2">  

            <!-- Departamento -->
            <div class="col-span-1">
                <label class="block text-sm font-medium text-gray-700 mb-1">
                    <span class="flex items-center"><span class="mr-2">🏢</span> Departamento</span>
                </label>
                <div class="relative col-span-2">
                    <select 
                        v-model="departamentoSeleccionado"
                        :disabled="cargandoDepartamentos || esHOD"
                        @change="onDepartamentoChange"
                        class="w-full h-8 py-0 pl-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white"
                    >
                        <option :value="null">Seleccionar departamento...</option>
                        <option v-for="depto in departamentos" :key="depto.depa_id || depto.id" :value="depto">
                            {{ depto.descripcion || depto.nombre }}
                        </option>
                    </select>
                </div>
                <div v-if="cargandoDepartamentos" class="text-xs text-blue-600 mt-2">🔄 Cargando departamentos...</div>
            </div>

            <!-- Empleado -->
            <div class="col-span-1">
                <label class="block text-sm font-medium text-gray-700 mb-1">
                    <span class="flex items-center"><span class="mr-2">👤</span> Servidor / Trabajador</span>
                </label>
                <div class="relative col-span-2">
                    <select 
                        v-model="empleadoSeleccionado"
                        :disabled="cargandoEmpleados || esSTAFF || !hayEmpleadosCargados"
                        @change="onEmpleadoChange"
                        class="w-full h-8 py-0 pl-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white"
                    >
                        <option :value="null">Seleccionar empleado...</option>
                        <option v-for="emp in empleados" :key="emp.empl_id" :value="emp">
                            {{ emp.nombre_completo }} - {{ emp.cedula }}
                        </option>
                    </select>
                </div>
                <div v-if="cargandoEmpleados" class="text-xs text-blue-600 mt-2"> 🔄 Cargando empleados...</div>
                <div v-else-if="esSTAFF" class="text-xs text-blue-600 mt-2">✅ Visualizando sus datos</div>
                <div v-else-if="!hayEmpleadosCargados && mostrarSelectorDepartamento" class="text-xs text-orange-600 mt-2"> ⚠️ Selecciona un departamento primero</div>
                <div v-else-if="hayEmpleadosCargados" class="text-xs text-green-600 mt-2"> ✅ {{ empleados.length }} empleado(s) cargado(s) </div>
            </div>

            <!-- Fecha de Inicio -->
            <div class="col-span-1">
                <label for="fecha-inicio" class="block text-sm font-medium text-gray-700 mb-1">
                    <span class="flex items-center"><span class="mr-2">📅</span> Fecha de Inicio</span>
                </label>
                <div class="relative">
                    <input type="date" v-model="fechaInicio" class="w-full h-8 pl-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white"/>
                </div>
            </div>

            <!-- Fecha de Fin -->
            <div class="col-span-1">
                <label for="fecha-fin" class="block text-sm font-medium text-gray-700 mb-1">
                    <span class="flex items-center"><span class="mr-2">📅</span> Fecha Fin</span>
                </label>
                <div class="relative">
                    <input type="date" v-model="fechaFin" class="w-full h-8 pl-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white"/>
                </div>
            </div>     

            <!-- Boton Generar Reporte -->
            <div class="">  
                <div class="py-3"></div>      
                <button
                    @click="generarReporteVacaciones"
                    :disabled="!filtrosValidos || generandoReporte"
                    class="w-full h-8 flex-1 p-4 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center shadow-lg"
                >
                    <span v-if="generandoReporte" class="flex items-center"><div class="loader-spinner-small mr-3"></div>Generando Reporte...</span>
                    <span v-else class="flex items-center text-lg"><span class="mr-3">📊</span>Generar Reporte</span>
                </button>
            </div>

        </div> 

        <!-- RESULTADO DE LA CONSULTA -->
        <div class=""> 
            
            <!-- Sin resultados -->
            <div v-if="!datosReporte && !cargandoGlobal" class="text-center py-16 bg-white border border-gray-300 rounded-md">
                <div class="text-6xl mb-6">🏖️</div>
                <h3 class="text-xl font-semibold text-gray-600 mb-2">Genera tu reporte de vacaciones</h3>
                <p class="text-gray-500 mb-8">Selecciona un empleado y el período para generar el reporte A2</p>
                
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
                    <div class="p-4 bg-blue-50 rounded-md border border-slate-300">
                        <div class="text-2xl mb-2">{{ esSTAFF ? '👤' : '🏢' }}</div>
                        <div class="font-medium">{{ esSTAFF ? 'Tu información' : 'Selecciona departamento' }}</div>
                    </div>
                    <div class="p-4 bg-green-50 rounded-md border border-slate-300">
                        <div class="text-2xl mb-2">👤</div>
                        <div class="font-medium">{{ esSTAFF ? 'Datos cargados' : 'Selecciona empleado' }}</div>
                    </div>
                    <div class="p-4 bg-purple-50 rounded-md border border-slate-300">
                        <div class="text-2xl mb-2">📅</div>
                        <div class="font-medium">Define período</div>
                    </div>
                </div>
            </div>

            <!-- Sección de Resumen de Vacaciones -->
            <div v-if="datosReporte && datosReporte.resumen_anual" class="">
                <div class="flex-1 flex-row gap-4 min-h-0 border border-slate-300 rounded-md">
                    <div class="bg-white border-slate-300 overflow-hidden mb-2">    

                        <!-- PRIMERA FILA : TITULOS -->
                        <div class="text-lg font-semibold text-gray-600 flex justify-between gap-2 p-4 border-b border-slate-300">
                            <div class="flex justify-evenly">
                                <span class="text-xl pr-2">🏖️ Cálculo de Vacaciones</span> 
                                <span class="px-4 text-lg bg-blue-600 text-white rounded-full">Resumen Individual</span> 
                            </div>
                            <div>Periodo Desde <span class="px-4 text-lg bg-blue-600 text-white rounded-full">{{ formatFecha(fechaInicio) }}</span></div>
                            <div>Periodo Hasta: <span class="px-4 text-lg bg-blue-600 text-white rounded-full">{{ formatFecha(fechaFin) }}</span></div>
                            <div>Días del Periodo <span class="px-4 text-lg bg-blue-600 text-white rounded-full">{{ diasPeriodo }} días</span></div>
                        </div> 

                        <!-- SEGUNDA FILA : DATOS CONSOLIDADOS -->
                        <div class="grid grid-cols-2 md:grid-cols-8 gap-4 p-4 bg-slate-100 border-b border-slate-300">
                            <div class="bg-white p-4 text-center hover:bg-gray-50 transition-colors border border-slate-300 rounded-md">
                                <p class="text-[10px] uppercase tracking-wider text-green-700 font-bold mb-1">Vacaciones Generadas</p>
                                <p class="text-2xl font-black text-green-900">{{ datosReporte.vacaciones.total_generadas.toFixed(2) }}</p>
                                <p class="text-green-600 font-semibold">días</p>
                            </div>

                            <div class="bg-white p-4 text-center hover:bg-gray-50 transition-colors border border-slate-300 rounded-md">
                                <p class="text-[10px] uppercase tracking-wider text-blue-700 font-bold mb-1">Vacaciones Utilizadas</p>
                                <p class="text-2xl font-black text-blue-900">{{ datosReporte.vacaciones.total_consumidas.toFixed(2) }}</p>
                                <p class="text-blue-600 font-semibold">días</p>
                            </div>

                            <div class="bg-white p-4 text-center hover:bg-gray-50 transition-colors border border-slate-300 rounded-md">
                                <p class="text-[10px] uppercase tracking-wider text-orange-700 font-bold mb-1">Permisos Sin Goce</p>
                                <p class="text-2xl font-black text-orange-900">{{ datosReporte.vacaciones.total_permisos_sin_goce.toFixed(2) }}</p>
                                <p class="text-orange-600 font-semibold">días</p>
                            </div>

                            <div class="bg-white p-4 text-center hover:bg-gray-50 transition-colors border border-slate-300 rounded-md">
                                <p class="text-[10px] uppercase tracking-wider text-purple-700 font-bold mb-1">Faltas</p>
                                <p class="text-2xl font-black text-purple-900">{{ datosReporte.vacaciones.total_faltas.toFixed(2) }}</p>
                                <p class="text-purple-600 font-semibold">días</p>
                            </div>

                            <div class="bg-white p-4 text-center hover:bg-gray-50 transition-colors border border-slate-300 rounded-md">
                                <p class="text-[10px] uppercase tracking-wider text-purple-500 font-bold mb-1">Atrasos</p>
                                <p class="text-2xl font-black text-purple-900">{{ datosReporte.vacaciones.total_atrasos.toFixed(2) }}</p>
                                <p class="text-blue-600 font-semibold">días</p>
                            </div>

                            <div class="bg-white p-4 text-center hover:bg-gray-50 transition-colors border border-slate-300 rounded-md">
                                <p class="text-[10px] uppercase tracking-wider text-purple-500 font-bold mb-1">Salidas Antes</p>
                                <p class="text-2xl font-black text-purple-900">{{ datosReporte.vacaciones.total_salidas_anticipadas.toFixed(2) }}</p>
                                <p class="text-blue-600 font-semibold">días</p>
                            </div>

                            <div class="bg-white p-4 text-center hover:bg-gray-50 transition-colors border border-slate-300 rounded-md">
                                <p class="text-[10px] uppercase tracking-wider text-purple-500 font-bold mb-1">Otros</p>
                                <p class="text-2xl font-black text-purple-900">{{ datosReporte.vacaciones.total_otras.toFixed(2) }}</p>
                                <p class="text-blue-600 font-semibold">días</p>
                            </div> 

                            <div class="p-4 text-center hover:bg-gray-50 transition-colors border border-slate-300 rounded-md bg-red-50">
                                <p class="text-[12px] uppercase tracking-wider text-red-700 font-bold mb-1">Saldo Vacaciones</p>
                                <p class="text-2xl font-black text-red-900">{{ datosReporte.vacaciones.saldo_final.toFixed(2) }}</p>
                                <p class="text-blue-600 font-semibold">días</p>
                            </div>
                        </div>

                        <!-- TERCERA FILA : DATOS DEL EMPLEADO Y TABLA -->
                        <div class="grid grid-cols-3 gap-4 p-4">
                            
                          <!-- DATOS DEL EMPLEADO  CON REPORTE DE SALDOS ANTERIORES  -->                         

                          <div class="flex flex-col gap-4 bg-gray-50 border border-slate-300 rounded-md p-4">
                              <!-- Datos del empleado -->
                              <div class="flex flex-col">
                                <span>{{ datosReporte.empleado.nombre_completo }} [ {{ datosReporte.empleado.cedula }} ]</span>
                                <span>{{ datosReporte.empleado.departamento }}</span>
                            </div>
                              
                              <!-- 🔥 NUEVA TABLA: SALDOS ANTERIORES (SQLite) -->
                              <div class="mt-4 pt-4 border-t border-gray-300">
                                  <div class="flex justify-between items-center mb-3">
                                      <span class="text-sm font-semibold text-gray-700">📋 Saldos de años anteriores</span>
                                      <button 
                                          v-if="esADMIN"
                                          @click="abrirModalNuevoSaldo"
                                          class="text-xs bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded"
                                      >
                                          + Agregar
                                      </button>
                                  </div>
                                  
                                  <!-- Loader -->
                                  <div v-if="cargandoSaldosAnteriores" class="text-center py-4">
                                      <div class="loader-spinner-small inline-block"></div>
                                      <span class="text-xs text-gray-500 ml-2">Cargando saldos históricos...</span>
                                  </div>
                                  
                                  <!-- Tabla -->
                                  <div v-else-if="saldosAnteriores.length > 0" class="overflow-x-auto">
                                      <table class="w-full text-xs border-collapse">
                                          <thead>
                                              <tr class="bg-gray-200">
                                                  <th class="p-2 border text-left">Año</th>
                                                  <th class="p-2 border text-left">Tipo</th>
                                                  <th class="p-2 border text-center">Días</th>
                                                  <th class="p-2 border text-left">Acción Personal</th>
                                                  <th class="p-2 border text-center">Acciones</th>
                                              </tr>
                                          </thead>
                                          <tbody>
                                              <tr v-for="saldo in saldosAnteriores" :key="saldo.id" class="hover:bg-gray-100">
                                                  <td class="p-2 border">{{ saldo.periodo }}</td>
                                                  <td class="p-2 border">
                                                      <span :class="{
                                                          'text-green-600 font-medium': saldo.tipo === 'VACACIONES ACUMULADAS',
                                                          'text-orange-600 font-medium': saldo.tipo === 'PERMISOS ACUMULADOS'
                                                      }">
                                                          {{ saldo.tipo }}
                                                      </span>
                                                  </td>
                                                  <td class="p-2 border text-center font-mono">{{ saldo.dias }}</td>
                                                  <td class="p-2 border">{{ saldo.accion_personal || '-' }}</td>
                                                  <td class="p-2 border text-center">
                                                      <button 
                                                          @click="abrirModalEditarSaldo(saldo)"
                                                          class="text-blue-600 hover:text-blue-800 mr-2"
                                                          title="Editar"
                                                      >
                                                          ✏️
                                                      </button>
                                                      <button 
                                                          v-if="esADMIN"
                                                          @click="confirmarEliminarSaldo(saldo)"
                                                          class="text-red-600 hover:text-red-800"
                                                          title="Eliminar"> 🗑️ </button>
                                                  </td>
                                              </tr>
                                          </tbody>
                                          <tfoot v-if="totalesSaldosAnteriores.vacaciones > 0 || totalesSaldosAnteriores.permisos > 0">
                                              <tr class="bg-gray-100 font-semibold">
                                                  <td colspan="2" class="p-2 border text-right">Total acumulado:</td>
                                                  <td colspan="3" class="p-2 border text-left">
                                                      Vacaciones: {{ totalesSaldosAnteriores.vacaciones.toFixed(2) }}<br>
                                                      Permisos: {{ totalesSaldosAnteriores.permisos.toFixed(2) }}
                                                  </td>
                                                  <td colspan="2" class="p-2 border"></td>
                                              </tr>
                                          </tfoot>
                                      </table>
                                  </div>
                                  <div v-else class="text-center py-3 text-gray-500 text-xs">
                                      No hay saldos registrados para años anteriores
                                  </div>
                              </div>
                          </div>

                            <!-- TABLA CON EL DETALLE DEL CALCULO -->
                            <div class="col-span-2">
                                <div class="overflow-x-auto">
                                    <table class="min-w-full text-sm border-collapse">
                                        <thead>
                                            <tr class="bg-gray-100">
                                                <th class="p-3 text-left font-semibold text-gray-700 border">Concepto</th>
                                                <th v-for="anio in datosReporte.resumen_anual" :key="anio.anio" class="p-3 text-center font-semibold text-gray-700 border">Año {{ anio.anio }} <br>[ días ]</th>
                                                <th class="p-3 text-center font-semibold text-gray-700 border bg-gray-200">Total <br>[ días ]</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <!-- Vacaciones Generadas -->
                                            <tr class="hover:bg-gray-50">
                                                <td class="p-3 border font-medium">Vacaciones Generadas</td>
                                                <td v-for="anio in datosReporte.resumen_anual" :key="'gen-' + anio.anio" class="p-3 text-center border">{{ anio.vacaciones_generadas.toFixed(2) }}</td>
                                                <td class="p-3 text-center border bg-gray-50 font-bold">{{ datosReporte.vacaciones.total_generadas.toFixed(2) }}</td>
                                            </tr>
                                            
                                            <!-- Vacaciones Consumidas -->
                                            <tr class="hover:bg-gray-50">
                                                <td class="p-3 border font-medium text-red-600">(-) Vacaciones Consumidas</td>
                                                <td v-for="anio in datosReporte.resumen_anual" :key="'con-' + anio.anio" class="p-3 text-center border text-red-600">{{ anio.vacaciones_consumidas.toFixed(2) }}</td>
                                                <td class="p-3 text-center border bg-gray-50 font-bold text-red-600">{{ datosReporte.vacaciones.total_consumidas.toFixed(2) }}</td>
                                            </tr>
                                            
                                            <!-- Permisos Sin Goce -->
                                            <tr class="hover:bg-gray-50">
                                                <td class="p-3 border font-medium text-orange-600">(-) Permisos Sin Goce (C/D)</td>
                                                <td v-for="anio in datosReporte.resumen_anual" :key="'per-' + anio.anio" class="p-3 text-center border text-orange-600">{{ anio.permisos_sin_goce.toFixed(2) }}</td>
                                                <td class="p-3 text-center border bg-gray-50 font-bold text-orange-600">{{ datosReporte.vacaciones.total_permisos_sin_goce.toFixed(2) }}</td>
                                            </tr>                
                                            
                                            <!-- Faltas -->
                                            <tr class="hover:bg-gray-50">
                                                <td class="p-3 border font-medium text-red-700">(-) Faltas</td>
                                                <td v-for="anio in datosReporte.resumen_anual" :key="'fal-' + anio.anio" class="p-3 text-center border text-red-700">{{ anio.faltas.toFixed(2) }}</td>
                                                <td class="p-3 text-center border bg-gray-50 font-bold text-red-700">{{ datosReporte.vacaciones.total_faltas.toFixed(2) }}</td>
                                            </tr>
                                            
                                            <!-- Atrasos -->
                                            <tr class="hover:bg-gray-50">
                                                <td class="p-3 border font-medium text-yellow-600">(-) Atrasos</td>
                                                <td v-for="anio in datosReporte.resumen_anual" :key="'atr-' + anio.anio" class="p-3 text-center border text-yellow-600">{{ anio.atrasos.toFixed(2) }}</td>
                                                <td class="p-3 text-center border bg-gray-50 font-bold text-yellow-600">{{ datosReporte.vacaciones.total_atrasos.toFixed(2) }}</td>
                                            </tr>
                                            
                                            <!-- Salidas Anticipadas -->
                                            <tr class="hover:bg-gray-50">
                                                <td class="p-3 border font-medium text-yellow-600">(-) Salidas Anticipadas</td>
                                                <td v-for="anio in datosReporte.resumen_anual" :key="'sal-' + anio.anio" class="p-3 text-center border text-yellow-600">{{ anio.salidas_anticipadas.toFixed(2) }}</td>
                                                <td class="p-3 text-center border bg-gray-50 font-bold text-yellow-600">{{ datosReporte.vacaciones.total_salidas_anticipadas.toFixed(2) }}</td>
                                            </tr>
                                            
                                            <!-- Otras Ausencias -->
                                            <tr class="hover:bg-gray-50">
                                                <td class="p-3 border font-medium text-gray-600">(-) Otras</td>
                                                <td v-for="anio in datosReporte.resumen_anual" :key="'otr-' + anio.anio" class="p-3 text-center border text-gray-600">{{ anio.otras.toFixed(2) }}</td>
                                                <td class="p-3 text-center border bg-gray-50 font-bold text-gray-600">{{ datosReporte.vacaciones.total_otras.toFixed(2) }}</td>
                                            </tr>
                                            
                                            <!-- Línea separadora -->
                                            <tr class="bg-white"><td colspan="100%" class="p-2 border"></td></tr>
                                            
                                            <!-- Total (Saldo) -->
                                            <tr class="bg-green-50">
                                                <td class="p-3 border font-bold text-green-700">Total (Saldo)</td>
                                                <td v-for="anio in datosReporte.resumen_anual" :key="'tot-' + anio.anio" class="p-3 text-center border font-bold"
                                                    :class="{
                                                        'text-green-600': (anio.vacaciones_generadas - (anio.vacaciones_consumidas + anio.permisos_sin_goce + anio.faltas + anio.atrasos + anio.salidas_anticipadas + anio.otras)) >= 0,
                                                        'text-red-600': (anio.vacaciones_generadas - (anio.vacaciones_consumidas + anio.permisos_sin_goce + anio.faltas + anio.atrasos + anio.salidas_anticipadas + anio.otras)) < 0
                                                    }">
                                                    {{ (anio.vacaciones_generadas - (anio.vacaciones_consumidas + anio.permisos_sin_goce + anio.faltas + anio.atrasos + anio.salidas_anticipadas + anio.otras)).toFixed(2) }}
                                                </td>
                                                <td class="p-3 text-center border bg-green-100 font-bold text-green-700">{{ datosReporte.vacaciones.saldo_final.toFixed(2) }}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>

                                <!-- BOTONES -->
                                <div class="flex justify-between pt-4 mt-4 gap-4">
                                    <button
                                        @click="limpiarFiltros"
                                        class="flex-1 p-4 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white rounded-lg transition-all duration-200 flex items-center justify-center shadow-lg"
                                    >
                                        <span class="flex items-center text-lg"><span class="mr-3">🗑️</span> Limpiar</span>
                                    </button>
                                    <button
                                        @click="generarPDF"
                                        :disabled="!datosReporte || generandoPDF"
                                        class="flex-1 p-4 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center shadow-lg"
                                    >
                                        <span v-if="generandoPDF" class="flex items-center"><div class="loader-spinner-small mr-3"></div> Generando PDF...</span>
                                        <span v-else class="flex items-center text-lg"><span class="mr-3">📄</span> Descargar PDF</span>
                                    </button>




                                    <button
                                      v-if="esADMIN && datosReporte"
                                      @click="guardarEnHistorial"
                                      :disabled="guardandoHistorial"
                                      class="flex-1 p-4 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center shadow-lg"
                                  >
                                      <span v-if="guardandoHistorial" class="flex items-center">
                                          <div class="loader-spinner-small mr-3"></div> Guardando...
                                      </span>
                                      <span v-else class="flex items-center text-lg">
                                          <span class="mr-3">💾</span> Guardar en Historial
                                      </span>
                                  </button>


                                </div>                            
                            </div>
                        </div>

                        <!-- NOTAS EXPLICATIVAS -->
                        <div>
                            <div class="flex flex-col p-3 bg-white text-sm text-blue-800 border-t border-gray-300">
                                <span>Nota:</span>
                                <span class="font-semibold">ℹ️ Los valores están expresados en días. Las vacaciones generadas se calculan según LOSEP (30 días por año, prorrateadas). El saldo final es el resultado de restar todos los conceptos de descuento.</span>
                                <span class="font-semibold">ℹ️ <strong>Permisos sin goce (C/D):</strong> Incluye Descuento por Falta, Vacaciones - NO USAR, Asuntos Personales, y cualquier otro permiso no autorizado o no legalizado.</span>
                            </div>
                        </div>
                    </div>
                </div>            
            </div>
        </div>  
        
        




        <!-- Modal para editar/agregar saldo anterior -->
        <div v-if="modalSaldoVisible" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div class="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
                <div class="flex justify-between items-center p-4 border-b">
                    <h3 class="text-lg font-semibold">{{ modalTitulo }}</h3>
                    <button @click="cerrarModalSaldo" class="text-gray-500 hover:text-gray-700">✕</button>
                </div>
                
                <div class="p-4">
                    <form @submit.prevent="guardarSaldoAnterior">
                        <div class="mb-4">
                            <label class="block text-sm font-medium text-gray-700 mb-1">Año</label>
                            <input 
                                type="text" 
                                v-model="formSaldo.periodo" 
                                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Ej: 2020"
                                required
                            >
                        </div>
                        
                        <div class="mb-4">
                            <label class="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                            <select 
                                v-model="formSaldo.tipo" 
                                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                required
                            >
                                <option value="VACACIONES ACUMULADAS">Vacaciones Acumuladas</option>
                                <option value="PERMISOS ACUMULADOS">Permisos Acumulados</option>
                            </select>
                        </div>
                        
                        <div class="mb-4">
                            <label class="block text-sm font-medium text-gray-700 mb-1">Días</label>
                            <input 
                                type="text" 
                                v-model="formSaldo.dias" 
                                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Ej: 18 o 3,4"
                                required
                            >
                            <p class="text-xs text-gray-500 mt-1">Usar punto para decimales: 3.4 o 18.5</p>
                        </div>
                        
                        <div class="mb-4">
                            <label class="block text-sm font-medium text-gray-700 mb-1">Acción Personal (Memo)</label>
                            <input 
                                type="text" 
                                v-model="formSaldo.accion_personal" 
                                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Ej: 2020-1215"
                            >
                        </div>
                        
                        <div class="mb-4">
                            <label class="block text-sm font-medium text-gray-700 mb-1">Comentario</label>
                            <textarea 
                                v-model="formSaldo.comentario" 
                                rows="2"
                                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Observaciones adicionales"
                            ></textarea>
                        </div>
                        
                        <div class="flex justify-end gap-3 mt-6">
                            <button 
                                type="button"
                                @click="cerrarModalSaldo"
                                class="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                            >
                                Cancelar
                            </button>
                            <button 
                                type="submit"
                                :disabled="guardandoSaldo"
                                class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                            >
                                {{ guardandoSaldo ? 'Guardando...' : 'Guardar' }}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>

        <!-- Modal para ver detalle (opcional) -->
        <div v-if="modalVerVisible" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div class="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
                <div class="flex justify-between items-center p-4 border-b">
                    <h3 class="text-lg font-semibold">Detalle de Saldo Anterior</h3>
                    <button @click="cerrarModalVer" class="text-gray-500 hover:text-gray-700">✕</button>
                </div>
                
                <div class="p-4">
                    <div class="space-y-3">
                        <div>
                            <span class="text-sm font-medium text-gray-500">Año:</span>
                            <p class="text-gray-900">{{ saldoSeleccionado?.periodo }}</p>
                        </div>
                        <div>
                            <span class="text-sm font-medium text-gray-500">Tipo:</span>
                            <p class="text-gray-900">{{ saldoSeleccionado?.tipo }}</p>
                        </div>
                        <div>
                            <span class="text-sm font-medium text-gray-500">Días:</span>
                            <p class="text-gray-900 font-mono">{{ saldoSeleccionado?.dias }}</p>
                        </div>
                        <div>
                            <span class="text-sm font-medium text-gray-500">Acción Personal:</span>
                            <p class="text-gray-900">{{ saldoSeleccionado?.accion_personal || '-' }}</p>
                        </div>
                        <div>
                            <span class="text-sm font-medium text-gray-500">Registrado por:</span>
                            <p class="text-gray-900">{{ saldoSeleccionado?.nombre_usuario || '-' }}</p>
                        </div>
                        <div>
                            <span class="text-sm font-medium text-gray-500">Fecha registro:</span>
                            <p class="text-gray-900">{{ formatFechaHora(saldoSeleccionado?.created_at) }}</p>
                        </div>
                        <div>
                            <span class="text-sm font-medium text-gray-500">Comentario:</span>
                            <p class="text-gray-900">{{ saldoSeleccionado?.comentario || '-' }}</p>
                        </div>
                    </div>
                    
                    <div class="flex justify-end mt-6">
                        <button 
                            @click="cerrarModalVer"
                            class="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600"
                        >
                            Cerrar
                        </button>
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
                    <button @click="mensajeError = ''" class="ml-auto text-red-500 hover:text-red-700">✕</button>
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
                    <button @click="mensajeExito = ''" class="ml-auto text-green-500 hover:text-green-700">✕</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { departamentosAPI, empleadosAPI } from '@/services/api'
import Swal from 'sweetalert2'
import { usePermissions } from '@/composables/usePermissions'

import axios from 'axios'
const api = axios.create({
  baseURL: 'http://192.168.91.21:8080/api/vacaciones',
  headers: { 'Content-Type': 'application/json' }
})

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


// Estados para saldos anteriores
const saldosAnteriores = ref([])
const cargandoSaldosAnteriores = ref(false)
const totalesSaldosAnteriores = ref({ vacaciones: 0, permisos: 0 })

// Estados para modal
const modalSaldoVisible = ref(false)
const modalVerVisible = ref(false)
const modalTitulo = ref('Agregar Saldo Anterior')
const guardandoSaldo = ref(false)
const saldoSeleccionado = ref(null)
const esEdicion = ref(false)

// Formulario
const formSaldo = ref({
    id: null,
    periodo: '',
    tipo: 'VACACIONES ACUMULADAS',
    dias: '',
    accion_personal: '',
    comentario: ''
})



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

// 🔥 FUNCIÓN PARA OBTENER DATOS DEL USUARIO DESDE LOCALSTORAGE
const obtenerUsuarioLocalStorage = () => {
  let usuarioActual = null
  
  // Intentar desde localStorage
  const userData = localStorage.getItem('user_data')
  if (userData) {
    try {
      usuarioActual = JSON.parse(userData)
      console.log('👤 Usuario desde localStorage:', usuarioActual)
    } catch (e) {
      console.error('Error parseando user_data:', e)
    }
  }
  
  // Si no hay datos en localStorage, usar datos del composable
  if (!usuarioActual) {
    const userFromComposable = getUserData()
    usuarioActual = userFromComposable
    console.log('👤 Usuario desde composable:', usuarioActual)
  }
  
  return usuarioActual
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
          const response = await api.get('/departamentos-individual/')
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

// 🔥 FUNCIÓN CORREGIDA PARA GENERAR REPORTE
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
    // 🔥 OBTENER DATOS DEL USUARIO DESDE LOCALSTORAGE
    const usuarioActual = obtenerUsuarioLocalStorage()
    
    // Validar que tenemos los datos necesarios
    if (!usuarioActual || !usuarioActual.empl_id) {
      console.error('❌ No se encontraron datos del usuario en localStorage')
      mostrarAlerta('Error de sesión', 'No se encontraron datos del usuario. Por favor, inicie sesión nuevamente.', 'error')
      return
    }
    
    const params = {
      empleado_id: empleadoSeleccionado.value.empl_id,
      fecha_inicio: fechaInicio.value,
      fecha_fin: fechaFin.value,
      usuario_empl_id: usuarioActual.empl_id || usuarioActual.id,
      usuario_codigo_jde: usuarioActual.codigo_jde || 0,
      usuario_depa_id: usuarioActual.depa_id || 0
    }
    
    console.log('📤 Parámetros enviados al backend:', params)

    const response = await api.get('/reporte-saldo-vacaciones-individual/', { params })
    
    if (response.data) {
      datosReporte.value = response.data
      expandirResumen.value = true
      mensajeExito.value = 'Reporte generado exitosamente'
      mostrarAlerta('¡Éxito!', 'Reporte de vacaciones generado correctamente')
    } else {
      throw new Error('No se recibieron datos del servidor')
    }
    
  } catch (error) {
    console.error('❌ Error generando reporte:', error)
    const mensaje = error.response?.data?.detail || error.response?.data?.message || error.message
    mostrarAlerta('Error', `No se pudo generar el reporte: ${mensaje}`, 'error')
    mensajeError.value = mensaje
  } finally {
    generandoReporte.value = false
    cargandoGlobal.value = false
  }
}

// 🔥 FUNCIÓN CORREGIDA PARA GENERAR PDF
const generarPDF = async () => {
  if (!empleadoSeleccionado.value || !fechaInicio.value || !fechaFin.value) {
    mostrarAlerta('Faltan datos', 'Selecciona un empleado y un período primero', 'warning')
    return
  }

  generandoPDF.value = true
  cargandoGlobal.value = true
  
  try {
    // 🔥 OBTENER DATOS DEL USUARIO DESDE LOCALSTORAGE
    const usuarioActual = obtenerUsuarioLocalStorage()
    
    // Validar que tenemos los datos necesarios
    if (!usuarioActual || !usuarioActual.empl_id) {
      console.error('❌ No se encontraron datos del usuario en localStorage')
      mostrarAlerta('Error de sesión', 'No se encontraron datos del usuario. Por favor, inicie sesión nuevamente.', 'error')
      return
    }
    
    const params = {
      cedula: empleadoSeleccionado.value.cedula,
      fecha_inicio: fechaInicio.value,
      fecha_fin: fechaFin.value,
      usuario_empl_id: usuarioActual.empl_id || usuarioActual.id,
      usuario_codigo_jde: usuarioActual.codigo_jde || 0,
      usuario_depa_id: usuarioActual.depa_id || 0
    }
    
    console.log('📤 PDF - Parámetros enviados:', params)

    const response = await api.get('/generar-reporte-saldo-vacaciones-pdf-individual/', {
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
    console.error('❌ Error generando PDF:', error)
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






// Función para cargar saldos anteriores desde SQLite
const cargarSaldosAnteriores = async () => {
    if (!datosReporte.value?.empleado?.id) return
    
    cargandoSaldosAnteriores.value = true
    
    try {
        const usuarioActual = obtenerUsuarioLocalStorage()
        const params = {
            usuario_codigo_jde: usuarioActual?.codigo_jde
        }
        
        const response = await api.get(`/saldos-anteriores/empleado/${datosReporte.value.empleado.id}`, { params })
        
        if (response.data.success) {
            saldosAnteriores.value = response.data.data
            
            // Calcular totales
            let vacaciones = 0
            let permisos = 0
            
            saldosAnteriores.value.forEach(saldo => {
                const dias = parseFloat(saldo.dias.replace(',', '.'))
                if (saldo.tipo === 'VACACIONES ACUMULADAS') {
                    vacaciones += dias
                } else if (saldo.tipo === 'PERMISOS ACUMULADOS') {
                    permisos += dias
                }
            })
            
            totalesSaldosAnteriores.value = { vacaciones, permisos }
        }
    } catch (error) {
        console.error('Error cargando saldos anteriores:', error)
    } finally {
        cargandoSaldosAnteriores.value = false
    }
}

// Abrir modal para nuevo saldo
const abrirModalNuevoSaldo = () => {
    esEdicion.value = false
    modalTitulo.value = 'Agregar Saldo Anterior'
    formSaldo.value = {
        id: null,
        periodo: '',
        tipo: 'VACACIONES ACUMULADAS',
        dias: '',
        accion_personal: '',
        comentario: ''
    }
    modalSaldoVisible.value = true
}

// Abrir modal para editar saldo
const abrirModalEditarSaldo = (saldo) => {
    esEdicion.value = true
    modalTitulo.value = 'Editar Saldo Anterior'
    formSaldo.value = {
        id: saldo.id,
        periodo: saldo.periodo,
        tipo: saldo.tipo,
        dias: saldo.dias,
        accion_personal: saldo.accion_personal || '',
        comentario: saldo.comentario || ''
    }
    modalSaldoVisible.value = true
}

// Abrir modal para ver detalle
const abrirModalVer = (saldo) => {
    saldoSeleccionado.value = saldo
    modalVerVisible.value = true
}

// Cerrar modales
const cerrarModalSaldo = () => {
    modalSaldoVisible.value = false
    formSaldo.value = {
        id: null,
        periodo: '',
        tipo: 'VACACIONES ACUMULADAS',
        dias: '',
        accion_personal: '',
        comentario: ''
    }
}

const cerrarModalVer = () => {
    modalVerVisible.value = false
    saldoSeleccionado.value = null
}

// Guardar saldo anterior (crear o actualizar)
// VacacionesReporte.vue - Modificar la función guardarSaldoAnterior

const guardarSaldoAnterior = async () => {
    if (!formSaldo.value.periodo || !formSaldo.value.dias) {
        mostrarAlerta('Error', 'Complete los campos requeridos', 'error')
        return
    }
    
    guardandoSaldo.value = true
    
    try {
        const usuarioActual = obtenerUsuarioLocalStorage()
        
        // 🔥 DEBUG: Verificar datos del usuario
        console.log('👤 Usuario actual para guardar:', usuarioActual)
        console.log('📦 Datos del formulario:', formSaldo.value)
        
        if (esEdicion.value) {
            // Actualizar existente - usar PUT
            const response = await api.put(`/saldos-anteriores/${formSaldo.value.id}`, 
                {
                    tipo: formSaldo.value.tipo,
                    periodo: formSaldo.value.periodo,
                    dias: formSaldo.value.dias,
                    accion_personal: formSaldo.value.accion_personal,
                    comentario: formSaldo.value.comentario
                },
                {
                    params: {
                        usuario_empl_id: usuarioActual?.empl_id,
                        usuario_nombre: usuarioActual?.nombre_completo || usuarioActual?.nombre,
                        usuario_codigo_jde: usuarioActual?.codigo_jde
                    }
                }
            )
            
            if (response.data.success) {
                mostrarAlerta('Éxito', 'Saldo actualizado correctamente', 'success')
                cerrarModalSaldo()
                await cargarSaldosAnteriores()
                await generarReporteVacaciones()
            }
        } else {
            // 🔥 CORREGIDO: Crear nuevo - enviar datos en el body y parámetros en params
            const datosParaGuardar = {
                id_empleado: datosReporte.value.empleado.id,
                nombre_empleado: datosReporte.value.empleado.nombre_completo,
                tipo: formSaldo.value.tipo,
                periodo: formSaldo.value.periodo,
                dias: formSaldo.value.dias,
                accion_personal: formSaldo.value.accion_personal,
                comentario: formSaldo.value.comentario,
                id_usuario: usuarioActual?.empl_id,
                nombre_usuario: usuarioActual?.nombre_completo || usuarioActual?.nombre
            }
            
            console.log('📤 Enviando datos:', datosParaGuardar)
            console.log('🔑 Parámetros de usuario:', {
                usuario_empl_id: usuarioActual?.empl_id,
                usuario_nombre: usuarioActual?.nombre_completo || usuarioActual?.nombre,
                usuario_codigo_jde: usuarioActual?.codigo_jde
            })
            
            const response = await api.post('/saldos-anteriores/', 
                datosParaGuardar,
                {
                    params: {
                        usuario_empl_id: usuarioActual?.empl_id,
                        usuario_nombre: usuarioActual?.nombre_completo || usuarioActual?.nombre,
                        usuario_codigo_jde: usuarioActual?.codigo_jde
                    }
                }
            )
            
            console.log('✅ Respuesta:', response.data)
            
            if (response.data.success) {
                mostrarAlerta('Éxito', 'Saldo agregado correctamente', 'success')
                cerrarModalSaldo()
                await cargarSaldosAnteriores()
                await generarReporteVacaciones()
            }
        }
        
    } catch (error) {
        console.error('❌ Error guardando saldo:', error)
        console.error('Detalles del error:', error.response?.data)
        const mensaje = error.response?.data?.detail || error.message
        mostrarAlerta('Error', `No se pudo guardar: ${mensaje}`, 'error')
    } finally {
        guardandoSaldo.value = false
    }
}




// Confirmar eliminar saldo
const confirmarEliminarSaldo = async (saldo) => {
    const result = await Swal.fire({
        title: '¿Eliminar registro?',
        text: `¿Está seguro de eliminar el registro de ${saldo.tipo} del año ${saldo.periodo}?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    })
    
    if (result.isConfirmed) {
        await eliminarSaldoAnterior(saldo.id)
    }
}

// Eliminar saldo anterior
const eliminarSaldoAnterior = async (id) => {
    try {
        const usuarioActual = obtenerUsuarioLocalStorage()
        
        const response = await api.delete(`/saldos-anteriores/${id}`, {
            params: {
                usuario_empl_id: usuarioActual?.empl_id,
                usuario_nombre: usuarioActual?.nombre_completo,
                usuario_codigo_jde: usuarioActual?.codigo_jde
            }
        })
        
        if (response.data.success) {
            mostrarAlerta('Éxito', 'Registro eliminado correctamente', 'success')
            await cargarSaldosAnteriores()
            await generarReporteVacaciones()
        }
    } catch (error) {
        console.error('Error eliminando saldo:', error)
        mostrarAlerta('Error', 'No se pudo eliminar el registro', 'error')
    }
}

// Formatear fecha y hora
const formatFechaHora = (fechaStr) => {
    if (!fechaStr) return '-'
    try {
        const fecha = new Date(fechaStr)
        return fecha.toLocaleString('es-ES')
    } catch {
        return fechaStr
    }
}

// Llamar a cargarSaldosAnteriores después de cargar el reporte
// Modificar la función que recibe datosReporte
const watchDatosReporte = () => {
    if (datosReporte.value?.empleado?.id) {
        cargarSaldosAnteriores()
    }
}

// Agregar watcher para datosReporte
watch(() => datosReporte.value, (nuevo) => {
    if (nuevo?.empleado?.id) {
        cargarSaldosAnteriores()
    }
}, { immediate: true })












// Nuevo estado
const guardandoHistorial = ref(false)

// Función para guardar en historial
const guardarEnHistorial = async () => {
    if (!datosReporte.value || !datosReporte.value.empleado) {
        mostrarAlerta('Error', 'No hay datos para guardar', 'error')
        return
    }

    guardandoHistorial.value = true

    try {
        const usuarioActual = obtenerUsuarioLocalStorage()
        
        const saldoData = {
            id_empleado: datosReporte.value.empleado.id,
            nombre_empleado: datosReporte.value.empleado.nombre_completo,
            cedula: datosReporte.value.empleado.cedula,
            departamento: datosReporte.value.empleado.departamento,
            cargo: datosReporte.value.empleado.cargo,
            periodo_inicio: fechaInicio.value,
            periodo_fin: fechaFin.value,
            vacaciones_generadas: datosReporte.value.vacaciones.total_generadas,
            vacaciones_consumidas: datosReporte.value.vacaciones.total_consumidas,
            permisos_sin_goce: datosReporte.value.vacaciones.total_permisos_sin_goce,
            faltas: datosReporte.value.vacaciones.total_faltas,
            atrasos: datosReporte.value.vacaciones.total_atrasos,
            salidas_anticipadas: datosReporte.value.vacaciones.total_salidas_anticipadas,
            otras: datosReporte.value.vacaciones.total_otras,
            saldo_final: datosReporte.value.vacaciones.saldo_final,
            saldos_anteriores_vacaciones: datosReporte.value.vacaciones.vacaciones_anteriores || 0,
            saldos_anteriores_permisos: datosReporte.value.vacaciones.permisos_anteriores || 0,
            comentario: `Guardado desde reporte A2 - Período ${fechaInicio.value} a ${fechaFin.value}`
        }

        const params = {
            usuario_empl_id: usuarioActual?.empl_id,
            usuario_codigo_jde: usuarioActual?.codigo_jde,
            usuario_nombre: usuarioActual?.nombre_completo || usuarioActual?.nombre
        }

        const response = await api.post('/guardar-saldo-actual/', saldoData, { params })

        if (response.data.success) {
            mostrarAlerta('¡Éxito!', 'Saldo guardado correctamente en el historial', 'success')
        } else {
            throw new Error(response.data.message || 'Error al guardar')
        }

    } catch (error) {
        console.error('Error guardando en historial:', error)
        const mensaje = error.response?.data?.detail || error.message
        mostrarAlerta('Error', `No se pudo guardar: ${mensaje}`, 'error')
    } finally {
        guardandoHistorial.value = false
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