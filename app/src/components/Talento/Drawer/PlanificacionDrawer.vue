<!-- src/components/Talento/Drawer/PlanificacionDrawer.vue -->
<template>
  <!-- Drawer Overlay -->
  <div
    v-if="abierto"
    class="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300"
    @click="cerrar"></div>

  <!-- Drawer Principal -->
  <div
    v-if="abierto"
    class="fixed inset-y-0 right-0 w-full md:w-1/2 lg:w-2/3 xl:w-1/2 bg-white z-50 shadow-2xl transform transition-transform duration-300"
  >
    <!-- Header del Drawer -->
    <div class="sticky top-0 bg-white border-b border-gray-200 z-10">
      <div class="grid grid-cols-4 gap-2 items-center content-center justify-between text-center p-4">
        <div class="rounded-md border border-gray-300 h-20 p-2 text-sm font-semibold text-blue-800"><span class="text-sm font-semibold text-gray-800">👷‍♀️ Trabajador <br></span></br>{{ datosCalendario.empleado.nombre_completo }}</div>
        <div class="rounded-md border border-gray-300 h-20 p-2">📅 Horarios <br><span class="font-semibold text-sm text-blue-800"> {{ nombreMesActual }}</span></div>
        <div class=" h-20 grid grid-cols-2 gap-2">
            <div class="rounded-md border border-gray-300 h-20 p-2 text-sm font-semibold text-blue-800">Planificadas <br>{{ totalHorasPlanificadas }}h</div>
            <div :class="validacionHoras.div" class="rounded-md border border-gray-300 h-20 p-2 text-sm font-semibold text-blue-800">Total </br><span :class="validacionHoras.clase" class="text-sm font-semibold">{{ validacionHoras.texto }}</span></div>
        </div>
        <div><button @click="cerrar" class="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200 float-right">❌</button></div>
      </div>

      <!-- Filtros Colapsables -->
      <div v-if="!esModoFaltas" class="px-4 pb-4">
        <button
            @click="filtrosExpandidos = !filtrosExpandidos"
            class="flex items-center justify-between w-full p-2 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors duration-200">
            <span class="text-sm font-medium text-gray-700">{{ filtrosExpandidos ? '▲ Ocultar Filtros' : '▼ Mostrar Filtros' }}</span>
            <span class="text-xs text-gray-500">{{ filtrosActivosCount }} filtro(s) activo(s) </span>
        </button>

        <!-- Contenedor de Filtros -->
        <div
          v-show="filtrosExpandidos" class="mt-3 p-4 bg-gray-50 rounded-lg border border-gray-200 transition-all duration-300" >
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <!-- Tipo de Visualización -->
            <div v-if="esADMIN">
              <label class="block text-xs font-medium text-gray-700 mb-1">
                Tipo de Visualización
              </label>
              <select 
                v-model="tipoVisualizacionLocal"
                class="h-9 w-full text-sm px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white"
              >
                <option value="departamento">Por Departamento</option>
                <option value="trabajador">Por Trabajador</option>
              </select>
            </div>

            <!-- Departamento -->
            <div v-if="mostrarSelectorDepartamento">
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
                  class="h-9 w-full text-sm px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 transition-all duration-200 appearance-none bg-white"
                >
                  <option value="">Seleccionar...</option>
                  <option v-for="depto in departamentos" :key="depto.depa_id || depto.id" :value="depto">
                    {{ depto.descripcion || depto.nombre }}
                  </option>
                </select>
              </div>
            </div>

            <!-- Empleado -->
            <div v-if="mostrarSelectorEmpleado">
              <label class="block text-xs font-medium text-gray-700 mb-1">
                <span v-if="esSTAFF">👤 Empleado</span>
                <span v-else>Trabajador</span>
              </label>
              <div class="relative">
                <select 
                  v-model="empleadoSeleccionado"
                  :disabled="cargandoEmpleados || esSTAFF || !departamentoSeleccionado"
                  @change="onEmpleadoChange"
                  class="h-9 w-full text-sm px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 appearance-none bg-white"
                >
                  <option :value="null">Seleccionar...</option>
                  <option v-for="emp in empleados" :key="emp.empl_id" :value="emp">
                    {{ emp.nombre_completo }} - {{ emp.cedula }}
                  </option>
                </select>
              </div>
            </div>

            <!-- Mes -->
            <div>
              <label for="mes-selector" class="block text-xs font-medium text-gray-700 mb-1">
                Mes
              </label>
              <div class="relative">
                <input
                  id="mes-selector"
                  type="month"
                  v-model="mesSeleccionado"
                  class="h-9 w-full px-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white"
                  :min="mesMinimo"
                  :max="mesMaximo"
                />
              </div>
            </div>

            <!-- Botón Actualizar -->
            <div class="md:col-span-3">
              <button
                @click="cargarCalendario"
                :disabled="!filtrosValidos || cargandoCalendario"
                class="h-9 w-full bg-blue-500 hover:bg-blue-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
              >
                <span v-if="cargandoCalendario" class="flex items-center">
                  <div class="loader-spinner-small mr-2"></div>Cargando...
                </span>
                <span v-else class="flex items-center">
                  🔄 Cargar Calendario
                </span>
              </button>
            </div>
          </div>

          <!-- Indicadores -->
          <div class="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div v-if="esHOD" class="text-green-600">
              ✅ Departamento asignado
            </div>
            <div v-if="esSHOD" class="text-purple-600">
              🎯 {{ departamentos.length }} departamentos a cargo
            </div>
            <div v-if="esADMIN" class="text-blue-600">
              👑 Modo Administrador
            </div>
            <div v-if="datosCalendario" class="text-gray-600 col-span-2 text-right">
              {{ diasPeriodo }} días en {{ nombreMesActual }}
            </div>
          </div>
        </div>
      </div>


      
    </div>

    <!-- Contenido Principal Scrollable -->
    <div class="h-[calc(100vh-200px)] overflow-y-auto p-4">
      <!-- Loader Global -->
      <div v-if="cargandoGlobal" class="flex items-center justify-center py-12">
        <div class="text-center">
          <div class="loader-spinner mb-4"></div>
          <p class="text-gray-700 font-semibold">Cargando datos...</p>
        </div>
      </div>

      <!-- Calendario y Controles -->
      <div v-else-if="datosCalendario && mostrarCalendario" class="space-y-4">       
               
        <!-- Calendario FullCalendar (Compacto) -->
        <div class="bg-white rounded-lg shadow p-4">
          <div class="h-[800px]">
            <FullCalendar
              ref="calendarRef"
              :options="calendarOptionsCompact"
            />
          </div>
        </div>

        <!-- Botón para abrir el modal 'Listar Horarios' -->
        <div class="text-center mt-4">
            <button
                @click="mostrarResumenHorarios"
                class="text-sm bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition flex items-center justify-center mx-auto">
                📋 Ver Todos los Horarios Disponibles
                <span v-if="horariosCompletos.length > 0" class="ml-2 text-xs bg-white text-indigo-600 rounded-full w-5 h-5 flex items-center justify-center">
                {{ horariosCompletos.length }}
                </span>
            </button>
        </div>       
        </div>

      <!-- Estado Inicial -->
      <div v-else class="flex flex-col items-center justify-center py-12">
        <div class="text-6xl mb-4">📅</div>
        <h3 class="text-xl font-semibold text-gray-600 mb-2">Gestión de Horarios</h3>
        <p class="text-gray-500 text-center mb-6">
          Configura los filtros y haz clic en "Cargar Calendario" para comenzar
        </p>
        <div class="grid grid-cols-3 gap-4 text-center">
          <div>
            <div class="text-2xl mb-2">📅</div>
            <p class="text-xs text-gray-600">Selecciona Mes</p>
          </div>
          <div>
            <div class="text-2xl mb-2">🏢</div>
            <p class="text-xs text-gray-600">Departamento</p>
          </div>
          <div>
            <div class="text-2xl mb-2">👤</div>
            <p class="text-xs text-gray-600">Empleado</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal 'Listar Horarios' : Resumen de todos los horarios -->
    <div v-if="mostrarModalResumen" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]">
        <div class="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[90vh]">
            <div class="p-4 border-b flex justify-between items-center bg-blue-50">
                <h3 class="text-lg font-semibold text-blue-800">📋 Todos los Horarios Disponibles</h3>
                <button @click="mostrarModalResumen = false" class="text-gray-500 hover:text-gray-700 text-xl">&times;</button>
            </div>            
            <!-- Filtro de búsqueda -->
            <div class="p-4 border-b">
                <input
                    type="text"
                    v-model="filtroHorarios"
                    placeholder="🔍 Buscar por código o descripción..."
                    class="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <div class="mt-2 flex items-center justify-between text-sm text-gray-600">
                    <div>
                    Mostrando {{ horariosFiltrados.length }} de {{ horariosCompletos.length }} horarios
                    </div>
                    <div class="flex items-center space-x-4">
                    <button 
                        @click="ordenarPor = ordenarPor === 'codigo' ? '-codigo' : 'codigo'"
                        class="flex items-center hover:text-blue-600"
                    >
                        Código
                        <span v-if="ordenarPor === 'codigo'">↑</span>
                        <span v-else-if="ordenarPor === '-codigo'">↓</span>
                    </button>
                    <button 
                        @click="ordenarPor = ordenarPor === 'horas' ? '-horas' : 'horas'"
                        class="flex items-center hover:text-blue-600"
                    >
                        Horas
                        <span v-if="ordenarPor === 'horas'">↑</span>
                        <span v-else-if="ordenarPor === '-horas'">↓</span>
                    </button>
                    </div>
                </div>
            </div>            
            <!-- Contenido principal -->
            <div class="p-4 max-h-[60vh] overflow-y-auto">
            <div v-if="cargandoHorariosCompletos" class="flex items-center justify-center py-8">
                <div class="text-center"> <div class="loader-spinner mb-2"></div><p class="text-gray-600">Cargando horarios...</p> </div>
            </div>
            
            <div v-else-if="horariosFiltrados.length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-4 space-y-3">
                <div v-for="horario in horariosFiltrados" :key="horario.hora_id" class="row p-4 border rounded-lg hover:bg-blue-50 transition-colors duration-200">
                    
                    <div class="grid grid-cols-3 gap-2 text-sm">
                        <div class="">
                            <span class="text-blue-700 font-semibold">Total Horas </span><br>
                            <span class="text-gray-800 font-bold">{{ horario.horas_formato }}</span> 
                        </div>
                        <div>
                            <span class="text-blue-700 font-semibold">Rango </span><br>
                            <span class="text-gray-800 font-bold">{{ horario.rango_entrada_salida }}</span>                             
                        </div>
                        <div>
                            <span class="text-blue-700 font-semibold">Código </span><br>
                            <span class="text-gray-800 font-bold">{{ horario.codigo }}</span>                             
                        </div>
                    </div>
                    <div class="border-t border-gray-300 text-sm text-gray-600"> 
                        <span class="mt-1 p-1 bg-gray-200 text-xs font-semibold">ID:{{ horario.hora_id }}</span> 
                        <span class="mt-1 p-1 text-xs font-semibold">{{ horario.descripcion }}</span>
                    </div>
                </div>
            </div>
            
            <div v-else class="text-center text-gray-500 py-8">
                <div class="text-4xl mb-2">📋</div>
                <p class="mb-2">No se encontraron horarios</p>
                <p class="text-sm">Intenta con otros términos de búsqueda</p>
            </div>
            </div>
            
            <!-- Footer -->
            <div class="p-4 border-t bg-gray-50 flex justify-between items-center">
                <div class="space-x-2">
                    <button @click="exportarListaHorarios"  class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 flex items-center text-sm">📄 Exportar CSV</button>
                </div>
                <div class="text-sm text-gray-600"><div v-if="horariosCompletos.length > 0"><span class="font-medium">{{ totalHorasDisponibles }}</span> horas disponibles en total</div></div>                
                <div class="space-x-2">
                    <button @click="mostrarModalResumen = false" class="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 text-sm"> Cerrar </button>
                </div>
            </div>
        </div>
    </div>

    <!-- Modal de Edición / Justificación -->
    <div v-if="mostrarModalEdicion" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        <div class="p-6">
          
          <!-- HEADER CON PESTAÑAS / BOTONES -->
          <div class="flex justify-between items-center border-b border-slate-300 pb-2 mb-4">
            <div class="flex gap-2">
              <!-- Botón Editar Horario -->
              <button 
                @click="mostrarModoJustificacion = false"
                :class="[
                  'px-3 py-1 rounded-md text-sm font-medium transition-colors',
                  !mostrarModoJustificacion 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                ]"
              >
                📅 Editar Horario
              </button>
              <!-- Botón Justificar Falta -->
              <button 
                @click="cambiarAModoJustificacion"
                :class="[
                  'px-3 py-1 rounded-md text-sm font-medium transition-colors',
                  mostrarModoJustificacion 
                    ? 'bg-green-500 text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                ]"
              >
                📝 Justificar Falta
              </button>
            </div>
            <button @click="cerrarModalEdicion" class="text-gray-400 hover:text-gray-600">
              ✕
            </button>
          </div>

          <!-- ========== MODO EDICIÓN DE HORARIO (CONTENIDO ORIGINAL) ========== -->
          <div v-if="!mostrarModoJustificacion">
            <!-- Información del horario actual -->
            <div class="flex flex-col p-2 text-slate-700">
              <div class="py-2 border-b border-slate-300 flex justify-between">
                <div>📅 Editar Horario - {{ formatFechaParaPeriodo(eventoSeleccionado?.startStr) }}</div>
              </div>
              <div class="flex justify-between py-2"> 
                <div class="">Código : <span class="p-2 font-semibold">{{ eventoSeleccionado?.extendedProps?.codigo_horario || 'Sin asignar' }}</span></div>
                <div class="">Horas : <span class="p-2 font-semibold">{{ eventoSeleccionado?.extendedProps?.horas_trabajo || 0 }}h</span></div>                    
              </div>  
              <div class=""><span class="font-semibold">{{ eventoSeleccionado?.extendedProps?.descripcion_horario || 'Sin descripción' }}</span></div>                  
            </div>

            <!-- Detalles del horario -->
            <div v-if="detallesHorarioSeleccionado.length > 0" class="pb-6 border-b border-slate-300">
              <div class="overflow-y-auto grid grid-cols-4 gap-2 justify-between">
                <div v-for="detalle in detallesHorarioSeleccionado" :key="detalle.deho_id" class="bg-slate-50 border border-slate-300 rounded-md text-xs">
                  <div class="flex flex-col justify-between items-center p-2">
                    <span>{{ detalle.entrada_salida === 'E' ? '🟢 Entrada' : '🔴 Salida' }}</span>
                    <span>{{ formatHora(detalle.hora) }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Selector de nuevo horario -->
            <div class="mb-6">
              <label class="block text-sm font-semibold text-red-700 my-2"> Seleccionar Nuevo Horario</label>
              <div class="relative">
                <select 
                  v-model="nuevoCodigoHorario"
                  class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white"
                  :disabled="cargandoHorarios"
                >
                  <option value="">Seleccionar...</option>
                  <option 
                    v-for="horario in horariosDisponibles" 
                    :key="horario.hora_id" 
                    :value="horario.codigo"
                  >
                    {{ horario.codigo }} - {{ horario.descripcion }} ({{ horario.horas_trabajo }}h)
                  </option>
                </select>
              </div>
              <div v-if="cargandoHorarios" class="text-xs text-blue-600 mt-1"> Cargando...</div>
            </div>

            <!-- Detalles del horario seleccionado -->
            <div v-if="detallesHorarioSeleccionado.length > 0" class="mb-6">
              <div class="space-y-2 max-h-40 overflow-y-auto">
                <div v-for="detalle in detallesHorarioSeleccionado" :key="detalle.deho_id" class="p-2 bg-white border rounded text-xs">
                  <div class="flex justify-between">
                    <span>{{ detalle.entrada_salida === 'E' ? '🟢 Entrada' : '🔴 Salida' }}</span>
                    <span>{{ formatHora(detalle.hora) }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Botones modo edición -->
            <div class="flex space-x-3">
              <button @click="cerrarModalEdicion" class="flex-1 p-2 bg-gray-500 text-white rounded">Cancelar</button>
              <button
                @click="guardarNuevoHorario"
                :disabled="!nuevoCodigoHorario || guardandoCambioHorario"
                class="flex-1 p-2 bg-green-500 text-white rounded disabled:opacity-50"
              >
                <span v-if="guardandoCambioHorario">Guardando...</span>
                <span v-else>💾 Guardar Cambios</span>
              </button>
            </div>
          </div>

          <!-- ========== MODO JUSTIFICACIÓN DE FALTA (NUEVO) ========== -->
          <div v-else>
            <!-- Información de la falta -->
            <div class="mb-4 p-3 bg-red-50 rounded-lg border border-red-200">
              <p class="text-sm text-red-700">
                <span class="font-bold">Fecha de falta:</span> {{ formatFechaParaPeriodo(eventoSeleccionado?.startStr) }}
              </p>
              <p class="text-sm text-red-700">
                <span class="font-bold">Empleado:</span> {{ datosCalendario?.empleado?.nombre_completo || 'Cargando...' }}
              </p>
              <p class="text-sm text-red-700">
                <span class="font-bold">Código horario:</span> {{ eventoSeleccionado?.extendedProps?.codigo_horario || 'Sin asignar' }}
              </p>
            </div>

            <!-- Información de justificación existente -->
            <div v-if="justificacionExistente" class="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <p class="text-sm font-semibold text-blue-800">📋 Justificación existente</p>
              <p class="text-sm"><span class="font-medium">Memo:</span> {{ justificacionExistente.numero_memo }}</p>
              <p class="text-sm"><span class="font-medium">Justificado por:</span> {{ justificacionExistente.usuario_justifica }}</p>
              <p class="text-sm"><span class="font-medium">Fecha:</span> {{ formatFecha(justificacionExistente.fecha_justificacion) }}</p>
              <p class="text-sm text-red-600 font-semibold mt-2">⚠️ Esta falta ya está justificada. No se puede modificar.</p>
            </div>

            <!-- Formulario de justificación -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Número de Memorando *
              </label>
              <input
                v-model="numeroMemo"
                type="text"
                class="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Ej: MEMO-2024-001"
                :class="{ 'border-red-500': errorMemo, 'bg-gray-100': justificacionExistente }"
                :disabled="!!justificacionExistente"
              />
              <p v-if="errorMemo" class="text-xs text-red-500 mt-1">El número de memorando es requerido</p>
            </div>

            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Observación (opcional)
              </label>
              <textarea
                v-model="observacionJustificacion"
                rows="3"
                class="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                :class="{ 'bg-gray-100': justificacionExistente }"
                placeholder="Motivo de la justificación, documento soporte, etc..."
                :disabled="!!justificacionExistente"
              ></textarea>
            </div>

            <!-- Botones modo justificación -->
            <div class="flex space-x-3 mt-4">
              <button 
                @click="mostrarModoJustificacion = false" 
                class="flex-1 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
              >
                ← Volver
              </button>
              <button
                v-if="!justificacionExistente"
                @click="guardarJustificacion"
                :disabled="guardandoJustificacion"
                class="flex-1 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span v-if="guardandoJustificacion" class="flex items-center justify-center">
                  <div class="loader-spinner-small mr-2"></div>
                  Guardando...
                </span>
                <span v-else>✅ Justificar Falta</span>
              </button>
              <button
                v-else
                disabled
                class="flex-1 py-2 bg-gray-400 text-white rounded-lg cursor-not-allowed"
              >
                🔒 Ya Justificada
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de Asignación -->
    <div v-if="mostrarModalAsignacion" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        <div class="p-6">
          <h3 class="text-lg font-semibold text-gray-800 mb-4">
            📅 Asignar {{ horarioParaAsignar?.codigo }}
          </h3>
          <div class="mb-4 p-3 bg-blue-50 rounded border border-blue-200">
            <p class="text-sm">{{ horarioParaAsignar?.descripcion }}</p>
          </div>
          <div class="mb-6">
            <label class="block text-sm font-medium mb-2">Fecha</label>
            <input
              type="date"
              v-model="fechaParaAsignacion"
              class="w-full p-2 border rounded"
              :min="fechaInicio"
              :max="fechaFin"
            />
          </div>
          <div class="flex space-x-3">
            <button @click="cancelarAsignacion" class="flex-1 p-2 bg-gray-500 text-white rounded">Cancelar</button>
            <button
              @click="asignarHorarioAFecha"
              :disabled="!fechaParaAsignacion"
              class="flex-1 p-2 bg-green-500 text-white rounded disabled:opacity-50"
            >
              Asignar
            </button>
          </div>
        </div>
      </div>
    </div>
    
  </div>
</template>

<script setup>

    import { ref, computed, onMounted, watch, nextTick } from 'vue'
    import FullCalendar from '@fullcalendar/vue3'
    import dayGridPlugin from '@fullcalendar/daygrid'
    import interactionPlugin from '@fullcalendar/interaction'
    import esLocale from '@fullcalendar/core/locales/es'
    import api from '@/services/api'
    import apiLocal from '@/services/apiLocal2'
    import Swal from 'sweetalert2'
    import { usePermissions } from '@/composables/usePermissions'

    const props = defineProps({
        abierto: { type: Boolean, default: false },
        empleado: { type: Object, default: null },
        departamento: { type: Object, default: null },
        mes: { type: String, default: null },
        tipoVisualizacion: { type: String, default: 'trabajador' },
        origen: { type: String, default: 'pagina' }
    })

    const emit = defineEmits(['cerrar', 'actualizado'])

    // Estados
    const filtrosExpandidos = ref(false)
    const departamentos = ref([])
    const empleados = ref([])
    const departamentoSeleccionado = ref(null)
    const empleadoSeleccionado = ref(null)
    const tipoVisualizacionLocal = ref(props.tipoVisualizacion)
    const mesSeleccionado = ref(props.mes || '')
    const fechaInicio = ref('')
    const fechaFin = ref('')
    const datosCalendario = ref(null)
    const eventosCalendario = ref([])
    const cambiosPendientes = ref({})
    const cargandoCalendario = ref(false)
    const guardandoCambios = ref(false)
    const generandoPDF = ref(false)
    const cargandoDepartamentos = ref(false)
    const cargandoEmpleados = ref(false)
    const cargandoGlobal = ref(false)
    const calendarRef = ref(null)
    const mostrarCalendario = ref(false)

    // 280320261609 INI
    const mostrarModoJustificacion = ref(false)  // false = editar horario, true = justificar
    const numeroMemo = ref('')
    const observacionJustificacion = ref('')
    const guardandoJustificacion = ref(false)
    const justificacionExistente = ref(null)  // Para cargar justificación existente
    // 280320261609 FIN


    // Modales
    const mostrarModalEdicion = ref(false)
    const eventoSeleccionado = ref(null)
    const nuevoCodigoHorario = ref('')
    const horariosDisponibles = ref([])
    const detallesHorarioSeleccionado = ref([])
    const cargandoHorarios = ref(false)
    const guardandoCambioHorario = ref(false)

    const mostrarModalAsignacion = ref(false)
    const horarioParaAsignar = ref(null)
    const fechaParaAsignacion = ref('')

    // Permisos
    const { getUserData } = usePermissions()
    const usuario = computed(() => getUserData())
    const esADMIN = computed(() => usuario.value.codigo_jde === 1666)
    const esSHOD = computed(() => usuario.value.codigo_jde === 1000)
    const esHOD = computed(() => usuario.value.codigo_jde === 1001)
    const esSTAFF = computed(() => !usuario.value.codigo_jde || 
    (usuario.value.codigo_jde !== 1666 && 
    usuario.value.codigo_jde !== 1000 && 
    usuario.value.codigo_jde !== 1001))

    // Computed
    const mostrarSelectorDepartamento = computed(() => esADMIN.value || esSHOD.value || esHOD.value)
    const mostrarSelectorEmpleado = computed(() => tipoVisualizacionLocal.value === 'trabajador' || esSTAFF.value)

    const esModoFaltas = computed(() => props.origen === 'faltas')

    const filtrosValidos = computed(() => {
        if (esSTAFF.value) return mesSeleccionado.value
        else if (esHOD.value) return mesSeleccionado.value && departamentoSeleccionado.value
        else if (esSHOD.value) {
            return tipoVisualizacionLocal.value === 'departamento'
            ? mesSeleccionado.value && departamentoSeleccionado.value
            : mesSeleccionado.value && departamentoSeleccionado.value && empleadoSeleccionado.value
        } else if (esADMIN.value) {
            return tipoVisualizacionLocal.value === 'departamento'
            ? mesSeleccionado.value && departamentoSeleccionado.value
            : mesSeleccionado.value && departamentoSeleccionado.value && empleadoSeleccionado.value
        }
        return false
    })

    const filtrosActivosCount = computed(() => {
        let count = 0
        if (tipoVisualizacionLocal.value !== 'departamento') count++
        if (departamentoSeleccionado.value) count++
        if (empleadoSeleccionado.value) count++
        if (mesSeleccionado.value) count++
        return count
        })

        const mesMinimo = computed(() => '2022-01')
        const mesMaximo = computed(() => {
        const hoy = new Date()
        return `${hoy.getFullYear()}-${(hoy.getMonth() + 1).toString().padStart(2, '0')}`
    })

    const nombreMesActual = computed(() => {
        if (!mesSeleccionado.value) return ''
        const [a, m] = mesSeleccionado.value.split('-')
        return new Date(a, m - 1, 1).toLocaleString('es', { month: 'long', year: 'numeric' })
    })

    const diasPeriodo = computed(() => {
        if (!fechaInicio.value || !fechaFin.value) return 0
        const start = parseFechaLocal(fechaInicio.value)
        const end = parseFechaLocal(fechaFin.value)
        return Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1
    })

    const totalHorasPlanificadas = computed(() => {
        return eventosCalendario.value.reduce((sum, e) => sum + (e.extendedProps?.horas_trabajo || 0), 0)
    })

    const esPeriodoHistorico = computed(() => {
        if (!fechaFin.value) return false
        return parseFechaLocal(fechaFin.value) < new Date()
    })

    const validacionHoras = computed(() => {
        if (!esPeriodoHistorico.value) {
            return { esValido: true, texto: 'Válido', clase: 'text-green-600' }
        }
        const ok = Math.abs(totalHorasPlanificadas.value - 160) < 0.01
        return {
            esValido: ok,
            texto: ok ? 'Válido (160h)' : `Inválido (${totalHorasPlanificadas.value}h)`,
            clase: ok ? 'text-green-600' : 'text-red-600',
            div: ok ? 'bg-green-100' : 'bg-red-100',
        }
    })

    const hayCambiosPendientes = computed(() => Object.keys(cambiosPendientes.value).length > 0)
        const leyendaHorarios = computed(() => datosCalendario.value?.horarios_disponibles?.slice(0, 6) || [])
        const horarioSeleccionadoInfo = computed(() => {
        return horariosDisponibles.value.find(h => h.codigo === nuevoCodigoHorario.value)
    })

    const calendarOptionsCompact = computed(() => ({
        plugins: [dayGridPlugin, interactionPlugin],
        initialView: 'dayGridMonth',
        locale: esLocale,
        events: eventosCalendario.value,
        editable: false,
        droppable: false,
        selectable: true,
        dayMaxEvents: 4,
        // headerToolbar: { left: 'prev,next', center: 'title', right: '' },
        eventClick: onEventClick,
        eventContent: renderEventContentCompact,
        height: '100%',
        eventOrder: "tipo,start",
        eventDisplay: 'block',
        initialDate: mesSeleccionado.value ? `${mesSeleccionado.value}-01` : null,
        dayHeaderContent: (arg) => arg.text.substring(0, 2)
    }))

    // Funciones
    const cerrar = () => {
        if (hayCambiosPendientes.value) {
            Swal.fire({
            title: '¿Cerrar?',
            text: 'Tienes cambios sin guardar.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, cerrar',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#EF4444'
            }).then((res) => {
            if (res.isConfirmed) emit('cerrar')
            })
        } else {
            emit('cerrar')
        }
    }

    const calcularFechasDelMes = (mesAnio) => {
        if (!mesAnio) return { inicio: '', fin: '' }
        const [a, m] = mesAnio.split('-').map(Number)
        const ini = new Date(a, m - 1, 1)
        const fin = new Date(a, m, 0)
        return {
            inicio: ini.toISOString().split('T')[0],
            fin: fin.toISOString().split('T')[0]
        }
    }

    const parseFechaLocal = (f) => {
        if (!f) return null
        const [a, m, d] = f.split('-').map(Number)
        return new Date(a, m - 1, d)
    }

    const formatFechaParaPeriodo = (f) => {
        if (!f) return ''
        const [a, m, d] = f.split('T')[0].split('-')
        return `${d}/${m}/${a}`
    }

    const formatHora = (h) => {
        if (!h) return ''
        return new Date(h).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', hour12: false })
        }

        const generarColorHorario = (codigo) => {
        const colores = {
            'AG': '#3B82F6', 'AD': '#10B981', 'VA': '#F59E0B', 'VI': '#EF4444',
            'TE': '#8B5CF6', 'LI': '#06B6D4', 'DO': '#F97316', 'FE': '#EC4899'
        }
        return colores[codigo] || '#6B7280'
    }

    const renderEventContentCompact = (info) => {
        const tipo = info.event.extendedProps?.tipo

        // 👤 Horario planificado
        if (tipo === 'horario_planificado') {
            const horas = info.event.extendedProps.horas_trabajo || '0';
            const codigo = info.event.extendedProps.codigo_horario || '??';
            const rango = info.event.extendedProps.rango_horario || '??-??';
            const texto = `<span class="">${horas}h</span><span class="rounded-full px-0.5 font-bold mx-1 bg-white">${codigo}</span><span class="">${rango}</span>`;
            return {
                html: `<div class="p-1 text-xs border border-gray-600 rounded-md" style="background-color: ${info.event.backgroundColor}">
                    <div class="font-semibold text-center text-black truncate">${texto}</div>
                </div>`
            }
        }




        // ⏰ Timbre (nuevo y corregido)
        if (tipo === 'timbre') {
            const accion = info.event.extendedProps?.accion
            const hora = info.event.extendedProps?.hora
            const accionTexto = mapearAccionTimbre(accion)

            // Evitar "undefined"
            const horaMostrar = hora || '??'
            const accionMostrar = accion !== undefined ? accionTexto : 'Sin acción'

            return {
            html: `<div class="grid grid-cols-2 gap-1 p-1 text-xs bg-gray-100 rounded border border-gray-300">
            <div class="font-mono text-gray-800">${horaMostrar}|${accionMostrar}</div>
        </div>`
            }
        }

        // ➕ Día sin planificación
        if (tipo === 'sin_planificacion') {
            return { html: '<div class="p-2 text-xs text-gray-400">+</div>' }
        }

        // 🧩 Otros tipos (fallback)
        return {
            html: `<div class="fc-event-content p-1 text-xs">
            <div class="font-semibold truncate">${info.event.extendedProps?.codigo_horario || info.event.title || 'Evento'}</div>
            </div>`
        }
    }

    // const onEventClick = async (info) => {
    //     eventoSeleccionado.value = info.event
    //     nuevoCodigoHorario.value = info.event.extendedProps.codigo_horario || ''
    //     if (horariosDisponibles.value.length === 0) await cargarHorariosDisponibles()
    //     if (nuevoCodigoHorario.value) {
    //         const h = horariosDisponibles.value.find(x => x.codigo === nuevoCodigoHorario.value)
    //         if (h) await cargarDetallesHorario(h.hora_id)
    //     }
    //     mostrarModalEdicion.value = true
    // }

    const onEventClick = async (info) => {
        eventoSeleccionado.value = info.event
        nuevoCodigoHorario.value = info.event.extendedProps.codigo_horario || ''
        
        // Resetear modo justificación
        mostrarModoJustificacion.value = false
        numeroMemo.value = ''
        observacionJustificacion.value = ''
        justificacionExistente.value = null
        errorMemo.value = false
        
        if (horariosDisponibles.value.length === 0) await cargarHorariosDisponibles()
        if (nuevoCodigoHorario.value) {
            const h = horariosDisponibles.value.find(x => x.codigo === nuevoCodigoHorario.value)
            if (h) await cargarDetallesHorario(h.hora_id)
        }
        mostrarModalEdicion.value = true
    }



    const registrarCambio = (fecha, codigo) => {
        cambiosPendientes.value[fecha] = codigo
    }

    const obtenerDepaId = (d) => d?.depa_id || d?.id || null

    // === LÓGICA DE CARGA ===

    const cargarDepartamentos = async () => {
        cargandoDepartamentos.value = true
        try {
            let res
            if (esADMIN.value) {
            res = await apiLocal.get('/departamentos/')
            } else if (esSHOD.value) {
            res = await apiLocal.get(`/departamentos/hijos/${usuario.value.depa_id}`)
            } else if (esHOD.value) {
            res = await apiLocal.get('/departamentos/', {
                params: { usuario_rol: 'HOD', usuario_depa_id: usuario.value.depa_id }
            })
            if (res.data.length) departamentoSeleccionado.value = res.data[0]
            }
            departamentos.value = res?.data || []
        } catch (e) {
            Swal.fire('Error', 'No se cargaron departamentos', 'error')
        } finally {
            cargandoDepartamentos.value = false
        }
    }

    const cargarEmpleados = async () => {
        if (esSTAFF.value) {
            const res = await apiLocal.get('/mi-informacion/')
            empleados.value = [res.data]
            empleadoSeleccionado.value = res.data
            return
        }
        if (!departamentoSeleccionado.value) {
            empleados.value = []
            empleadoSeleccionado.value = null
            return
        }
        cargandoEmpleados.value = true
        try {
            let res, depaId = obtenerDepaId(departamentoSeleccionado.value)
            if (esADMIN.value) {
            res = await apiLocal.get('/empleados-por-departamento/', { params: { depa_id: depaId } })
            } else if (esSHOD.value) {
            res = await apiLocal.get('/empleados-por-jerarquia/', { params: { depa_id_padre: usuario.value.depa_id } })
            } else if (esHOD.value) {
            res = await apiLocal.get('/empleados-por-departamento/', { params: { depa_id: depaId } })
            }
            empleados.value = res?.data || []
            if (empleados.value.length && tipoVisualizacionLocal.value === 'trabajador') {
            empleadoSeleccionado.value = empleados.value[0]
            }
        } catch (e) {
            Swal.fire('Error', 'No se cargaron empleados', 'error')
        } finally {
            cargandoEmpleados.value = false
        }
    }

    const cargarCalendario = async () => {
        if (!esModoFaltas.value && !filtrosValidos.value) return

        // Si es modo faltas, validar que los props necesarios existan
        if (esModoFaltas.value && (!props.mes || !props.empleado)) {
            // console.warn('Modo faltas sin mes o empleado')
            return
        }

        const fechas = calcularFechasDelMes(mesSeleccionado.value)
        if (!fechas.inicio || !fechas.fin) {
            Swal.fire('Error', 'Mes seleccionado inválido', 'error')
            return
        }

        fechaInicio.value = fechas.inicio
        fechaFin.value = fechas.fin

        cargandoCalendario.value = true
        cargandoGlobal.value = true
        cambiosPendientes.value = {}

        try {
            let params = {
            fecha_inicio: fechaInicio.value,
            fecha_fin: fechaFin.value,
            mes: mesSeleccionado.value
            }
            if (tipoVisualizacionLocal.value === 'departamento' || esHOD.value || esSHOD.value) {
            params.depa_id = obtenerDepaId(departamentoSeleccionado.value)
            } else {
            params.empleado_id = empleadoSeleccionado.value?.empl_id
            }
            if (esSHOD.value) {
            params.modo_shod = true
            params.depa_padre_id = usuario.value.depa_id
            } else if (esADMIN.value) {
            params.modo_admin = true
            }

            const res = await apiLocal.get('/calendario-asistencias/', { params })
            datosCalendario.value = res.data
            eventosCalendario.value = res.data.eventos || []
            mostrarCalendario.value = true

            if (datosCalendario.value.horarios_disponibles) {
            datosCalendario.value.horarios_disponibles = datosCalendario.value.horarios_disponibles.map(h => ({
                ...h,
                color: generarColorHorario(h.codigo)
            }))
            }
        } catch (e) {
            Swal.fire('Error', 'No se cargó el calendario', 'error')
            mostrarCalendario.value = false
        } finally {
            cargandoCalendario.value = false
            cargandoGlobal.value = false
        }
    }

    const cargarHorariosDisponibles = async () => {
        cargandoHorarios.value = true
        try {
            const res = await apiLocal.get('/horarios-disponibles/')
            horariosDisponibles.value = res.data.map(h => ({ ...h, color: generarColorHorario(h.codigo) }))
        } catch (e) {
            Swal.fire('Error', 'No se cargaron horarios', 'error')
        } finally {
            cargandoHorarios.value = false
        }
    }

    const cargarDetallesHorario = async (id) => {
        try {
            const res = await apiLocal.get(`/detalles-horario/${id}/`)
            detallesHorarioSeleccionado.value = res.data
        } catch (e) {
            detallesHorarioSeleccionado.value = []
        }
    }

    // Mapear timbres
    const mapearAccionTimbre = (accion) => {
            const mapa = {
                0: 'Entra',
                1: 'Sale',
                2: 'Fin Alim',
                3: 'Ini Alim',
                99: 'Desconoc.'
            }
            return mapa[accion] || `Acción ${accion}`
    }

    const formatearRangoHorario = (detalles) => {
        if (!detalles || detalles.length === 0) return ''
        const entradas = detalles
            .filter(d => d.entrada_salida === 'E')
            .map(d => new Date(d.hora))
            .sort((a, b) => a - b)
        const salidas = detalles
            .filter(d => d.entrada_salida === 'S')
            .map(d => new Date(d.hora))
            .sort((a, b) => b - a)

        const inicio = entradas.length ? formatHora(entradas[0].toISOString()) : '??'
        const fin = salidas.length ? formatHora(salidas[0].toISOString()) : '??'
        return `${inicio}-${fin}`
    }

    // === MODALES ===

    const cancelarEdicion = () => {
        mostrarModalEdicion.value = false
        eventoSeleccionado.value = null
        nuevoCodigoHorario.value = ''
        detallesHorarioSeleccionado.value = []
        cerrarModalEdicion()
    }

    const errorMemo = ref(false)

    const guardarNuevoHorario = async () => {
        if (!nuevoCodigoHorario.value || !eventoSeleccionado.value) return
        guardandoCambioHorario.value = true
        try {
            const fecha = eventoSeleccionado.value.startStr.split('T')[0]
            const horario = horariosDisponibles.value.find(h => h.codigo === nuevoCodigoHorario.value)
            if (!horario) throw new Error('Horario no encontrado')

            await apiLocal.put('/actualizar-horario-calendario/', {
                fecha,
                codigo_horario: nuevoCodigoHorario.value,
                empleado_id: datosCalendario.value.empleado.id,
                hora_id: horario.hora_id
            })

            const api = calendarRef.value.getApi()
            const ev = api.getEventById(eventoSeleccionado.value.id)
            if (ev) {
                ev.setProp('title', `${nuevoCodigoHorario.value}`)
                ev.setProp('color', horario.color)
                ev.setExtendedProp('codigo_horario', nuevoCodigoHorario.value)
                ev.setExtendedProp('descripcion_horario', horario.descripcion)
                ev.setExtendedProp('horas_trabajo', horario.horas_trabajo)
            }

            registrarCambio(fecha, nuevoCodigoHorario.value)
            Swal.fire('Éxito', 'Horario actualizado', 'success')
            cancelarEdicion()
            emit('actualizado')
        } catch (e) {
            Swal.fire('Error', 'No se guardó el horario', 'error')
        } finally {
            guardandoCambioHorario.value = false
        }
    }

    const seleccionarHorarioParaAsignar = (h) => {
        horarioParaAsignar.value = h
        fechaParaAsignacion.value = ''
        mostrarModalAsignacion.value = true
    }

    const cancelarAsignacion = () => {
        mostrarModalAsignacion.value = false
        horarioParaAsignar.value = null
        fechaParaAsignacion.value = ''
    }

    const asignarHorarioAFecha = async () => {
        if (!horarioParaAsignar.value || !fechaParaAsignacion.value) return
        try {
            const fecha = fechaParaAsignacion.value
            const h = horarioParaAsignar.value

            const nuevoEvento = {
                id: `asistencia_${fecha}`,
                title: h.codigo,
                start: fecha,
                allDay: true,
                color: h.color,
                extendedProps: {
                    codigo_horario: h.codigo,
                    descripcion_horario: h.descripcion,
                    horas_trabajo: h.horas_trabajo
                }
            }

            const api = calendarRef.value.getApi()
            api.addEvent(nuevoEvento)
            registrarCambio(fecha, h.codigo)
            Swal.fire('Éxito', 'Horario asignado', 'success')
            cancelarAsignacion()
            emit('actualizado')
        } catch (e) {
            Swal.fire('Error', 'No se asignó el horario', 'error')
        }
    }

    // === GUARDADO MASIVO ===
    const guardarCambios = async () => {
        if (esPeriodoHistorico.value && !validacionHoras.value.esValido) {
            Swal.fire('Validación', 'Período histórico debe sumar 160h', 'warning')
            return
        }
        guardandoCambios.value = true
        cargandoGlobal.value = true
        try {
            const cambios = Object.entries(cambiosPendientes.value).map(([f, c]) => ({
                fecha: f,
                codigo_horario: c,
                empleado_id: datosCalendario.value.empleado.id
                }))
                for (const c of cambios) {
                await apiLocal.put('/actualizar-horario-calendario/', c)
            }
            cambiosPendientes.value = {}
            await cargarCalendario()
            emit('actualizado')
            Swal.fire('Éxito', 'Cambios guardados', 'success')
        } catch (e) {
            Swal.fire('Error', 'No se guardaron los cambios', 'error')
        } finally {
            guardandoCambios.value = false
            cargandoGlobal.value = false
        }
    }

    const revertirCambios = () => {
        Swal.fire({
            title: '¿Revertir cambios?',
            text: 'Se perderán todos los cambios no guardados',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí',
            cancelButtonText: 'No'
        }).then((res) => {
            if (res.isConfirmed) {
            cambiosPendientes.value = {}
            cargarCalendario()
            emit('actualizado')
            }
        })
    }

    const exportarPDF = async () => {
        generandoPDF.value = true
        cargandoGlobal.value = true
        try {
            let params = {
            fecha_inicio: fechaInicio.value,
            fecha_fin: fechaFin.value,
            tipo_reporte: tipoVisualizacionLocal.value
            }
            if (tipoVisualizacionLocal.value === 'departamento' || esHOD.value || esSHOD.value) {
            params.depa_id = obtenerDepaId(departamentoSeleccionado.value)
            } else {
            params.empleado_id = empleadoSeleccionado.value?.empl_id
            }
            if (esSHOD.value) {
            params.modo_shod = true
            params.depa_padre_id = usuario.value.depa_id
            } else if (esADMIN.value) {
            params.modo_admin = true
            }

            const res = await apiLocal.get('/reporte-horarios-pdf/', { params, responseType: 'blob' })
            const url = URL.createObjectURL(res.data)
            const a = document.createElement('a')
            a.href = url
            a.download = `horarios_${mesSeleccionado.value}.pdf`
            a.click()
            URL.revokeObjectURL(url)
            Swal.fire('Éxito', 'PDF descargado', 'success')
        } catch (e) {
            Swal.fire('Error', 'No se generó el PDF', 'error')
        } finally {
            generandoPDF.value = false
            cargandoGlobal.value = false
        }
    }

    // === INICIALIZACIÓN ===
    const inicializarDesdeProps = async () => {
        // console.log('Inicializando drawer desde props:', { mes: props.mes, empleado: props.empleado, origen: props.origen })
        // Forzar actualización de los valores locales desde props
        mesSeleccionado.value = props.mes || ''
        departamentoSeleccionado.value = props.departamento || null
        empleadoSeleccionado.value = props.empleado || null
        tipoVisualizacionLocal.value = props.tipoVisualizacion || 'trabajador'

        await nextTick() // ✅ Esperar a que Vue actualice el DOM y reactividad

        // Si es modo faltas y tenemos los datos mínimos, cargar calendario
        if (esModoFaltas.value && props.mes && props.empleado) { await cargarCalendario()}
    }

    // MODAL LISTAR  HORARIOS
    
    // Agrega estas propiedades al componente
    const mostrarModalResumen = ref(false)
    const horariosCompletos = ref([])
    const cargandoHorariosCompletos = ref(false)
    const filtroHorarios = ref('')
    const ordenarPor = ref('codigo')

    // Agrega estos computed properties
    const horariosFiltrados = computed(() => {
        if (!horariosCompletos.value.length) return []
        
        let resultados = [...horariosCompletos.value]
        
        // Aplicar filtro
        if (filtroHorarios.value) {
            const termino = filtroHorarios.value.toLowerCase()
            resultados = resultados.filter(h => 
            h.codigo.toLowerCase().includes(termino) ||
            h.descripcion.toLowerCase().includes(termino)
            )
        }
    
        // Aplicar orden
        if (ordenarPor.value === 'codigo') {
            resultados.sort((a, b) => a.codigo.localeCompare(b.codigo))
        } else if (ordenarPor.value === '-codigo') {
            resultados.sort((a, b) => b.codigo.localeCompare(a.codigo))
        } else if (ordenarPor.value === 'horas') {
            resultados.sort((a, b) => a.total_horas - b.total_horas)
        } else if (ordenarPor.value === '-horas') {
            resultados.sort((a, b) => b.total_horas - a.total_horas)
        }
        
        return resultados
    })

    const horariosUsados = computed(() => {
        // Contar cuántos días se ha usado cada horario en el mes actual
        const conteo = {}
        eventosCalendario.value.forEach(evento => {
            if (evento.extendedProps?.tipo === 'horario_planificado') {
            const codigo = evento.extendedProps.codigo_horario
            conteo[codigo] = (conteo[codigo] || 0) + 1
            }
        })
        return conteo
    })

    const totalHorasDisponibles = computed(() => { return horariosCompletos.value.reduce((sum, h) => sum + h.total_horas, 0).toFixed(1) })

    // Agrega este método para cargar los horarios completos
    const cargarHorariosCompletosConRangos = async () => {
        cargandoHorariosCompletos.value = true
        try {
            const res = await apiLocal.get('/horarios-completos-con-rangos/')
            horariosCompletos.value = res.data.map(h => ({
            ...h,
            color: generarColorHorario(h.codigo)
            }))
        } catch (e) {
            // console.error('Error cargando horarios completos:', e)
            Swal.fire('Error', 'No se pudieron cargar los horarios completos', 'error')
        } finally { cargandoHorariosCompletos.value = false}
    }

    // Modifica el método para abrir el modal
    const mostrarResumenHorarios = async () => {
        if (horariosCompletos.value.length === 0) {
            await cargarHorariosCompletosConRangos()
        }
        mostrarModalResumen.value = true
    }

    // Método para exportar la lista (opcional)
    const exportarListaHorarios = () => {
        const headers = ['Código', 'Descripción', 'Horas Totales', 'Rango Entrada-Salida', 'ID']
        const data = horariosFiltrados.value.map(h => [
            h.codigo,
            h.descripcion,
            h.horas_formato,
            h.rango_entrada_salida,
            h.hora_id
        ])
        
        const csvContent = [
            headers.join(','),
            ...data.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n')
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `horarios_disponibles_${new Date().toISOString().split('T')[0]}.csv`
        link.click()
        URL.revokeObjectURL(url)
        
        Swal.fire('Éxito', 'Lista de horarios exportada', 'success')
    }

    // 280320261609 INI Cambiar al modo justificación
    const cambiarAModoJustificacion = async () => {
        mostrarModoJustificacion.value = true
        errorMemo.value = false
        await cargarJustificacionExistente()
    }

    // Cargar justificación existente
    const cargarJustificacionExistente = async () => {
        if (!datosCalendario?.empleado?.empl_id || !eventoSeleccionado?.startStr) return
        
        try {
            const fecha = eventoSeleccionado.value.startStr.split('T')[0]
            const response = await api.get(`/faltas/consultar/${datosCalendario.value.empleado.empl_id}/${fecha}`)
            
            if (response.data.justificada) {
                justificacionExistente.value = response.data
                numeroMemo.value = response.data.numero_memo
                observacionJustificacion.value = response.data.observacion || ''
                // Mostrar quién justificó
                console.log('📋 Justificación existente por:', response.data.usuario_justifica)
            } else {
                justificacionExistente.value = null
                numeroMemo.value = ''
                observacionJustificacion.value = ''
            }
        } catch (error) {
            console.error('Error cargando justificación:', error)
            justificacionExistente.value = null
        }
    }



    // Guardar justificación
    const guardarJustificacion = async () => {
      if (!numeroMemo.value.trim()) {
          errorMemo.value = true
          return
      }
      errorMemo.value = false
      
      guardandoJustificacion.value = true
      
      try {
          const fecha = eventoSeleccionado.value.startStr.split('T')[0]
          
          // 🔥 OBTENER USUARIO DESDE 'user' (NO user_data)
          let usuarioNombre = "Sistema"
          let usuarioId = null
          
          const userStr = localStorage.getItem('user')
          console.log('🔍 userStr:', userStr)
          
          if (userStr) {
              try {
                  const user = JSON.parse(userStr)
                  console.log('🔍 user parseado:', user)
                  
                  // Construir nombre completo desde nombre y apellido
                  if (user.nombre && user.apellido) {
                      usuarioNombre = `${user.nombre} ${user.apellido}`
                  } else if (user.nombre_completo) {
                      usuarioNombre = user.nombre_completo
                  } else if (user.nombre) {
                      usuarioNombre = user.nombre
                  }
                  
                  usuarioId = user.empl_id || user.id
                  console.log('👤 Usuario desde user:', usuarioNombre, '(ID:', usuarioId, ')')
              } catch(e) {
                  console.error('Error parsing user:', e)
              }
          }
          
          console.log('👤 Usuario FINAL para justificación:', usuarioNombre)
          
          const response = await api.post('/faltas/justificar', {
              empleado_id: datosCalendario.value.empleado.id,
              fecha: fecha,
              numero_memo: numeroMemo.value.trim(),
              observacion: observacionJustificacion.value.trim() || null,
              usuario_nombre: usuarioNombre,
              usuario_id: usuarioId  // ← Enviar también el ID
          })
          
          if (response.data.success) {
              Swal.fire('Éxito', response.data.message, 'success')
              
              // Actualizar el evento en el calendario
              const calendarApi = calendarRef.value.getApi()
              const ev = calendarApi.getEventById(eventoSeleccionado.value.id)
              if (ev && ev.extendedProps) {
                  ev.setExtendedProp('justificada', true)
                  ev.setExtendedProp('numero_memo', numeroMemo.value.trim())
                  ev.setProp('color', '#10B981')
              }
              
              mostrarModoJustificacion.value = false
              cerrarModalEdicion()
              emit('actualizado')
          } else {
              Swal.fire('Error', response.data.message || 'No se pudo justificar la falta', 'error')
          }
      } catch (error) {
          console.error('Error guardando justificación:', error)
          Swal.fire(
              'Error',
              error.response?.data?.detail || 'Error al conectar con el servidor',
              'error'
          )
      } finally {
          guardandoJustificacion.value = false
      }
    }




    // Cerrar modal de edición
    const cerrarModalEdicion = () => {
    mostrarModalEdicion.value = false
    mostrarModoJustificacion.value = false
    eventoSeleccionado.value = null
    nuevoCodigoHorario.value = ''
    detallesHorarioSeleccionado.value = []
    numeroMemo.value = ''
    observacionJustificacion.value = ''
    justificacionExistente.value = null
    errorMemo.value = false
    }










    // FIN MODAL LISTAR HORARIOS

    watch(() => props.abierto, (nuevo) => { if (nuevo) { inicializarDesdeProps()} })

    onMounted(() => { if (props.abierto) { inicializarDesdeProps()} })

    // Watchers para roles
    watch(() => usuario.value, async (usr) => {
        if (!usr.empl_id) return
        if (esSTAFF.value) {
            tipoVisualizacionLocal.value = 'trabajador'
            await cargarEmpleados()
        } else {
            tipoVisualizacionLocal.value = 'departamento'
            await cargarDepartamentos()
            if (esHOD.value && departamentos.value.length) {
            departamentoSeleccionado.value = departamentos.value[0]
            }
        }
    }, { immediate: true })

    watch(mesSeleccionado, (nuevo) => { if (nuevo && filtrosValidos.value) cargarCalendario() })

    watch(tipoVisualizacionLocal, async (nuevo) => {
        datosCalendario.value = null
        mostrarCalendario.value = false
        if (nuevo === 'trabajador') {
            if (departamentoSeleccionado.value) await cargarEmpleados()
        } else {
            empleados.value = []
            empleadoSeleccionado.value = null
        }
    })

    watch(departamentoSeleccionado, async (nuevo) => { if (nuevo && tipoVisualizacionLocal.value === 'trabajador') { await cargarEmpleados() }})

</script>

<style scoped>
    /* .loader-spinner-small {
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
    border: 4px solid #3B82F6;
    border-bottom-color: transparent;
    border-radius: 50%;
    display: inline-block;
    animation: rotation 1s linear infinite;
    }
    @keyframes rotation {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
    } */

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
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }

</style>