<!-- src/components/Talento/SolicitudesCalendario.vue -->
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
    <div class="grid grid-cols-1 md:grid-cols-6 gap-4 p-2">  
      <!-- Selector de Tipo de Reporte -->
      <div v-if="permisosUsuario.rol === 'ADMIN'" class="col-span-1">
        <label class="block text-sm font-medium text-gray-700 mb-1">Tipo de Visualización</label>
        <div class="relative">
          <select 
            v-model="tipoVisualizacion"
            class="h-8 w-full py-0 px-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white">
            <option value="departamento">Por Departamento</option>
            <option value="trabajador">Por Trabajador</option>
          </select>
          <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <span class="text-gray-400">📋</span>
          </div>
        </div>
      </div>
      <!-- Para USER y HOD, mostrar tipo fijo -->
      <div v-else class="col-span-1">
        <label class="block text-sm font-medium text-gray-700 mb-1">Tipo de Visualización</label>
        <div class="h-8 w-full py-1 px-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600">
          <span v-if="permisosUsuario.soloVerseASiMismo">👤 Mi Horario</span>
          <span v-else-if="permisosUsuario.soloVerSuDepartamento">🏢 Departamento</span>
        </div>
      </div>      
      <!-- Departamento -->
      <div v-if="mostrarSelectorDepartamento" class="col-span-1">
        <label class="block text-sm font-medium text-gray-700 mb-1">
          <span v-if="permisosUsuario.soloVerSuDepartamento">🏢 Mi Departamento</span>
          <span v-else>Departamento</span>
        </label>
        <div class="relative">
          <select 
            v-model="departamentoSeleccionado"
            :disabled="cargandoDepartamentos || permisosUsuario.soloVerSuDepartamento"
            @change="onDepartamentoChange"
            class="h-8 w-full py-0 px-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 transition-all duration-200 appearance-none bg-white"
          >
            <option value="">Seleccionar departamento...</option>
            <option v-for="depto in departamentos" :key="depto.id" :value="depto">
              {{ depto.nombre }}
            </option>
          </select>
          <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <span class="text-gray-400">🏢</span>
          </div>
        </div>
        <div v-if="permisosUsuario.soloVerSuDepartamento" class="text-xs text-blue-600 mt-1">
          ✅ Departamento asignado
        </div>
      </div>
      <!-- Empleado -->
      <div v-if="mostrarSelectorEmpleado" class="col-span-1">
        <label class="block text-sm font-medium text-gray-700 mb-1">
          <span v-if="permisosUsuario.soloVerseASiMismo">👤 Empleado</span>
          <span v-else>Trabajador</span>
        </label>
        <div class="relative">
          <select 
            v-model="empleadoSeleccionado"
            :disabled="cargandoEmpleados || permisosUsuario.soloVerseASiMismo || !hayEmpleadosCargados"
            class="h-8 w-full py-1 px-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 transition-all duration-200 appearance-none bg-white"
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
        <div v-if="permisosUsuario.soloVerseASiMismo" class="text-xs text-blue-600 mt-1">
          ✅ Visualizando sus datos
        </div>
        <div v-else-if="!hayEmpleadosCargados && tipoVisualizacion === 'trabajador'" class="text-xs text-orange-600 mt-1">
          ⚠️ Selecciona un departamento primero
        </div>
      </div>
      <!-- Selector de Mes - INPUT TYPE MONTH -->
      <div class="col-span-1">
        <label for="mes-selector" class="block text-sm font-medium text-gray-700 mb-1">Mes</label>
        <div class="relative">
          <input
            id="mes-selector"
            type="month"
            v-model="mesSeleccionado"
            class="h-8 w-full px-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white"
            :min="mesMinimo"
            :max="mesMaximo"
          />
          <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <span class="text-gray-400">📅</span>
          </div>
        </div>
      </div>
      <!-- Boton Actualizar Calendario -->
      <div class="col-span-1">
        <div class="mb-2 pb-4"></div>
        <button
          @click="cargarCalendario"
          :disabled="!filtrosValidos || cargandoCalendario"
          class="h-8 w-full bg-blue-500 hover:bg-blue-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center">
          <span v-if="cargandoCalendario" class="flex items-center">
            <div class="loader-spinner-small mr-2"></div>Cargando...
          </span>
          <span v-else class="flex items-center">🔄 Actualizar</span>
        </button>
      </div>
      <div class="col-span-full text-xs text-gray-600 pt-1 border-t border-gray-300 text-end"> 
        Período Seleccionado | Mes de {{ nombreMesActual }}
        <span class="text-blue-600 font-semibold">({{ diasPeriodo }} días)</span>
      </div>
    </div>

    <!-- Contenido principal del calendario -->
    <div v-if="datosCalendario && mostrarCalendario" class="flex-1 grid grid-cols-1 xl:grid-cols-4 gap-4 min-h-0">
      <!-- Panel lateral de controles -->
      <div class="bg-white rounded-lg shadow-md p-4 overflow-hidden">
        <h2 class="text-lg font-semibold text-gray-800 mb-4">🎛️ Controles del Calendario</h2>
        <!-- Información del empleado -->
        <div class="mb-6 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <h3 class="font-semibold text-blue-800 mb-2">👤 Información</h3>
          <p class="text-sm text-blue-700"><span class='font-semibold'>{{ datosCalendario.empleado.nombre_completo }}</span></p>
          <p class="text-xs text-blue-600">Cédula: <span class='font-semibold'>{{ datosCalendario.empleado.cedula }}</span></p>
          <p class="text-xs text-blue-600">Depto: <span class='font-semibold'>{{ datosCalendario.empleado.departamento }}</span></p>
        </div>
        
        
        <!-- Horarios disponibles -->
        <div class="mb-6">
          <h3 class="font-semibold text-gray-700 mb-3">🎨 Horarios Disponibles</h3>
          <div class="space-y-2 max-h-60 overflow-y-auto">
            <div 
              v-for="horario in horariosOrdenados" 
              :key="horario.codigo"
              class="p-2 rounded-lg border cursor-move transition-all duration-200 hover:shadow-md"
              :style="{ backgroundColor: horario.color + '20', borderColor: horario.color }"
              draggable="true"
              @dragstart="onDragStart(horario)"
              @click="mostrarDetallesHorario(horario)"
            >
              <div class="flex items-center justify-between">
                <span class="font-medium text-sm" :style="{ color: horario.color }">
                  {{ horario.codigo }}
                </span>
                <div class="flex items-center space-x-2">
                  <span class="text-xs bg-white px-1 rounded" :style="{ color: horario.color }">
                    {{ horario.horas_trabajo }}h
                  </span>
                  <span class="text-xs text-gray-400 cursor-help" title="Ver detalles">🔍</span>
                </div>
              </div>
              <div class="text-xs text-gray-600 mt-1">{{ horario.descripcion }}</div>
              
              <!-- Vista previa de detalles del horario -->
              <div v-if="horario.detalles && horario.detalles.length > 0" class="mt-2 pt-2 border-t border-gray-200">
                <div class="grid grid-cols-2 gap-1 text-xs">
                  <div v-for="detalle in horario.detalles.slice(0, 4)" :key="detalle.deho_id" 
                      class="flex items-center justify-between">
                    <span class="text-gray-500">
                      <span v-if="detalle.entrada_salida === 'E'">🟢 Ent</span>
                      <span v-else-if="detalle.entrada_salida === 'SA'">🍽️ Alm-I</span>
                      <span v-else-if="detalle.entrada_salida === 'EA'">🍽️ Alm-F</span>
                      <span v-else-if="detalle.entrada_salida === 'S'">🔴 Sal</span>
                      <span v-else>{{ detalle.entrada_salida }}</span>
                    </span>
                    <span class="font-mono text-gray-600">{{ formatHoraCorta(detalle.hora) }}</span>
                  </div>
                </div>
                <div v-if="horario.detalles.length > 4" class="text-xs text-gray-400 text-center mt-1">
                  +{{ horario.detalles.length - 4 }} más...
                </div>
                
                <!-- Indicadores especiales -->
                <div v-if="horario.tieneNocturno || horario.tieneEspecial" class="flex space-x-2 mt-1">
                  <span v-if="horario.tieneNocturno" class="text-xs text-purple-600">🌙 Nocturno</span>
                  <span v-if="horario.tieneEspecial" class="text-xs text-orange-600">⭐ Especial</span>
                </div>
              </div>
            </div>
          </div>
        </div>



        <!-- Estadísticas rápidas -->
        <div class="mb-6">
          <h3 class="font-semibold text-gray-700 mb-3">📊 Estadísticas</h3>
          <div class="space-y-2">
            <div class="flex justify-between text-sm">
              <span class="text-gray-600">Total días:</span>
              <span class="font-semibold">{{ eventosCalendario.length }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span class="text-gray-600">Horas planificadas:</span>
              <span class="font-semibold">{{ totalHorasPlanificadas }}h</span>
            </div>
            <div v-if="esPeriodoHistorico" class="flex justify-between text-sm">
              <span class="text-gray-600">Estado:</span>
              <span :class="validacionHoras.clase" class="font-semibold">{{ validacionHoras.texto }}</span>
            </div>
          </div>
        </div>
        <!-- Botones de acción -->
        <div class="space-y-2">
         
          
          <button
            @click="guardarCambios"
            :disabled="!hayCambiosPendientes || guardandoCambios"
            class="w-full p-2 bg-green-500 hover:bg-green-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
          >
            <span v-if="guardandoCambios" class="flex items-center">
              <div class="loader-spinner-small mr-2"></div>
              {{ esPeriodoHistorico ? 'Enviando Solicitud...' : 'Guardando...' }}
            </span>
            <span v-else class="flex items-center">
              {{ esPeriodoHistorico ? '📤 Enviar Solicitud' : '💾 Guardar Cambios' }}
            </span>
          </button>
          
          <button
            @click="revertirCambios"
            :disabled="!hayCambiosPendientes"
            class="w-full p-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
          >
            🔄 Revertir Cambios
          </button>
          <button
            @click="exportarPDF"
            :disabled="generandoPDF"
            class="w-full p-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
          >
            <span v-if="generandoPDF" class="flex items-center">
              <div class="loader-spinner-small mr-2"></div>
              Generando...
            </span>
            <span v-else class="flex items-center">
              📄 Exportar PDF
            </span>
          </button>
        </div>
        <!-- Alertas de validación -->
        <div v-if="esPeriodoHistorico && !validacionHoras.esValido" class="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <div class="flex items-center">
            <span class="text-red-500 mr-2">⚠️</span>
            <span class="text-red-700 text-sm font-medium">Validación Requerida</span>
          </div>
          <p class="text-red-600 text-xs mt-1">
            Las horas planificadas deben sumar exactamente 160 horas para períodos históricos.
          </p>
        </div>
      </div>

      <!-- Calendario principal -->
      <div class="xl:col-span-3 bg-white rounded-lg shadow-md p-4 overflow-hidden">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-800">
            📅 Calendario de Horarios - {{ nombreMesActual }}
            <span class="text-sm font-normal text-gray-500 ml-2">
              (Haz clic en cualquier día para gestionar el horario)
            </span>
          </h2>
          <div class="flex items-center space-x-2">
            <div class="text-sm text-gray-600">
              <span v-if="hayCambiosPendientes" class="text-orange-500 font-semibold">
                ● Cambios pendientes
              </span>
              <span v-else class="text-green-500 font-semibold">
                ● Guardado
              </span>
            </div>
          </div>
        </div>
        
        <!-- FullCalendar - MODIFICADO -->
        <div class="h-[600px]">
          <FullCalendar
            ref="calendarRef"
            :options="calendarOptions"
          />
        </div>
        
        <!-- Leyenda de colores -->
        <div class="mt-4 pt-4 border-t border-gray-200">
          <h3 class="text-sm font-semibold text-gray-700 mb-2">🎨 Leyenda de Horarios</h3>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-2">
            <div class="flex items-center text-xs">
              <div class="w-3 h-3 rounded mr-2 bg-gray-200 border border-gray-400"></div>
              <span class="text-gray-600">Sin horario</span>
            </div>
            <div v-for="horario in leyendaHorarios" :key="horario.codigo" class="flex items-center text-xs">
              <div class="w-3 h-3 rounded mr-2" :style="{ backgroundColor: horario.color }"></div>
              <span class="text-gray-600">{{ horario.codigo }}</span>
            </div>
          </div>
        </div>
      </div>






    </div>





    
    <!-- Estado inicial -->
    <div v-else class="flex-1 flex items-center justify-center">
      <div class="text-center text-gray-400">
        <div class="text-6xl mb-4">📅</div>
        <h3 class="text-xl font-semibold text-gray-600 mb-2">Gestión de Horarios</h3>
        <p class="text-gray-500">Selecciona un mes y los filtros necesarios para cargar el calendario</p>
        <div class="mt-4 flex justify-center space-x-4">
          <div class="text-center">
            <div class="text-2xl mb-2">📅</div>
            <p class="text-sm">Selecciona Mes</p>
          </div>
          <div class="text-center">
            <div class="text-2xl mb-2">🏢</div>
            <p class="text-sm">Departamento</p>
          </div>
          <div class="text-center">
            <div class="text-2xl mb-2">👤</div>
            <p class="text-sm">Empleado</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de selección de acción - MEJORADO -->
    <div v-if="mostrarModalEdicion" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        
        
        
        <!-- Selector de acción - MEJORADO -->
        <div v-if="tipoModalActivo === 'selector'" class="p-6">
          <h3 class="text-lg font-semibold text-gray-800 mb-4">
            📅 Acciones para {{ formatFechaParaPeriodo(fechaSeleccionada) }}
          </h3>
          
          <div class="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
  <h4 class="font-medium text-gray-700 mb-2">Información del Día</h4>
  <div class="space-y-3">
    <!-- Fila 1: Fecha y Horario -->
    <div class="grid grid-cols-2 gap-4">
      <div>
        <span class="text-gray-600 text-sm">Fecha:</span>
        <div class="font-semibold text-gray-800">{{ formatFechaParaPeriodo(fechaSeleccionada) }}</div>
      </div>
      <div>
        <span class="text-gray-600 text-sm">Horario asignado:</span>
        <div class="font-semibold" :class="eventoSeleccionado ? 'text-green-600' : 'text-orange-600'">
          {{ eventoSeleccionado?.extendedProps?.codigo_horario || 'Sin asignar' }}
          <span v-if="eventoSeleccionado" class="text-gray-600 text-xs ml-1">
            ({{ eventoSeleccionado.extendedProps.horas_trabajo }}h)
          </span>
        </div>
      </div>
    </div>

    <!-- Timbres registrados -->
    <div v-if="timbresDelDia.length > 0">
      <span class="text-gray-600 text-sm">Timbres registrados:</span>
      <div class="mt-1 space-y-1">
        <div v-for="timbre in timbresDelDia" :key="timbre.id" 
             class="flex items-center justify-between p-2 bg-white rounded border border-gray-200">
          <div class="flex items-center space-x-2">
            <span class="text-lg">
              <span v-if="timbre.tipo === 'E'">🟢</span>
              <span v-else-if="timbre.tipo === 'S'">🔴</span>
              <span v-else-if="timbre.tipo === 'SA'">🍽️</span>
              <span v-else-if="timbre.tipo === 'EA'">🍽️</span>
              <span v-else>⏰</span>
            </span>
            <span class="text-sm font-medium text-gray-700">
              <span v-if="timbre.tipo === 'E'">Entrada</span>
              <span v-else-if="timbre.tipo === 'S'">Salida</span>
              <span v-else-if="timbre.tipo === 'SA'">Inicio Almuerzo</span>
              <span v-else-if="timbre.tipo === 'EA'">Fin Almuerzo</span>
              <span v-else>{{ timbre.tipo }}</span>
            </span>
          </div>
          <div class="flex items-center space-x-2">
            <span class="font-mono text-sm text-gray-600">{{ formatHora(timbre.hora) }}</span>
            <span v-if="timbre.es_manual" class="text-xs bg-yellow-100 text-yellow-800 px-1 rounded" title="Registro manual">
              📝
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Estado sin timbres -->
    <div v-else>
      <span class="text-gray-600 text-sm">Timbres registrados:</span>
      <div class="mt-1 p-2 bg-gray-100 rounded border border-gray-200 text-center">
        <span class="text-gray-500 text-sm">No hay timbres registrados</span>
      </div>
    </div>
  </div>
</div>


          <div class="space-y-3">
            <div class="flex justify-between items-center space-x-2">
              <!-- Corrección/Asignación de Horario -->
              <div>
                <button 
                  @click="abrirModalHorario" 
                  :disabled="!esFechaPasada(fechaSeleccionada)"
                  class="w-full p-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg flex items-center justify-center transition disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-blue-300"
                >
                  <span class="text-center">
                    📋 {{ eventoSeleccionado ? 'Corrección' : 'Asignación' }} de Horario
                  </span>
                </button>
                <div v-if="!esFechaPasada(fechaSeleccionada)" class="text-xs text-gray-500 mt-1 text-center">
                  Solo fechas pasadas
                </div>
                <div v-else class="text-xs text-blue-600 mt-1 text-center">
                  {{ eventoSeleccionado ? 'Modificar horario' : 'Asignar horario' }}
                </div>
              </div>
              
              <!-- Cambio de Turno -->
              <div>
                <button 
                  @click="abrirModalTurno" 
                  :disabled="!esFechaFutura(fechaSeleccionada)"
                  class="w-full p-3 bg-purple-500 hover:bg-purple-600 text-white rounded-lg flex items-center justify-center transition disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-purple-300"
                >
                  <span class="text-center">
                    🔄 Cambio de Turno
                  </span>
                </button>
                <div v-if="!esFechaFutura(fechaSeleccionada)" class="text-xs text-gray-500 mt-1 text-center">
                  Solo fechas futuras
                </div>
                <div v-else class="text-xs text-purple-600 mt-1 text-center">
                  Solicitar cambio
                </div>
              </div>

              <!-- Asignación de Timbres -->
              <div>
                <button 
                  @click="abrirModalTimbre" 
                  :disabled="!esFechaPasada(fechaSeleccionada)"
                  class="w-full p-3 bg-green-500 hover:bg-green-600 text-white rounded-lg flex items-center justify-center transition disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-green-300"
                >
                  🔔 Asignación de Timbres
                </button>
                <div v-if="!esFechaPasada(fechaSeleccionada)" class="text-xs text-gray-500 mt-1 text-center">
                  Solo fechas pasadas
                </div>
                <div v-else class="text-xs text-green-600 mt-1 text-center">
                  {{ eventoSeleccionado ? 'Registrar timbres' : 'Asignar timbres manuales' }}
                </div>
              </div>

            </div>

            
            
            <div>              
              <button @click="cancelarEdicion" class="w-full p-3 bg-gray-400 border border-gray-500 hover:bg-gray-600 text-white rounded-lg flex items-center justify-center transition">
                ❌ Cancelar
              </button>
            </div>
          </div>
        </div>






        <!-- Modal: Corrección de Horario -->
        <div v-else-if="tipoModalActivo === 'horario'" class="p-6">
          <h3 class="text-lg font-semibold text-gray-800 mb-4">
            📅 Corregir Horario - {{ formatFechaParaPeriodo(eventoSeleccionado?.startStr) }}
          </h3>
          <!-- Información actual -->
          <div class="mb-4 p-3 bg-orange-100 rounded-lg border border-orange-300">
            <div class="flex justify-between font-medium text-gray-700 mb-2"><span class="rounded-md bg-red-500 p-2 text-white">Horario Actual</span><span class="ml-2 rounded-md bg-green-500 p-2 text-white">Código: {{ eventoSeleccionado?.extendedProps?.codigo_horario || 'Sin asignar' }}</span><span class="ml-2 rounded-md bg-purple-500 p-2 text-white">Horas: {{ eventoSeleccionado?.extendedProps?.horas_trabajo || 0 }}h</span></div>
            <div class="grid grid-cols-2 gap-2 text-sm">             
              <div class="col-span-2">
                <span class="text-gray-600">Descripción:</span>
                <span class="font-semibold ml-2">{{ eventoSeleccionado?.extendedProps?.descripcion_horario || 'Sin descripción' }}</span>
              </div>
            </div>
          </div>
          <!-- Selector de nuevo horario -->
          <div class="mb-6">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Seleccionar Nuevo Horario
            </label>
            <div class="relative">
              <select 
                v-model="nuevoCodigoHorario"
                class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white"
                :disabled="cargandoHorarios"
              >
                <option value="">Seleccionar código de horario...</option>
                <option 
                  v-for="horario in horariosDisponibles" 
                  :key="horario.hora_id" 
                  :value="horario.codigo"
                >
                  {{ horario.codigo }} | {{ horario.horas_trabajo }}h | {{ horario.descripcion }} 
                </option>
              </select>
              <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <span class="text-gray-400">📋</span>
              </div>
            </div>
            <div v-if="cargandoHorarios" class="text-xs text-blue-600 mt-1">
              Cargando horarios disponibles...
            </div>
          </div>
          <!-- Información del horario seleccionado -->
          <div v-if="horarioSeleccionadoInfo" class="mb-6 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <h4 class="font-medium text-blue-800 mb-2">Información del Horario Seleccionado</h4>
            <div class="flex justify-between">
              <div>
                <span class="text-blue-600">Código:</span>
                <span class="font-semibold ml-2">{{ horarioSeleccionadoInfo.codigo }}</span>
              </div>
              <div>
                <span class="text-blue-600">Horas:</span>
                <span class="font-semibold ml-2">{{ horarioSeleccionadoInfo.horas_trabajo }}h</span>
              </div>
              <div v-if="horarioSeleccionadoInfo.almuerzo_minutos" class="col-span-2">
                <span class="text-blue-600">Almuerzo:</span>
                <span class="font-semibold ml-2">{{ horarioSeleccionadoInfo.almuerzo_minutos }} min</span>
              </div>
            </div>
            
              
            <div class="pt-2 mb-2">
              <span class="text-blue-600">Descripción:</span>
              <span class="font-semibold ml-2">{{ horarioSeleccionadoInfo.descripcion }}</span>
            </div>  
            
            <!-- Detalles del horario seleccionado -->
            <div v-if="detallesHorarioSeleccionado.length > 0" class="mb-6 border-t border-blue-200 pt-2">
              <h4 class="font-medium text-gray-700 mb-2">Detalles del Horario</h4>
              <div class="space-y-2 max-h-40 overflow-y-auto">
                <div 
                  v-for="detalle in detallesHorarioSeleccionado" 
                  :key="detalle.deho_id"
                  class="p-2 bg-white border border-gray-200 rounded-lg text-sm"
                >
                  <div class="flex justify-between items-center">
                    <span class="font-medium">
                      <span v-if="detalle.entrada_salida === 'E'">🟢 Entrada</span>
                      <span v-else-if="detalle.entrada_salida === 'SA'">🍽️ Inicio Alimentación</span>
                      <span v-else-if="detalle.entrada_salida === 'EA'">🍽️ Fin Alimentación</span>
                      <span v-else-if="detalle.entrada_salida === 'S'">🔴 Salida</span>
                      <span v-else>{{ detalle.entrada_salida }}</span>
                    </span>
                    <span class="text-gray-600">{{ formatHora(detalle.hora) }}</span>
                  </div>
                  <div class="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Orden: {{ detalle.orden }}</span>
                    <span>Máx: {{ detalle.max_minuto }}min</span>
                    <span v-if="detalle.nocturno" class="text-purple-600">🌙 Nocturno</span>
                    <span v-if="detalle.especial" class="text-orange-600">⭐ Especial</span>
                  </div>
                </div>
              </div>
            </div>


           
          </div>
          
          <!-- Botones de acción -->
          <div class="flex space-x-3">
            <button
              @click="volverAlSelector"
              class="flex-1 p-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-all duration-200 flex items-center justify-center"
            >
              ← Volver
            </button>
            <button
              @click="cancelarEdicion"
              class="flex-1 p-3 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-all duration-200 flex items-center justify-center"
            >
              ❌ Cancelar Todo
            </button>
            <button
              @click="guardarNuevoHorario"
              :disabled="!nuevoCodigoHorario || guardandoCambioHorario"
              class="flex-1 p-3 bg-green-500 hover:bg-green-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
            >
              <span v-if="guardandoCambioHorario" class="flex items-center">
                <div class="loader-spinner-small mr-2"></div>
                Guardando...
              </span>
              <span v-else class="flex items-center">
                💾 Guardar Cambio
              </span>
            </button>
          </div>
        </div>

        <!-- Modal: Cambio de Turno -->
        <div v-else-if="tipoModalActivo === 'turno'" class="p-6">
          <h3 class="text-lg font-semibold text-gray-800 mb-4">
            🔄 Solicitud de Cambio de Turno - {{ formatFechaParaPeriodo(eventoSeleccionado?.startStr) }}
          </h3>
          
          <!-- Información del día -->
          <div class="mb-4 p-3 bg-gray-50 rounded-lg">
            <h4 class="font-medium text-gray-700 mb-2">Información del Día</h4>
            <div class="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span class="text-gray-600">Fecha:</span>
                <span class="font-semibold ml-2">{{ formatFechaParaPeriodo(eventoSeleccionado?.startStr) }}</span>
              </div>
              <div>
                <span class="text-gray-600">Horario actual:</span>
                <span class="font-semibold ml-2">{{ eventoSeleccionado?.extendedProps?.codigo_horario || 'No asignado' }}</span>
              </div>
            </div>
          </div>

          <!-- Formulario de cambio de turno -->
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Cambio
              </label>
              <div class="relative">
                <select 
                  v-model="formCambioTurno.tipo_cambio"
                  class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 appearance-none bg-white"
                >
                  <option value="">Seleccionar tipo de cambio...</option>
                  <option value="cambio_turno">🔄 Cambio de Turno</option>
                  <option value="permuta">🔄 Permuta con Colega</option>
                  <option value="dia_libre">🏖️ Día Libre</option>
                  <option value="hora_extra">⏰ Hora Extra</option>
                </select>
                <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <span class="text-gray-400">📋</span>
                </div>
              </div>
            </div>

            <div v-if="formCambioTurno.tipo_cambio === 'cambio_turno'">
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Nuevo Turno
              </label>
              <div class="relative">
                <select 
                  v-model="formCambioTurno.nuevo_turno"
                  class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 appearance-none bg-white"
                >
                  <option value="">Seleccionar turno...</option>
                  <option value="mañana">🌅 Turno Mañana (06:00 - 14:00)</option>
                  <option value="tarde">🌇 Turno Tarde (14:00 - 22:00)</option>
                  <option value="noche">🌙 Turno Noche (22:00 - 06:00)</option>
                  <option value="mixto">🔄 Turno Mixto</option>
                </select>
                <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <span class="text-gray-400">🕒</span>
                </div>
              </div>
            </div>

            <div v-if="formCambioTurno.tipo_cambio === 'permuta'">
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Colega para Permuta
              </label>
              <div class="relative">
                <select 
                  v-model="formCambioTurno.colega_id"
                  class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 appearance-none bg-white"
                >
                  <option value="">Seleccionar colega...</option>
                  <option v-for="colega in colegasDisponibles" :key="colega.empl_id" :value="colega.empl_id">
                    {{ colega.nombre_completo }} - {{ colega.cedula }}
                  </option>
                </select>
                <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <span class="text-gray-400">👥</span>
                </div>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Motivo del Cambio
              </label>
              <textarea
                v-model="formCambioTurno.motivo"
                rows="3"
                placeholder="Describe el motivo del cambio..."
                class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 resize-none"
                :maxlength="500"
              ></textarea>
              <div class="text-xs text-gray-500 mt-1 text-right">
                {{ formCambioTurno.motivo?.length || 0 }}/500 caracteres
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Observaciones Adicionales
              </label>
              <textarea
                v-model="formCambioTurno.observaciones"
                rows="2"
                placeholder="Observaciones adicionales..."
                class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 resize-none"
                :maxlength="300"
              ></textarea>
              <div class="text-xs text-gray-500 mt-1 text-right">
                {{ formCambioTurno.observaciones?.length || 0 }}/300 caracteres
              </div>
            </div>
          </div>

          <!-- Botones de acción -->
          <div class="flex space-x-3 mt-6">
            <button
              @click="volverAlSelector"
              class="flex-1 p-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-all duration-200 flex items-center justify-center"
            >
              ← Volver
            </button>
            <button
              @click="cancelarEdicion"
              class="flex-1 p-3 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-all duration-200 flex items-center justify-center"
            >
              ❌ Cancelar Todo
            </button>
            <button
              @click="guardarCambioTurno"
              :disabled="!formCambioTurno.tipo_cambio || !formCambioTurno.motivo || guardandoCambioTurno"
              class="flex-1 p-3 bg-purple-500 hover:bg-purple-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
            >
              <span v-if="guardandoCambioTurno" class="flex items-center">
                <div class="loader-spinner-small mr-2"></div> 
                Enviando...
              </span>
              <span v-else class="flex items-center">
                📤 Enviar Solicitud
              </span>
            </button>
          </div>
        </div>

        <!-- Modal: Asignación de Timbres -->
        <!-- En el modal de asignación de timbres - VERSIÓN MEJORADA -->
<div v-else-if="tipoModalActivo === 'timbre'" class="p-6">
  <h3 class="text-lg font-semibold text-gray-800 mb-4">
    🔔 Registrar Timbre Faltante - {{ formatFechaParaPeriodo(fechaSeleccionada) }}
  </h3>
  
  <!-- Información del día -->
  <div class="mb-4 p-3 bg-gray-50 rounded-lg">
    <h4 class="font-medium text-gray-700 mb-2">Información del Día</h4>
    <div class="grid grid-cols-2 gap-2 text-sm">
      <div>
        <span class="text-gray-600">Fecha:</span>
        <span class="font-semibold ml-2">{{ formatFechaParaPeriodo(fechaSeleccionada) }}</span>
      </div>
      <div>
        <span class="text-gray-600">Horario asignado:</span>
        <span class="font-semibold ml-2">{{ eventoSeleccionado?.extendedProps?.codigo_horario || 'No asignado' }}</span>
      </div>
    </div>
  </div>

  <!-- Timbres registrados (solo lectura) -->
  <div v-if="timbresDelDia.length > 0" class="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
    <h4 class="font-medium text-blue-800 mb-2">✅ Timbres Ya Registrados</h4>
    <div class="space-y-2">
      <div v-for="timbre in timbresDelDia" :key="timbre.id" 
           class="flex items-center justify-between p-2 bg-white rounded border">
        <div class="flex items-center space-x-2">
          <span class="text-lg">
            <span v-if="timbre.accion === 'E'">🟢</span>
            <span v-else-if="timbre.accion === 'S'">🔴</span>
            <span v-else-if="timbre.accion === 'SA'">🍽️</span>
            <span v-else-if="timbre.accion === 'EA'">🍽️</span>
          </span>
          <span class="font-medium">
            <span v-if="timbre.accion === 'E'">Entrada</span>
            <span v-else-if="timbre.accion === 'S'">Salida</span>
            <span v-else-if="timbre.accion === 'SA'">Inicio Almuerzo</span>
            <span v-else-if="timbre.accion === 'EA'">Fin Almuerzo</span>
          </span>
        </div>
        <span class="font-mono">{{ formatHora(timbre.hora) }}</span>
      </div>
    </div>
  </div>

  <!-- Selector de tipo de timbre faltante -->
  <div class="mb-6">
    <label class="block text-sm font-medium text-gray-700 mb-3">
      🔍 ¿Qué timbre necesitas registrar?
    </label>
    <div class="grid grid-cols-2 gap-3">
      <!-- Entrada -->
      <div class="flex items-center p-3 border rounded-lg cursor-pointer transition-all"
           :class="tipoTimbreSeleccionado === 'E' ? 'bg-green-50 border-green-300' : 'bg-white border-gray-300 hover:bg-gray-50'"
           @click="seleccionarTipoTimbre('E')">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
            <span class="text-green-600">🟢</span>
          </div>
          <div>
            <div class="font-medium">Entrada</div>
            <div class="text-xs text-gray-500">Código: 0</div>
          </div>
        </div>
      </div>

      <!-- Salida -->
      <div class="flex items-center p-3 border rounded-lg cursor-pointer transition-all"
           :class="tipoTimbreSeleccionado === 'S' ? 'bg-red-50 border-red-300' : 'bg-white border-gray-300 hover:bg-gray-50'"
           @click="seleccionarTipoTimbre('S')">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
            <span class="text-red-600">🔴</span>
          </div>
          <div>
            <div class="font-medium">Salida</div>
            <div class="text-xs text-gray-500">Código: 1</div>
          </div>
        </div>
      </div>

      <!-- Inicio Almuerzo -->
      <div class="flex items-center p-3 border rounded-lg cursor-pointer transition-all"
           :class="tipoTimbreSeleccionado === 'SA' ? 'bg-yellow-50 border-yellow-300' : 'bg-white border-gray-300 hover:bg-gray-50'"
           @click="seleccionarTipoTimbre('SA')">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center">
            <span class="text-yellow-600">🍽️</span>
          </div>
          <div>
            <div class="font-medium">Inicio Almuerzo</div>
            <div class="text-xs text-gray-500">Código: 3</div>
          </div>
        </div>
      </div>

      <!-- Fin Almuerzo -->
      <div class="flex items-center p-3 border rounded-lg cursor-pointer transition-all"
           :class="tipoTimbreSeleccionado === 'EA' ? 'bg-yellow-50 border-yellow-300' : 'bg-white border-gray-300 hover:bg-gray-50'"
           @click="seleccionarTipoTimbre('EA')">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center">
            <span class="text-yellow-600">🍽️</span>
          </div>
          <div>
            <div class="font-medium">Fin Almuerzo</div>
            <div class="text-xs text-gray-500">Código: 2</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Indicador de selección -->
    <div v-if="tipoTimbreSeleccionado" class="mt-3 p-2 bg-blue-50 border border-blue-200 rounded-lg">
      <div class="flex items-center justify-between">
        <span class="text-blue-700 font-medium">
          Seleccionado: 
          <span v-if="tipoTimbreSeleccionado === 'E'">🟢 Entrada (Código 0)</span>
          <span v-else-if="tipoTimbreSeleccionado === 'S'">🔴 Salida (Código 1)</span>
          <span v-else-if="tipoTimbreSeleccionado === 'SA'">🍽️ Inicio Almuerzo (Código 3)</span>
          <span v-else-if="tipoTimbreSeleccionado === 'EA'">🍽️ Fin Almuerzo (Código 2)</span>
        </span>
        <button @click="tipoTimbreSeleccionado = null" class="text-blue-500 hover:text-blue-700 text-sm">
          Cambiar
        </button>
      </div>
    </div>
  </div>

  <!-- Formulario de hora -->
  <div v-if="tipoTimbreSeleccionado" class="mb-6">
    <label class="block text-sm font-medium text-gray-700 mb-2">
      ⏰ Hora del timbre
    </label>
    <input
      type="time"
      v-model="horaTimbre"
      class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
      required
    >
    <div class="text-xs text-gray-500 mt-1">
      Ingresa la hora exacta en que realizaste el timbre
    </div>
  </div>

  <!-- Observaciones -->
  <div class="mb-6">
    <label class="block text-sm font-medium text-gray-700 mb-2">
      📝 Justificación / Observaciones
    </label>
    <textarea
      v-model="observacionesTimbre"
      rows="3"
      placeholder="Explica por qué no pudiste registrar el timbre oportunamente..."
      class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 resize-none"
      :maxlength="500"
      required
    ></textarea>
    <div class="text-xs text-gray-500 mt-1 text-right">
      {{ observacionesTimbre?.length || 0 }}/500 caracteres
    </div>
  </div>

  <!-- Botones de acción -->
  <div class="flex space-x-3">
    <button
      @click="volverAlSelector"
      class="flex-1 p-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-all duration-200 flex items-center justify-center"
    >
      ← Volver
    </button>
    <button
      @click="cancelarEdicion"
      class="flex-1 p-3 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-all duration-200 flex items-center justify-center"
    >
      ❌ Cancelar
    </button>
    <button
      @click="guardarTimbreIndividual"
      :disabled="!tipoTimbreSeleccionado || !horaTimbre || !observacionesTimbre || guardandoTimbre"
      class="flex-1 p-3 bg-green-500 hover:bg-green-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
    >
      <span v-if="guardandoTimbre" class="flex items-center">
        <div class="loader-spinner-small mr-2"></div> 
        Enviando...
      </span>
      <span v-else class="flex items-center">
        📤 Enviar Solicitud
      </span>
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
import timeGridPlugin from '@fullcalendar/timegrid'
import esLocale from '@fullcalendar/core/locales/es'
import apiLocal from '../../../services/apiLocal2'
import apiLocalSolicitud from '../../../services/apiLocalSolicitud'
import Swal from 'sweetalert2'
import { RolePermissions } from '@/utils/rolePermissions'

// Estados reactivos
const departamentos = ref([])
const empleados = ref([])
const departamentoSeleccionado = ref(null)
const empleadoSeleccionado = ref(null)
const tipoVisualizacion = ref('departamento')
const mesSeleccionado = ref('') // Formato: "YYYY-MM"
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

// Estados para modales
const mostrarModalEdicion = ref(false)
const eventoSeleccionado = ref(null)
const tipoModalActivo = ref(null) // 'selector', 'horario', 'turno', 'timbre'
const nuevoCodigoHorario = ref('')
const horariosDisponibles = ref([])
const detallesHorarioSeleccionado = ref([])
const cargandoHorarios = ref(false)
const guardandoCambioHorario = ref(false)
const guardandoCambioTurno = ref(false)
const guardandoTimbre = ref(false)
// NUEVO: Estado para fecha seleccionada
const fechaSeleccionada = ref('')
const timbresDelDia = ref([])

const tipoTimbreSeleccionado = ref(null)
const horaTimbre = ref('')
const observacionesTimbre = ref('')



// Formularios para los modales
const formCambioTurno = ref({
  tipo_cambio: '',
  nuevo_turno: '',
  colega_id: '',
  motivo: '',
  observaciones: ''
})

const formTimbres = ref({
  entrada: '',
  salida: '',
  entrada_almuerzo: '',
  salida_almuerzo: '',
  tipo_registro: 'normal',
  observaciones: ''
})

const colegasDisponibles = ref([])

// Computed properties
const mesMinimo = computed(() => {
  return '2022-01'
})

const mesMaximo = computed(() => {
  const hoy = new Date()
  const año = hoy.getFullYear()
  const mes = (hoy.getMonth() + 1).toString().padStart(2, '0')
  return `${año}-${mes}`
})

const nombreMesActual = computed(() => {
  if (!mesSeleccionado.value) return ''
  const [año, mes] = mesSeleccionado.value.split('-')
  const fecha = new Date(año, mes - 1, 1)
  return fecha.toLocaleString('es', { month: 'long', year: 'numeric' })
})

const mostrarSelectorDepartamento = computed(() => {
  return permisosUsuario.value.rol === 'ADMIN' || 
         permisosUsuario.value.soloVerSuDepartamento ||
         (permisosUsuario.value.rol === 'ADMIN' && tipoVisualizacion.value === 'trabajador')
})

const mostrarSelectorEmpleado = computed(() => {
  return tipoVisualizacion.value === 'trabajador' || permisosUsuario.value.soloVerseASiMismo
})

const hayEmpleadosCargados = computed(() => {
  return empleados.value.length > 0
})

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

const filtrosValidos = computed(() => {
  if (!mesSeleccionado.value) return false
  if (permisosUsuario.value.soloVerseASiMismo) {
    return true
  } else if (permisosUsuario.value.soloVerSuDepartamento) {
    return true
  } else {
    if (tipoVisualizacion.value === 'departamento') {
      return departamentoSeleccionado.value
    } else {
      return empleadoSeleccionado.value
    }
  }
})

const diasPeriodo = computed(() => {
  if (!fechaInicio.value || !fechaFin.value) return 0
  const start = parseFechaLocal(fechaInicio.value)
  const end = parseFechaLocal(fechaFin.value)
  const diffTime = Math.abs(end - start)
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
})

const totalHorasPlanificadas = computed(() => {
  return eventosCalendario.value.reduce((total, evento) => {
    const horas = evento.extendedProps?.horas_trabajo || 0
    return total + horas
  }, 0)
})

const esPeriodoHistorico = computed(() => {
  if (!fechaFin.value) return false
  const fin = parseFechaLocal(fechaFin.value)
  const hoy = new Date()
  return fin < hoy
})

const validacionHoras = computed(() => {
  if (!esPeriodoHistorico.value) {
    return { esValido: true, texto: 'Período actual', clase: 'text-green-600' }
  }
  const esValido = Math.abs(totalHorasPlanificadas.value - 160) < 0.01
  return {
    esValido,
    texto: esValido ? 'Válido (160h)' : `Inválido (${totalHorasPlanificadas.value}h)`,
    clase: esValido ? 'text-green-600' : 'text-red-600'
  }
})

const hayCambiosPendientes = computed(() => {
  return Object.keys(cambiosPendientes.value).length > 0
})

const leyendaHorarios = computed(() => {
  if (!datosCalendario.value) return []
  return datosCalendario.value.horarios_disponibles.slice(0, 8)
})

const horarioSeleccionadoInfo = computed(() => {
  if (!nuevoCodigoHorario.value) return null
  return horariosDisponibles.value.find(h => h.codigo === nuevoCodigoHorario.value)
})

const horarioCalculado = computed(() => {
  if (!formTimbres.value.entrada || !formTimbres.value.salida) {
    return { totalHoras: 0, tiempoAlmuerzo: 0 }
  }

  const entrada = new Date(`2000-01-01T${formTimbres.value.entrada}`)
  const salida = new Date(`2000-01-01T${formTimbres.value.salida}`)
  
  let tiempoAlmuerzo = 0
  if (formTimbres.value.entrada_almuerzo && formTimbres.value.salida_almuerzo) {
    const entradaAlmuerzo = new Date(`2000-01-01T${formTimbres.value.entrada_almuerzo}`)
    const salidaAlmuerzo = new Date(`2000-01-01T${formTimbres.value.salida_almuerzo}`)
    tiempoAlmuerzo = (salidaAlmuerzo - entradaAlmuerzo) / (1000 * 60)
  }

  const diffMs = salida - entrada
  const totalMinutos = (diffMs / (1000 * 60)) - tiempoAlmuerzo
  const totalHoras = totalMinutos / 60

  return {
    totalHoras: totalHoras.toFixed(2),
    tiempoAlmuerzo: tiempoAlmuerzo
  }
})

// 🆕 NUEVO: Computed para resumen de cambios por lote
const resumenCambios = computed(() => {
  const cambios = Object.entries(cambiosPendientes.value);
  const totalCambios = cambios.length;
  
  if (totalCambios === 0) {
    return null;
  }

  // Calcular horas originales vs propuestas
  let horasOriginales = 0;
  let horasPropuestas = 0;
  const cambiosDetallados = [];

  cambios.forEach(([fecha, nuevoCodigo]) => {
    // Encontrar evento original
    const eventoOriginal = eventosCalendario.value.find(e => 
      e.startStr?.startsWith(fecha)
    );
    
    const horasOriginal = eventoOriginal?.extendedProps?.horas_trabajo || 0;
    const horarioSeleccionado = horariosDisponibles.value.find(h => h.codigo === nuevoCodigo);
    const horasPropuesta = horarioSeleccionado?.horas_trabajo || 0;

    horasOriginales += horasOriginal;
    horasPropuestas += horasPropuesta;

    cambiosDetallados.push({
      fecha: fecha,
      campo: 'codigo_horario',
      valor_anterior: eventoOriginal?.extendedProps?.codigo_horario || 'SIN_ASIGNAR',
      valor_nuevo: nuevoCodigo,
      horas_anterior: horasOriginal,
      horas_nuevo: horasPropuesta,
      hora_cambio: new Date().toISOString()
    });
  });

  return {
    totalCambios,
    horasOriginales,
    horasPropuestas,
    cambiosDetallados,
    diferenciaHoras: (horasPropuestas - horasOriginales).toFixed(2)
  };
});

// Configuración de FullCalendar - MODIFICADA
const calendarOptions = computed(() => ({
  plugins: [dayGridPlugin, interactionPlugin, timeGridPlugin],
  initialView: 'dayGridMonth',
  locale: esLocale,
  events: eventosCalendario.value,
  editable: true,
  droppable: true,
  selectable: true,
  dayMaxEvents: 3,
  headerToolbar: {
    // left: 'prev,next today',
    // center: 'title',
    // right: 'dayGridMonth,timeGridWeek,timeGridDay'
    right: 'dayGridMonth'
  },
  
  eventClick: onEventClick,
  dateClick: onDateClick, // NUEVO: Click en cualquier fecha
  drop: onDrop,
  eventContent: renderEventContent,
  height: '100%',
  eventOrder: "tipo,start",
  eventDisplay: 'auto',
  initialDate: mesSeleccionado.value ? `${mesSeleccionado.value}-01` : null,
  dayCellContent: renderDayCellContent, // NUEVO: Personalizar celdas de días
}))

// Computed properties para horarios
const horariosOrdenados = computed(() => {
  if (!datosCalendario.value?.horarios_disponibles) return []
  
  return [...datosCalendario.value.horarios_disponibles]
    .sort((a, b) => b.horas_trabajo - a.horas_trabajo) // Orden descendente por horas
    .map(horario => ({
      ...horario,
      detalles: horario.detalles || [],
      tieneNocturno: horario.detalles?.some(d => d.nocturno) || false,
      tieneEspecial: horario.detalles?.some(d => d.especial) || false
    }))
})


// NUEVO: Personalizar contenido de celdas de días
const renderDayCellContent = (info) => {
  // Verificar si este día tiene evento
  const tieneEvento = eventosCalendario.value.some(evento => 
    evento.startStr?.startsWith(info.date.toISOString().split('T')[0])
  )
  
  if (!tieneEvento) { 
    return {
      html: `
        <div class="flex justify-between items-center w-full">
          <div class="bg-gray-200 px-2 py-1 rounded-full">${info.dayNumberText}</div>           
        </div>
      `
    }
  }
  
  // Para días con evento, usar el renderizado normal
  return {} // FullCalendar usará su renderizado por defecto (incluyendo el número de día)
}


const seleccionarTipoTimbre = (tipo) => {
  tipoTimbreSeleccionado.value = tipo
  // Resetear hora al cambiar tipo
  horaTimbre.value = ''
}



// NUEVO: Función para cargar timbres del día seleccionado
// MODIFICADO: Función para cargar timbres del día seleccionado
const cargarTimbresDelDia = async (fecha) => {
  if (!fecha || !datosCalendario.value?.empleado?.id) {
    timbresDelDia.value = []
    return
  }

  try {
    const params = {
      fecha: fecha,
      empleado_id: datosCalendario.value.empleado.id
    }
    
    // console.log('📋 Cargando timbres con params:', params)
    
    const response = await apiLocalSolicitud.get('/timbres-por-fecha/', { params })
    
    if (response.data.success) {
      timbresDelDia.value = response.data.timbres.map(timbre => ({
        ...timbre,
        // Ya viene formateado desde el backend
        tipo: timbre.accion, // Usar 'accion' directamente
        es_manual: timbre.es_manual
      }))
      
      // console.log(`✅ Timbres cargados: ${timbresDelDia.value.length} registros`)
    } else {
      console.warn('⚠️ No se pudieron cargar timbres:', response.data.mensaje)
      timbresDelDia.value = []
    }
    
  } catch (error) {
    console.error('❌ Error cargando timbres:', error)
    timbresDelDia.value = []
    // Mostrar alerta solo si no es un error 404 (endpoint no existe aún)
    if (!error.response || error.response.status !== 404) {
      mostrarAlerta('Error', 'No se pudieron cargar los timbres del día', 'error')
    }
  }
}




// MODIFICADO: onDateClick para cargar timbres
const onDateClick = async (info) => {
  fechaSeleccionada.value = info.dateStr
  
  // Buscar si existe evento para esta fecha
  const calendarApi = calendarRef.value.getApi()
  const eventos = calendarApi.getEvents()
  const eventoExistente = eventos.find(evento => 
    evento.startStr?.startsWith(info.dateStr)
  )
  
  eventoSeleccionado.value = eventoExistente || null
  
  // Cargar timbres del día seleccionado
  await cargarTimbresDelDia(info.dateStr)
  
  if (horariosDisponibles.value.length === 0) {
    await cargarHorariosDisponibles()
  }
  
  if (colegasDisponibles.value.length === 0 && permisosUsuario.value.rol !== 'USER') {
    await cargarColegasDisponibles()
  }
  
  tipoModalActivo.value = 'selector'
  mostrarModalEdicion.value = true
}


// Métodos de utilidad
const formatHoraCorta = (horaString) => {
  if (!horaString) return ''
  const fecha = new Date(horaString)
  return fecha.toLocaleTimeString('es', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false 
  }).replace(':', '')
}

const mostrarDetallesHorario = async (horario) => {
  try {
    // Si ya tenemos los detalles, no los cargamos de nuevo
    if (!horario.detalles || horario.detalles.length === 0) {
      const response = await apiLocal.get(`/detalles-horario/${horario.hora_id}/`)
      horario.detalles = response.data
    }
    
    // Mostrar modal con detalles completos
    Swal.fire({
      title: `Detalles del Horario ${horario.codigo}`,
      html: generarHTMLDetallesHorario(horario),
      width: 600,
      confirmButtonText: 'Cerrar',
      confirmButtonColor: '#3B82F6'
    })
  } catch (error) {
    console.error('Error cargando detalles del horario:', error)
    mostrarAlerta('Error', 'No se pudieron cargar los detalles del horario', 'error')
  }
}

const generarHTMLDetallesHorario = (horario) => {
  const detalles = horario.detalles || []
  
  let html = `
    <div class="text-left">
      <div class="mb-4 p-3 bg-gray-500 rounded-lg">
        <div class="flex justify-between items-center">
          <span class="font-semibold">Código: ${horario.codigo}</span>
          <span class="font-semibold">${horario.horas_trabajo}h</span>
        </div>
        <div class="text-sm text-gray-600 mt-1">${horario.descripcion}</div>
      </div>
      
      <h4 class="font-semibold mb-2">Detalles del Horario:</h4>
      <div class="space-y-2 max-h-60 overflow-y-auto">
  `
  
  detalles.sort((a, b) => a.orden - b.orden).forEach(detalle => {
    const tipo = detalle.entrada_salida === 'E' ? '🟢 Entrada' :
                detalle.entrada_salida === 'SA' ? '🍽️ Inicio Almuerzo' :
                detalle.entrada_salida === 'EA' ? '🍽️ Fin Almuerzo' :
                detalle.entrada_salida === 'S' ? '🔴 Salida' : detalle.entrada_salida
    
    html += `
      <div class="p-2 border border-gray-200 rounded-lg">
        <div class="flex justify-between items-center">
          <span class="font-medium">${tipo}</span>
          <span class="font-mono">${formatHora(detalle.hora)}</span>
        </div>
        <div class="flex justify-between text-xs text-gray-500 mt-1">
          <span>Orden: ${detalle.orden}</span>
          <span>Máx: ${detalle.max_minuto}min</span>
          <span>${detalle.nocturno ? '🌙 Nocturno' : ''}</span>
          <span>${detalle.especial ? '⭐ Especial' : ''}</span>
        </div>
      </div>
    `
  })
  
  html += `
      </div>
    </div>
  `
  
  return html
}

const esFechaPasada = (fechaStr) => {
  if (!fechaStr) return false
  const fecha = parseFechaLocal(fechaStr.split('T')[0])
  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0) // Normalizar a inicio del día
  return fecha < hoy
}

const esFechaFutura = (fechaStr) => {
  if (!fechaStr) return false
  const fecha = parseFechaLocal(fechaStr.split('T')[0])
  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0) // Normalizar a inicio del día
  return fecha > hoy
}

const esFechaHoy = (fechaStr) => {
  if (!fechaStr) return false
  const fecha = parseFechaLocal(fechaStr.split('T')[0])
  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)
  return fecha.getTime() === hoy.getTime()
}

// Funciones de utilidad para fechas
const calcularFechasDelMes = (mesAnio) => {
  if (!mesAnio) return { inicio: '', fin: '' }
  const [año, mes] = mesAnio.split('-').map(Number)
  const primerDia = new Date(año, mes - 1, 1)
  const ultimoDia = new Date(año, mes, 0)
  return {
    inicio: primerDia.toISOString().split('T')[0],
    fin: ultimoDia.toISOString().split('T')[0]
  }
}

const parseFechaLocal = (fechaStr) => {
  if (!fechaStr) return null
  const [anio, mes, dia] = fechaStr.split('-').map(Number)
  return new Date(anio, mes - 1, dia)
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

// const formatHora = (horaString) => {
//   if (!horaString) return ''
//   const fecha = new Date(horaString)
//   return fecha.toLocaleTimeString('es', { 
//     hour: '2-digit', 
//     minute: '2-digit',
//     hour12: false 
//   })
// }

// Funciones de FullCalendar
const onEventDrop = (info) => {
  const evento = info.event
  const nuevaFecha = info.event.startStr.split('T')[0]
  const codigoHorario = evento.extendedProps.codigo_horario
  registrarCambio(nuevaFecha, codigoHorario)
  mostrarAlerta('Horario movido', `Cambiado a ${nuevaFecha}`, 'success')
}

const onEventReceive = (info) => {
  const evento = info.event
  const fecha = evento.startStr.split('T')[0]
  const codigoHorario = evento.extendedProps.codigo_horario
  registrarCambio(fecha, codigoHorario)
  mostrarAlerta('Horario asignado', `Asignado ${codigoHorario} a ${fecha}`, 'success')
}
 
// MODIFICADO: onEventClick para cargar timbres
const onEventClick = async (info) => {
  fechaSeleccionada.value = info.event.startStr.split('T')[0]
  eventoSeleccionado.value = info.event
  
  // Cargar timbres del día seleccionado
  await cargarTimbresDelDia(fechaSeleccionada.value)
  
  if (horariosDisponibles.value.length === 0) {
    await cargarHorariosDisponibles()
  }
  
  if (colegasDisponibles.value.length === 0 && permisosUsuario.value.rol !== 'USER') {
    await cargarColegasDisponibles()
  }
  
  tipoModalActivo.value = 'selector'
  mostrarModalEdicion.value = true
}

const onDrop = (info) => {
  const fecha = info.dateStr.split('T')[0]
  const horario = JSON.parse(info.draggedEl.getAttribute('data-horario'))
  const nuevoEvento = {
    id: `asistencia_${fecha}`,
    title: `${horario.codigo} - ${horario.descripcion}`,
    start: fecha,
    end: fecha,
    allDay: true,
    color: horario.color,
    extendedProps: {
      codigo_horario: horario.codigo,
      descripcion_horario: horario.descripcion,
      horas_trabajo: horario.horas_trabajo,
      editable: true,
      esNuevo: true
    }
  }
  const calendarApi = calendarRef.value.getApi()
  calendarApi.addEvent(nuevoEvento)
  registrarCambio(fecha, horario.codigo)
  mostrarAlerta('Horario asignado', `Asignado ${horario.codigo} a ${fecha}`, 'success')
}

const renderEventContent = (eventInfo) => {
  // const tipo = eventInfo.event.extendedProps.tipo

  const tipo = eventInfo.event.extendedProps.tipo
  // console.log('🔍 Renderizando evento:', {
  //   tipo: tipo,
  //   titulo: eventInfo.event.title,
  //   props: eventInfo.event.extendedProps
  // })
  if (tipo === 'permiso') {
    const iconos = {
      'VAC': '🏖️', 'MED': '🏥', 'LIC': '📄', 'PER': '👤',
      'COM': '✈️', 'MAT': '👶', 'DUE': '⚫'
    }
    const icono = iconos[eventInfo.event.extendedProps.tipo_permiso] || '📋'
    const nombre = eventInfo.event.extendedProps.nombre_permiso || 'Permiso'
    
    console.log('🎯 RENDERIZANDO PERMISO:', { icono, nombre, color: eventInfo.event.backgroundColor })
    
    return {
      html: `
        <div class="p-2 border-2 border-white rounded shadow-lg" style="background-color: ${eventInfo.event.backgroundColor}">
          <div class="flex items-center justify-center">
            <div class="text-center">
              <div class="font-bold text-white text-sm">${nombre}</div>
              <div class="text-xs text-white opacity-90">${eventInfo.event.extendedProps.descripcion || ''}</div>
            </div>
          </div>
        </div>
      `
    }
  }
  
  if (tipo === 'vacacion') {
    return {
      html: `
        <div class="p-2 text-xs border-l-4 rounded" style="border-left-color: ${eventInfo.event.backgroundColor}">
          <div class="flex items-center">
            <span class="mr-1 text-lg">🏖️</span>
            <div class="flex-1">
              <div class="font-semibold text-white">Vacaciones</div>
              <div class="text-xs opacity-80 text-white">${eventInfo.event.extendedProps.descripcion || ''}</div>
            </div>
          </div>
        </div>
      `
    }
  }


  if (tipo === 'timbre') {
    return {
      html: `
        <div class=" p-1 text-xs">
          <div class="flex items-center">
            <span class="mr-1">⏰</span>
            <div>
              <div class="font-semibold">${eventInfo.event.extendedProps.hora} | ${eventInfo.event.extendedProps.accion}</div>
              <div class="text-xs opacity-80"></div>
            </div>
          </div>
        </div>
      `
    }
  } else if (tipo === 'horario_planificado') {
    return {
      html: `
        <div class="p-2 text-xs border border-gray-600 rounded-md">
          <div class="font-bold text-center text-black">${eventInfo.event.title}</div>
        </div>
      `
    }
  } else if (tipo === 'sin_planificacion') {
    return {
      html: `
        <div class="p-2 text-md">+</div>
      `
    }
  } else {
    return {
      html: `
        <div class="fc-event-content p-1 text-xs">
          <div class="font-semibold">${eventInfo.event.extendedProps.codigo_horario}</div>
          <div class="text-xs opacity-80">${eventInfo.event.extendedProps.horas_trabajo}h</div>
        </div>
      `
    }
  }
}

const onDragStart = (horario) => {
  event.dataTransfer.setData('text/plain', JSON.stringify(horario))
}

// Funciones principales
const registrarCambio = (fecha, codigoHorario) => {
  cambiosPendientes.value[fecha] = codigoHorario
}

// 🆕 NUEVO: Método para crear solicitud por lote
const crearSolicitudMesCompleto = async () => {
  // Guardar resumen localmente antes de cualquier posible error
  const resumenLocal = resumenCambios.value;
  
  if (!resumenLocal) {
    mostrarAlerta('Error', 'No hay cambios pendientes para enviar.', 'error');
    guardandoCambios.value = false;
    cargandoGlobal.value = false;
    return;
  }

  guardandoCambios.value = true;
  cargandoGlobal.value = true;

  try {
    // Obtener horario original completo del mes
    const horarioOriginal = {};
    eventosCalendario.value.forEach(evento => {
      if (evento.startStr) {
        const fecha = evento.startStr.split('T')[0];
        horarioOriginal[fecha] = {
          codigo_horario: evento.extendedProps?.codigo_horario || 'SIN_ASIGNAR',
          descripcion_horario: evento.extendedProps?.descripcion_horario || '',
          horas_trabajo: evento.extendedProps?.horas_trabajo || 0,
          tipo_dia: evento.extendedProps?.tipo_dia || 'LABORABLE'
        };
      }
    });

    // Construir horario propuesto (combinando original + cambios)
    const horarioPropuesto = { ...horarioOriginal };
    Object.entries(cambiosPendientes.value).forEach(([fecha, nuevoCodigo]) => {
      const horarioSeleccionado = horariosDisponibles.value.find(h => h.codigo === nuevoCodigo);
      if (horarioSeleccionado) {
        horarioPropuesto[fecha] = {
          codigo_horario: nuevoCodigo,
          descripcion_horario: horarioSeleccionado.descripcion,
          horas_trabajo: horarioSeleccionado.horas_trabajo,
          tipo_dia: 'LABORABLE'
        };
      }
    });

    // Preparar solicitud
    const solicitudData = {
      tipo_solicitud_id: 2, // CORR_HORARIO
      usuario_solicitante_id: datosCalendario.value.empleado.id,
      cedula_solicitante: datosCalendario.value.empleado.cedula,
      telegram_solicitante_id: null,
      rol_solicitante: 'TRABAJADOR',
      usuario_trabajador_id: datosCalendario.value.empleado.id,
      cedula_trabajador: datosCalendario.value.empleado.cedula,
      telegram_trabajador_id: null,
      nombre_trabajador: datosCalendario.value.empleado.nombre_completo,
      usuario_jefe_id: datosCalendario.value.empleado.jefe_id || null,
      cedula_jefe: datosCalendario.value.empleado.cedula_jefe || null,
      nombre_jefe: datosCalendario.value.empleado.nombre_jefe || 'Jefe Inmediato',
      fecha_inicio: fechaInicio.value,
      fecha_fin: fechaFin.value,
      asunto: `Modificación de horario - ${nombreMesActual.value}`,
      descripcion: `Solicitud de modificación de horario para el mes de ${nombreMesActual.value} con ${resumenLocal.totalCambios} cambios realizados.`,
      prioridad: 'NORMAL',
      horario_original: horarioOriginal,
      horario_propuesto: horarioPropuesto,
      cambios_detallados: resumenLocal.cambiosDetallados,
      total_cambios: resumenLocal.totalCambios,
      total_horas_original: parseFloat(resumenLocal.horasOriginales),
      total_horas_propuesto: parseFloat(resumenLocal.horasPropuestas)
    };

    // console.log('Enviando solicitud mes completo:', solicitudData);

    // Enviar solicitud
    const response = await apiLocalSolicitud.post('/crear-solicitud-mes-completo', solicitudData);

    if (response.data.success) {
      // Limpiar cambios pendientes
      cambiosPendientes.value = {};
      
      mostrarAlerta(
        '¡Solicitud Enviada!', 
        `Se ha creado la solicitud #${response.data.solicitud_id} con ${resumenLocal.totalCambios} cambios para revisión.`,
        'success'
      );
      
      // Recargar calendario para reflejar estado
      await cargarCalendario();
    } else {
      throw new Error(response.data.mensaje || 'Error desconocido');
    }

  } catch (error) {
    console.error('Error creando solicitud mes completo:', error);
    const mensajeError = error.response?.data?.detail || error.message;
    mostrarAlerta('Error', `No se pudo crear la solicitud: ${mensajeError}`, 'error');
  } finally {
    guardandoCambios.value = false;
    cargandoGlobal.value = false;
  }
};

// 🆕 NUEVO: Método para mostrar modal de confirmación
const mostrarConfirmacionSolicitud = () => {
  if (!resumenCambios.value) {
    mostrarAlerta('Sin cambios', 'No hay cambios pendientes para enviar.', 'info');
    return;
  }

  Swal.fire({
    title: '📦 Enviar Solicitud de Cambios',
    html: `
      <div class="text-left">
        <p class="mb-4">Va a enviar una solicitud con <strong>${resumenCambios.value.totalCambios} cambios</strong> para el mes de <strong>${nombreMesActual.value}</strong></p>
        
        <div class="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <h4 class="font-semibold mb-2 text-blue-800">Resumen de Cambios:</h4>
          <div class="grid grid-cols-2 gap-2 text-sm">
            <div class="text-gray-600">Horas originales:</div>
            <div class="font-semibold">${resumenCambios.value.horasOriginales}h</div>
            
            <div class="text-gray-600">Horas propuestas:</div>
            <div class="font-semibold">${resumenCambios.value.horasPropuestas}h</div>
            
            <div class="text-gray-600">Diferencia:</div>
            <div class="font-semibold ${resumenCambios.value.diferenciaHoras >= 0 ? 'text-green-600' : 'text-red-600'}">
              ${resumenCambios.value.diferenciaHoras >= 0 ? '+' : ''}${resumenCambios.value.diferenciaHoras}h
            </div>
            
            <div class="text-gray-600">Días modificados:</div>
            <div class="font-semibold">${resumenCambios.value.totalCambios} días</div>
          </div>
        </div>
        
        <p class="mt-4 text-sm text-gray-600">
          <span class="font-semibold">⚠️ Importante:</span> La solicitud será revisada por su jefe inmediato antes de ser aplicada al sistema.
        </p>
      </div>
    `,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: '📤 Enviar Solicitud',
    cancelButtonText: '✏️ Seguir Editando',
    confirmButtonColor: '#3B82F6',
    cancelButtonColor: '#6B7280',
    width: 500
  }).then((result) => {
    if (result.isConfirmed) {
      crearSolicitudMesCompleto();
    }
  });
};

// 🆕 ACTUALIZADO: Método guardarCambios unificado
const guardarCambios = async () => {
  // Si es período histórico y hay cambios, usar el nuevo sistema de solicitudes
  if (esPeriodoHistorico.value && Object.keys(cambiosPendientes.value).length > 0) {
    await mostrarConfirmacionSolicitud();
    return;
  }
  
  // Para períodos actuales, mantener lógica original de guardado directo
  if (esPeriodoHistorico.value && !validacionHoras.value.esValido) {
    mostrarAlerta(
      'Validación requerida', 
      'Para períodos históricos, las horas planificadas deben sumar exactamente 160 horas. Por favor, acuda a la Unidad de Talento Humano.',
      'warning'
    );
    return;
  }
  
  guardandoCambios.value = true;
  cargandoGlobal.value = true;
  
  try {
    const cambiosArray = Object.entries(cambiosPendientes.value).map(([fecha, codigoHorario]) => ({
      fecha,
      codigo_horario: codigoHorario,
      empleado_id: datosCalendario.value.empleado.id
    }));
    
    // for (const cambio of cambiosArray) {
    //   await apiLocal.put('/actualizar-horario-calendario/', cambio);
    // }
    
    cambiosPendientes.value = {};
    mostrarAlerta('¡Éxito!', 'Cambios guardados correctamente.', 'success');
    await cargarCalendario();
    
  } catch (error) {
    console.error('Error guardando cambios:', error);
    const mensajeError = error.response?.data?.detail || error.message;
    mostrarAlerta('Error', `No se pudieron guardar los cambios: ${mensajeError}`, 'error');
  } finally {
    guardandoCambios.value = false;
    cargandoGlobal.value = false;
  }
};

const cargarCalendario = async () => {
  if (!filtrosValidos.value) {
    mostrarAlerta('Faltan datos', 'Por favor, complete todos los filtros', 'warning')
    return
  }
  if (mesSeleccionado.value) {
    const fechas = calcularFechasDelMes(mesSeleccionado.value)
    fechaInicio.value = fechas.inicio
    fechaFin.value = fechas.fin
  }
  cargandoCalendario.value = true
  cargandoGlobal.value = true
  cambiosPendientes.value = {}
  try {
    // let endpoint = '/calendario-asistencias/'
    let endpoint = '/calendario-con-permisos/'
    let params = {
      fecha_inicio: fechaInicio.value,
      fecha_fin: fechaFin.value
    }
    if (tipoVisualizacion.value === 'departamento' || permisosUsuario.value.soloVerSuDepartamento) {
      params.depa_id = departamentoSeleccionado.value?.id || departamentoSeleccionado.value?.depa_id
    } else {
      params.empleado_id = empleadoSeleccionado.value?.empl_id
      if (empleadoSeleccionado.value?.cedula) {
        params.cedula = empleadoSeleccionado.value.cedula
      }
    }
    // console.log('Cargando calendario con params:', params)
    const response = await apiLocal.get(endpoint, { params })
    if (response.data) {
      datosCalendario.value = response.data
      eventosCalendario.value = response.data.eventos || []
      mostrarCalendario.value = true
      if (calendarRef.value && mesSeleccionado.value) {
        const calendarApi = calendarRef.value.getApi()
        calendarApi.gotoDate(`${mesSeleccionado.value}-01`)
      }
      // console.log('Calendario cargado exitosamente:', {
      //   empleado: datosCalendario.value.empleado,
      //   eventos: eventosCalendario.value.length,
      //   horarios: datosCalendario.value.horarios_disponibles?.length
      // })
      mostrarAlerta('¡Calendario cargado!', `Calendario de ${nombreMesActual.value} cargado correctamente.`)
    } else {
      throw new Error('Error en la respuesta del servidor')
    }
  } catch (error) {
    console.error('Error cargando calendario:', error)
    const mensajeError = error.response?.data?.detail || error.message
    mostrarAlerta('Error', `No se pudo cargar el calendario: ${mensajeError}`, 'error')
    mostrarCalendario.value = false
  } finally {
    cargandoCalendario.value = false
    cargandoGlobal.value = false
  }
}

const cargarCalendarioAutomatico = async () => {
  if (filtrosValidos.value && mesSeleccionado.value) {
    await cargarCalendario()
  }
}

// Funciones para los modales
const cargarHorariosDisponibles = async () => {
  cargandoHorarios.value = true
  try {
    const response = await apiLocal.get('/horarios-disponibles/')
    horariosDisponibles.value = response.data.map(horario => ({
      ...horario,
      color: generarColorHorario(horario.codigo)
    }))
  } catch (error) {
    console.error('Error cargando horarios:', error)
    mostrarAlerta('Error', 'No se pudieron cargar los horarios disponibles', 'error')
  } finally {
    cargandoHorarios.value = false
  }
}

const cargarColegasDisponibles = async () => {
  try {
    const params = {
      usuario_rol: permisosUsuario.value.rol,
      usuario_depa_id: permisosUsuario.value.depa_id,
      excluir_empl_id: datosCalendario.value?.empleado?.id
    }
    const response = await apiLocal.get('/empleados-por-departamento/', { params })
    colegasDisponibles.value = response.data
  } catch (error) {
    console.error('Error cargando colegas:', error)
    colegasDisponibles.value = []
  }
}

const cargarDetallesHorario = async (horaId) => {
  try {
    const response = await apiLocal.get(`/detalles-horario/${horaId}/`)
    detallesHorarioSeleccionado.value = response.data
  } catch (error) {
    console.error('Error cargando detalles del horario:', error)
    detallesHorarioSeleccionado.value = []
  }
}

const generarColorHorario = (codigo) => {
  const colores = {
    'AG': '#3B82F6',
    'AD': '#10B981',
    'VA': '#F59E0B',
    'VI': '#EF4444',
    'TE': '#8B5CF6',
    'LI': '#06B6D4',
    'DO': '#F97316',
    'FE': '#EC4899',
  }
  return colores[codigo] || '#6B7280'
}

// MODIFICADO: Función para abrir modal de horario - ahora maneja días sin horario

const abrirModalHorario = () => {
  tipoModalActivo.value = 'horario'
  // Si hay evento seleccionado, usar su código, sino vacío
  nuevoCodigoHorario.value = eventoSeleccionado.value?.extendedProps?.codigo_horario || ''
  
  // Si hay código, cargar detalles
  if (nuevoCodigoHorario.value) {
    const horarioActual = horariosDisponibles.value.find(h => h.codigo === nuevoCodigoHorario.value)
    if (horarioActual) {
      cargarDetallesHorario(horarioActual.hora_id)
    }
  }
}

const abrirModalTurno = () => {
  tipoModalActivo.value = 'turno'
  // Resetear formulario
  formCambioTurno.value = {
    tipo_cambio: '',
    nuevo_turno: '',
    colega_id: '',
    motivo: '',
    observaciones: ''
  }
}



// MODIFICADO: abrirModalTimbre para asegurar timbres cargados
// const abrirModalTimbre = async () => {
//   // Asegurar que los timbres estén cargados
//   if (timbresDelDia.value.length === 0) {
//     await cargarTimbresDelDia(fechaSeleccionada.value)
//   }
  
//   tipoModalActivo.value = 'timbre'
//   // Resetear formulario pero mantener datos existentes si hay timbres
//   formTimbres.value = {
//     entrada: timbresDelDia.value.find(t => t.tipo === 'E')?.hora?.substring(11, 16) || '',
//     salida: timbresDelDia.value.find(t => t.tipo === 'S')?.hora?.substring(11, 16) || '',
//     entrada_almuerzo: timbresDelDia.value.find(t => t.tipo === 'SA')?.hora?.substring(11, 16) || '',
//     salida_almuerzo: timbresDelDia.value.find(t => t.tipo === 'EA')?.hora?.substring(11, 16) || '',
//     tipo_registro: 'normal',
//     observaciones: ''
//   }
// }



const abrirModalTimbre = async () => {
  // Asegurar que los timbres estén cargados
  if (timbresDelDia.value.length === 0) {
    await cargarTimbresDelDia(fechaSeleccionada.value)
  }
  
  tipoModalActivo.value = 'timbre'
  // Resetear formulario
  resetearFormularioTimbre()
}


// NUEVO: Función auxiliar para formatear hora (si no existe)
const formatHora = (horaString) => {
  if (!horaString) return '--:--'
  
  try {
    // Manejar diferentes formatos de hora
    let hora = horaString
    if (horaString.includes('T')) {
      hora = horaString.split('T')[1]
    }
    
    const [horas, minutos] = hora.substring(0, 5).split(':')
    return `${horas.padStart(2, '0')}:${minutos.padStart(2, '0')}`
  } catch (error) {
    console.error('Error formateando hora:', error, horaString)
    return '--:--'
  }
}



const volverAlSelector = () => {
  tipoModalActivo.value = 'selector'
}

//MODIFICADO: Función para cancelar edición - ahora resetea nuevoCodigoHorario
const cancelarEdicion = () => {
  mostrarModalEdicion.value = false
  eventoSeleccionado.value = null
  fechaSeleccionada.value = ''
  tipoModalActivo.value = null
  nuevoCodigoHorario.value = ''
  detallesHorarioSeleccionado.value = []
}

// MODIFICADO: Función para guardar nuevo horario - ahora maneja días sin horario
const guardarNuevoHorario = async () => {
  if (!nuevoCodigoHorario.value || !fechaSeleccionada.value) return
  
  guardandoCambioHorario.value = true
  
  try {
    const horarioSeleccionado = horariosDisponibles.value.find(h => h.codigo === nuevoCodigoHorario.value)
    if (!horarioSeleccionado) throw new Error('Horario no encontrado')
    
    const cambio = {
      fecha: fechaSeleccionada.value,
      codigo_horario: nuevoCodigoHorario.value,
      empleado_id: datosCalendario.value.empleado.id,
      hora_id: horarioSeleccionado.hora_id
    }
    
    const calendarApi = calendarRef.value.getApi()
    
    if (eventoSeleccionado.value) {
      // Actualizar evento existente
      const evento = calendarApi.getEventById(eventoSeleccionado.value.id)
      if (evento) {
        evento.setProp('title', `${nuevoCodigoHorario.value} - ${horarioSeleccionado.descripcion}`)
        evento.setProp('color', horarioSeleccionado.color)
        evento.setExtendedProp('codigo_horario', nuevoCodigoHorario.value)
        evento.setExtendedProp('descripcion_horario', horarioSeleccionado.descripcion)
        evento.setExtendedProp('horas_trabajo', horarioSeleccionado.horas_trabajo)
      }
    } else {
      // Crear nuevo evento
      const nuevoEvento = {
        id: `asistencia_${fechaSeleccionada.value}`,
        title: `${nuevoCodigoHorario.value} - ${horarioSeleccionado.descripcion}`,
        start: fechaSeleccionada.value,
        end: fechaSeleccionada.value,
        allDay: true,
        color: horarioSeleccionado.color,
        extendedProps: {
          codigo_horario: nuevoCodigoHorario.value,
          descripcion_horario: horarioSeleccionado.descripcion,
          horas_trabajo: horarioSeleccionado.horas_trabajo,
          editable: true,
          esNuevo: true
        }
      }
      calendarApi.addEvent(nuevoEvento)
    }
    
    registrarCambio(fechaSeleccionada.value, nuevoCodigoHorario.value)
    
    const accion = eventoSeleccionado.value ? 'actualizado' : 'asignado'
    mostrarAlerta('¡Éxito!', `Horario ${accion} a ${nuevoCodigoHorario.value}`, 'success')
    cancelarEdicion()
    
  } catch (error) {
    console.error('Error guardando horario:', error)
    const mensajeError = error.response?.data?.detail || error.message
    mostrarAlerta('Error', `No se pudo ${eventoSeleccionado.value ? 'actualizar' : 'asignar'} el horario: ${mensajeError}`, 'error')
  } finally {
    guardandoCambioHorario.value = false
  }
}

const guardarCambioTurno = async () => {
  if (!formCambioTurno.value.tipo_cambio || !formCambioTurno.value.motivo) {
    mostrarAlerta('Error', 'Por favor complete todos los campos obligatorios', 'error')
    return
  }

  guardandoCambioTurno.value = true
  try {
    const solicitud = {
      fecha: eventoSeleccionado.value.startStr.split('T')[0],
      empleado_id: datosCalendario.value.empleado.id,
      tipo_cambio: formCambioTurno.value.tipo_cambio,
      nuevo_turno: formCambioTurno.value.nuevo_turno,
      colega_id: formCambioTurno.value.colega_id,
      motivo: formCambioTurno.value.motivo,
      observaciones: formCambioTurno.value.observaciones,
      estado: 'pendiente',
      fecha_solicitud: new Date().toISOString().split('T')[0]
    }

    // Guardar en el backend
    const response = await apiLocalSolicitud.post('/solicitudes-cambio-turno/', solicitud)
    
    mostrarAlerta('¡Éxito!', 'Solicitud de cambio de turno enviada correctamente', 'success')
    cancelarEdicion()
  } catch (error) {
    console.error('Error guardando cambio de turno:', error)
    const mensajeError = error.response?.data?.detail || error.message
    mostrarAlerta('Error', `No se pudo enviar la solicitud: ${mensajeError}`, 'error')
  } finally {
    guardandoCambioTurno.value = false
  }
}



const guardarTimbreIndividual = async () => {
  if (!tipoTimbreSeleccionado.value || !horaTimbre.value || !observacionesTimbre.value) {
    mostrarAlerta('Error', 'Complete todos los campos requeridos', 'error')
    return
  }

  guardandoTimbre.value = true
  try {
    // Mapeo de tipos a códigos numéricos
    const codigosTimbres = {
      'E': 0,  // Entrada
      'S': 1,  // Salida  
      'SA': 3, // Inicio Almuerzo
      'EA': 2  // Fin Almuerzo
    }

    // Estructurar solicitud de UN SOLO timbre
    const solicitudTimbre = {
      // Datos del solicitante
      empleado_id: datosCalendario.value.empleado.id,
      cedula: datosCalendario.value.empleado.cedula,
      nombre: datosCalendario.value.empleado.nombre_completo,
      
      // Datos del jefe
      jefe_id: datosCalendario.value.empleado.jefe_id,
      cedula_jefe: datosCalendario.value.empleado.cedula_jefe,
      nombre_jefe: datosCalendario.value.empleado.nombre_jefe,
      
      // Datos específicos del timbre
      fecha: fechaSeleccionada.value,
      tipo_timbre: tipoTimbreSeleccionado.value,
      codigo_timbre: codigosTimbres[tipoTimbreSeleccionado.value],
      hora: horaTimbre.value,
      observaciones: observacionesTimbre.value,
      justificacion: `Timbre ${tipoTimbreSeleccionado.value} no registrado - ${observacionesTimbre.value}`
    }

    // Crear SOLICITUD en database_tthh
    const response = await apiLocalSolicitud.post('/solicitar-timbre-individual/', solicitudTimbre)
    
    mostrarAlerta(
      '¡Solicitud Creada!', 
      `Solicitud de timbre ${tipoTimbreSeleccionado.value} enviada para aprobación.`, 
      'success'
    )
    
    // Resetear y cerrar modal
    resetearFormularioTimbre()
    cancelarEdicion()
    
  } catch (error) {
    console.error('Error creando solicitud de timbre:', error)
    const mensajeError = error.response?.data?.detail || error.message
    mostrarAlerta('Error', `No se pudo crear la solicitud: ${mensajeError}`, 'error')
  } finally {
    guardandoTimbre.value = false
  }
}

const resetearFormularioTimbre = () => {
  tipoTimbreSeleccionado.value = null
  horaTimbre.value = ''
  observacionesTimbre.value = ''
}



// MODIFICADO: guardarTimbres para crear solicitud en database_tthh
// const guardarTimbres = async () => {
//   if (!formTimbres.value.entrada && !formTimbres.value.salida) {
//     mostrarAlerta('Error', 'Debe registrar al menos una hora de entrada o salida', 'error')
//     return
//   }

//   guardandoTimbre.value = true
//   try {
//     // Estructurar datos para la solicitud
//     const solicitudTimbre = {
//       // Datos del solicitante (trabajador)
//       empleado_id: datosCalendario.value.empleado.id,
//       cedula: datosCalendario.value.empleado.cedula,
//       nombre: datosCalendario.value.empleado.nombre_completo,
      
//       // Datos del jefe (para notificación)
//       jefe_id: datosCalendario.value.empleado.jefe_id,
//       cedula_jefe: datosCalendario.value.empleado.cedula_jefe,
//       nombre_jefe: datosCalendario.value.empleado.nombre_jefe,
      
//       // Datos específicos del timbre
//       fecha: fechaSeleccionada.value,
//       timbres: {
//         entrada: formTimbres.value.entrada,
//         salida: formTimbres.value.salida,
//         entrada_almuerzo: formTimbres.value.entrada_almuerzo,
//         salida_almuerzo: formTimbres.value.salida_almuerzo
//       },
//       tipo_registro: formTimbres.value.tipo_registro,
//       observaciones: formTimbres.value.observaciones,
//       total_horas: horarioCalculado.value.totalHoras,
//       tiempo_almuerzo: horarioCalculado.value.tiempoAlmuerzo,
      
//       // Metadata de la solicitud
//       prioridad: 'NORMAL',
//       justificacion: `Asignación manual de timbres para ${fechaSeleccionada.value}`
//     }

//     // Crear SOLICITUD en database_tthh (no insertar directamente en fulltime)
//     const response = await apiLocalSolicitud.post('/solicitar-asignacion-timbre/', solicitudTimbre)
    
//     // Recargar timbres después de guardar
//     await cargarTimbresDelDia(fechaSeleccionada.value)
    
//     mostrarAlerta(
//       '¡Solicitud Creada!', 
//       'La solicitud de asignación de timbres ha sido enviada para aprobación.', 
//       'success'
//     )
    
//     // Cerrar modal después de éxito
//     cancelarEdicion()
    
//   } catch (error) {
//     console.error('Error creando solicitud de timbre:', error)
//     const mensajeError = error.response?.data?.detail || error.message
//     mostrarAlerta('Error', `No se pudo crear la solicitud: ${mensajeError}`, 'error')
//   } finally {
//     guardandoTimbre.value = false
//   }
// }



const revertirCambios = () => {
  Swal.fire({
    title: '¿Revertir cambios?',
    text: 'Se perderán todos los cambios no guardados',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, revertir',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#EF4444',
    cancelButtonColor: '#6B7280'
  }).then((result) => {
    if (result.isConfirmed) {
      cambiosPendientes.value = {}
      cargarCalendario()
      mostrarAlerta('Cambios revertidos', 'Todos los cambios han sido revertidos.', 'success')
    }
  })
}

const exportarPDF = async () => {
  if (!datosCalendario.value) return
  generandoPDF.value = true
  cargandoGlobal.value = true
  try {
    const params = {
      fecha_inicio: fechaInicio.value,
      fecha_fin: fechaFin.value
    }
    if (tipoVisualizacion.value === 'departamento' || permisosUsuario.value.soloVerSuDepartamento) {
      params.depa_id = departamentoSeleccionado.value?.id || departamentoSeleccionado.value?.depa_id
    } else {
      params.empleado_id = empleadoSeleccionado.value?.empl_id
    }
    const response = await apiLocal.get('/reporte-horarios-pdf/', { 
      params,
      responseType: 'blob'
    })
    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    let nombreArchivo = `reporte_horarios_`
    if (tipoVisualizacion.value === 'departamento' || permisosUsuario.value.soloVerSuDepartamento) {
      nombreArchivo += `${departamentoSeleccionado.value?.nombre || departamentoSeleccionado.value?.descripcion || 'departamento'}`
    } else {
      nombreArchivo += `${empleadoSeleccionado.value?.cedula || 'empleado'}`
    }
    nombreArchivo += `_${mesSeleccionado.value}.pdf`
    link.setAttribute('download', nombreArchivo)
    document.body.appendChild(link)
    link.click()
    link.remove()
    mostrarAlerta('¡Éxito!', 'PDF generado exitosamente', 'success')
  } catch (error) {
    console.error('Error generando PDF:', error)
    mostrarAlerta('Error', 'No se pudo generar el PDF: ' + (error.response?.data?.detail || error.message), 'error')
  } finally {
    generandoPDF.value = false
    cargandoGlobal.value = false
  }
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

const cargarDepartamentos = async () => {
  cargandoDepartamentos.value = true
  try {
    const permisos = permisosUsuario.value
    if (permisos.rol === 'HOD' && !permisos.depa_id) {
      mostrarAlerta('Error', 'No se pudo determinar el departamento del usuario', 'error')
      return
    }
    const params = {
      usuario_rol: permisos.rol,
      usuario_depa_id: permisos.depa_id
    }
    const response = await apiLocal.get('/departamentos/', { params })
    departamentos.value = response.data
    if (permisos.soloVerSuDepartamento && departamentos.value.length > 0) {
      departamentoSeleccionado.value = departamentos.value[0]
    }
  } catch (error) {
    mostrarAlerta('Error', 'No se pudieron cargar los departamentos', 'error')
  } finally {
    cargandoDepartamentos.value = false
  }
}

const cargarEmpleados = async () => {
  cargandoEmpleados.value = true
  try {
    const permisos = permisosUsuario.value
    if (permisos.soloVerseASiMismo) {
      const response = await apiLocal.get('/mi-informacion/')
      empleados.value = [response.data]
      if (empleados.value.length > 0) {
        empleadoSeleccionado.value = empleados.value[0]
      }
      return
    }
    if (permisos.rol === 'HOD' && !permisos.depa_id) {
      mostrarAlerta('Error', 'No se pudo determinar el departamento del usuario', 'error')
      return
    }
    const params = {
      usuario_rol: permisos.rol,
      usuario_empl_id: permisos.empl_id,
      usuario_depa_id: permisos.depa_id
    }
    if (permisos.rol === 'ADMIN' && departamentoSeleccionado.value && departamentoSeleccionado.value.id) {
      params.depa_id = departamentoSeleccionado.value.id
    }
    const response = await apiLocal.get('/empleados-por-departamento/', { params })
    empleados.value = response.data
    if (permisos.soloVerSuDepartamento && empleados.value.length > 0 && !empleadoSeleccionado.value) {
      empleadoSeleccionado.value = empleados.value[0]
    }
  } catch (error) {
    mostrarAlerta('Error', 'No se pudieron cargar los empleados', 'error')
  } finally {
    cargandoEmpleados.value = false
  }
}

const onDepartamentoChange = () => {
  datosCalendario.value = null
  mostrarCalendario.value = false
  if (tipoVisualizacion.value === 'trabajador' && permisosUsuario.value.rol === 'ADMIN') {
    cargarEmpleados()
  }
}

const inicializarFechas = () => {
  const hoy = new Date()
  const mesActual = `${hoy.getFullYear()}-${(hoy.getMonth() + 1).toString().padStart(2, '0')}`
  mesSeleccionado.value = mesActual
  const fechas = calcularFechasDelMes(mesActual)
  fechaInicio.value = fechas.inicio
  fechaFin.value = fechas.fin
}

// Watchers
watch(nuevoCodigoHorario, async (nuevoCodigo) => {
  if (nuevoCodigo) {
    const horario = horariosDisponibles.value.find(h => h.codigo === nuevoCodigo)
    if (horario) {
      await cargarDetallesHorario(horario.hora_id)
    }
  } else {
    detallesHorarioSeleccionado.value = []
  }
})

watch(mesSeleccionado, (nuevoMes) => {
  if (nuevoMes && filtrosValidos.value) {
    cargarCalendarioAutomatico()
  }
})

watch(permisosUsuario, (nuevosPermisos) => {
  if (nuevosPermisos.soloVerseASiMismo) {
    tipoVisualizacion.value = 'trabajador'
    cargarEmpleados()
  } else if (nuevosPermisos.soloVerSuDepartamento) {
    tipoVisualizacion.value = 'departamento'
    cargarDepartamentos()
  }
}, { immediate: true })

watch(tipoVisualizacion, async (newVal) => {
  datosCalendario.value = null
  mostrarCalendario.value = false
  if (newVal === 'departamento') {
    await cargarDepartamentos()
    empleadoSeleccionado.value = null
  } else {
    if (permisosUsuario.value.rol === 'ADMIN') {
      if (departamentoSeleccionado.value) {
        await cargarEmpleados()
      } else {
        empleados.value = []
        empleadoSeleccionado.value = null
      }
    } else {
      await cargarEmpleados()
    }
  }
  if (mesSeleccionado.value && filtrosValidos.value) {
    cargarCalendarioAutomatico()
  }
})

watch(departamentoSeleccionado, (newVal) => {
  if (newVal) {
    datosCalendario.value = null
    mostrarCalendario.value = false
    if (tipoVisualizacion.value === 'trabajador' && permisosUsuario.value.rol === 'ADMIN') {
      cargarEmpleados()
    } else if (mesSeleccionado.value && filtrosValidos.value) {
      cargarCalendarioAutomatico()
    }
  }
})

watch(empleadoSeleccionado, (newVal) => {
  if (newVal && (tipoVisualizacion.value === 'trabajador' || permisosUsuario.value.soloVerseASiMismo)) {
    datosCalendario.value = null
    mostrarCalendario.value = false
    if (mesSeleccionado.value && filtrosValidos.value) {
      cargarCalendarioAutomatico()
    }
  }
})

onMounted(() => {
  inicializarFechas()  
  if (permisosUsuario.value.rol === 'ADMIN' || permisosUsuario.value.soloVerSuDepartamento) {
    cargarDepartamentos()
  }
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
  border: 4px solid #3B82F6;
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
.min-h-0 {
  min-height: 0;
}
:deep(.fc) {
  font-family: inherit;
}
:deep(.fc-event) {
  cursor: move;
  border: none;
  border-radius: 6px;
}
:deep(.fc-event:hover) {
  opacity: 0.9;
  transform: scale(1.02);
  transition: all 0.2s ease;
}
:deep(.fc-day-today) {
  background-color: #eff6ff !important;
}
:deep(.fc-highlight) {
  background-color: #dbeafe;
}
input[type="month"] {
  position: relative;
}
input[type="month"]::-webkit-calendar-picker-indicator {
  cursor: pointer;
  opacity: 0;
  position: absolute;
  right: 0;
  top: 0;
  width: 100%;
  height: 100%;
}
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

/* NUEVO: Estilos para días sin horario */
:deep(.fc-event-sin-horario) {
  background: transparent !important;
  border: none !important;
  cursor: pointer;
}

:deep(.fc-event-sin-horario .fc-event-main) {
  padding: 2px;
}

:deep(.fc-daygrid-day-frame) {
  cursor: pointer;
  min-height: 80px;
}

:deep(.fc-daygrid-day:hover) {
  background-color: #f8fafc;
}


</style>