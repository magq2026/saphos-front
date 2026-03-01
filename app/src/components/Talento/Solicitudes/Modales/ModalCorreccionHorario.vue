<!-- src/components/Talento/Solicitudes/Modales/ModalCorreccionHorario.vue -->
<template>
  <div class="modal-overlay" @click.self="$emit('cerrar')">
    <div class="modal-content">
      <div class="modal-header">
        <h3>✏️ Solicitar Corrección de Horario</h3>
        <button class="btn-cerrar" @click="$emit('cerrar')">×</button>
      </div>
      
      <div class="modal-body">
        <div class="info-fechas">
          <h4>Fechas a Corregir ({{ fechasSeleccionadas.length }}):</h4>
          <div class="fechas-lista">
            <span v-for="fecha in fechasSeleccionadas" :key="fecha" class="fecha-chip">
              {{ formatFecha(fecha) }}
            </span>
          </div>
        </div>

        <!-- Información del horario actual -->
        <div class="mb-6 p-3 bg-gray-50 rounded-lg border border-gray-200">
          <h4 class="font-medium text-gray-700 mb-2">📊 Horario Actual en las Fechas Seleccionadas</h4>
          <div class="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span class="text-gray-600">Código:</span>
              <span class="font-semibold ml-2">{{ horarioActual?.codigo || 'Variable' }}</span>
            </div>
            <div>
              <span class="text-gray-600">Horas:</span>
              <span class="font-semibold ml-2">{{ horarioActual?.horas_trabajo || 0 }}h</span>
            </div>
            <div class="col-span-2">
              <span class="text-gray-600">Descripción:</span>
              <span class="font-semibold ml-2">{{ horarioActual?.descripcion || 'Horario variable según fecha' }}</span>
            </div>
            <div class="col-span-2 text-xs text-orange-600">
              ⚠️ El horario puede variar entre las fechas seleccionadas
            </div>
          </div>
        </div>

        <!-- Selector de horario correcto -->
        <div class="mb-6">
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Seleccionar Horario Correcto
          </label>
          <div class="relative">
            <select 
              v-model="horarioCorrectoId"
              class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200 appearance-none bg-white"
              :disabled="cargandoHorarios"
              @change="onHorarioChange"
            >
              <option value="">Seleccionar código de horario...</option>
              <option 
                v-for="horario in horariosDisponiblesOrdenados" 
                :key="horario.hora_id" 
                :value="horario.hora_id"
              >
                {{ horario.codigo }} - {{ horario.descripcion }} ({{ horario.horas_trabajo }}h)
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
        <div v-if="horarioSeleccionadoInfo" class="mb-6 p-3 bg-orange-50 rounded-lg border border-orange-200">
          <h4 class="font-medium text-orange-800 mb-2">🎯 Información del Horario Correcto</h4>
          <div class="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span class="text-orange-600">Código:</span>
              <span class="font-semibold ml-2">{{ horarioSeleccionadoInfo.codigo }}</span>
            </div>
            <div>
              <span class="text-orange-600">Horas:</span>
              <span class="font-semibold ml-2">{{ horarioSeleccionadoInfo.horas_trabajo }}h</span>
            </div>
            <div class="col-span-2">
              <span class="text-orange-600">Descripción:</span>
              <span class="font-semibold ml-2">{{ horarioSeleccionadoInfo.descripcion }}</span>
            </div>
            <div v-if="horarioSeleccionadoInfo.almuerzo_minutos" class="col-span-2">
              <span class="text-orange-600">Almuerzo:</span>
              <span class="font-semibold ml-2">{{ horarioSeleccionadoInfo.almuerzo_minutos }} min</span>
            </div>
          </div>
        </div>

        <!-- Detalles del horario seleccionado -->
        <div v-if="detallesHorarioSeleccionado.length > 0" class="mb-6">
          <h4 class="font-medium text-gray-700 mb-2">⏰ Detalles del Horario Correcto</h4>
          <div class="space-y-2 max-h-40 overflow-y-auto">
            <div 
              v-for="detalle in detallesHorarioSeleccionado" 
              :key="detalle.deho_id"
              class="p-2 bg-white border border-gray-200 rounded-lg text-sm"
            >
              <div class="flex justify-between items-center">
                <span class="font-medium">{{ detalle.entrada_salida === 'E' ? '🟢 Entrada' : '🔴 Salida' }}</span>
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

        <div class="form-group">
          <label>Motivo de la Corrección:</label>
          <textarea 
            v-model="motivo" 
            placeholder="Describe el motivo de la corrección y qué ocurrió realmente en esas fechas..."
            rows="4"
            class="form-control"
          ></textarea>
        </div>

        <!-- Campos adicionales para corrección específica -->
        <div class="grid grid-cols-2 gap-4 mb-6">
          <div class="form-group">
            <label>Hora Entrada Real:</label>
            <input v-model="horaEntradaReal" type="time" class="form-control">
          </div>
          <div class="form-group">
            <label>Hora Salida Real:</label>
            <input v-model="horaSalidaReal" type="time" class="form-control">
          </div>
        </div>
      </div>
      
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="$emit('cerrar')">Cancelar</button>
        <button 
          class="btn btn-primary" 
          @click="enviarSolicitud" 
          :disabled="!motivo || !horarioCorrectoId || enviandoSolicitud"
        >
          <span v-if="enviandoSolicitud" class="flex items-center">
            <div class="loader-spinner-small mr-2"></div>
            Enviando...
          </span>
          <span v-else class="flex items-center">
            📤 Enviar Solicitud de Corrección
          </span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import apiLocal from '../../../../services/apiLocal2'

const props = defineProps(['fechasSeleccionadas', 'usuarioActual'])
const emit = defineEmits(['cerrar', 'solicitud-creada'])

// Estados reactivos
const motivo = ref('')
const horarioCorrectoId = ref('')
const horaEntradaReal = ref('08:00')
const horaSalidaReal = ref('16:00')
const horariosDisponibles = ref([])
const horarioActual = ref(null)
const detallesHorarioSeleccionado = ref([])
const cargandoHorarios = ref(false)
const enviandoSolicitud = ref(false)

// Computed para ordenar horarios (misma lógica que el modal anterior)
const horariosDisponiblesOrdenados = computed(() => {
  return [...horariosDisponibles.value].sort((a, b) => {
    // 1. Primero por horas de trabajo (descendente)
    if (b.horas_trabajo !== a.horas_trabajo) {
      return b.horas_trabajo - a.horas_trabajo
    }
    // 2. Luego por código del horario
    if (a.codigo < b.codigo) return -1
    if (a.codigo > b.codigo) return 1
    // 3. Si los horarios tienen hora_desde y hora_hasta, ordenar por ellos
    if (a.hora_desde && b.hora_desde) {
      if (a.hora_desde < b.hora_desde) return -1
      if (a.hora_desde > b.hora_desde) return 1
    }
    if (a.hora_hasta && b.hora_hasta) {
      return a.hora_hasta.localeCompare(b.hora_hasta)
    }
    return 0
  })
})

const horarioSeleccionadoInfo = computed(() => {
  if (!horarioCorrectoId.value) return null
  return horariosDisponibles.value.find(h => h.hora_id === horarioCorrectoId.value)
})

// Funciones de utilidad
const formatFecha = (fecha) => {
  return new Date(fecha).toLocaleDateString('es-ES', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const formatHora = (horaString) => {
  if (!horaString) return ''
  try {
    const fecha = new Date(horaString)
    return fecha.toLocaleTimeString('es', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    })
  } catch {
    const [hours, minutes] = horaString.split(':')
    return `${hours.padStart(2, '0')}:${minutes ? minutes.padStart(2, '0') : '00'}`
  }
}

// Funciones para cargar datos
const cargarHorariosDisponibles = async () => {
  cargandoHorarios.value = true
  try {
    const response = await apiLocal.get('/horarios-disponibles/')
    horariosDisponibles.value = response.data.map(horario => ({
      ...horario,
      color: generarColorHorario(horario.codigo)
    }))
    
    await cargarHorarioActual()
  } catch (error) {
    console.error('Error cargando horarios:', error)
  } finally {
    cargandoHorarios.value = false
  }
}

const cargarHorarioActual = async () => {
  try {
    // Simular carga del horario actual
    horarioActual.value = {
      codigo: 'VAR',
      descripcion: 'Horario Variable',
      horas_trabajo: 8
    }
  } catch (error) {
    console.error('Error cargando horario actual:', error)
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
    'AG': '#3B82F6', // Azul
    'AD': '#10B981', // Verde
    'VA': '#F59E0B', // Amarillo
    'VI': '#EF4444', // Rojo
    'TE': '#8B5CF6', // Púrpura
    'LI': '#06B6D4', // Cian
    'DO': '#F97316', // Naranja
    'FE': '#EC4899', // Rosa
  }
  return colores[codigo] || '#6B7280'
}

// Event handlers
const onHorarioChange = () => {
  if (horarioCorrectoId.value) {
    cargarDetallesHorario(horarioCorrectoId.value)
  } else {
    detallesHorarioSeleccionado.value = []
  }
}

const enviarSolicitud = async () => {
  enviandoSolicitud.value = true
  
  try {
    const horarioSeleccionado = horariosDisponibles.value.find(h => h.hora_id === horarioCorrectoId.value)
    
    const solicitudData = {
      tipo: 'CORRECCION_HORARIO',
      fechas: props.fechasSeleccionadas,
      motivo: motivo.value,
      horario_actual: horarioActual.value,
      horario_correcto: horarioSeleccionado,
      horario_real: {
        entrada: horaEntradaReal.value,
        salida: horaSalidaReal.value
      },
      usuario_solicitante_id: props.usuarioActual.empl_id,
      cedula_solicitante: props.usuarioActual.cedula,
      nombre_solicitante: `${props.usuarioActual.nombre} ${props.usuarioActual.apellido}`,
      fecha_solicitud: new Date().toISOString()
    }
    
    console.log('📤 Enviando solicitud de corrección:', solicitudData)
    emit('solicitud-creada', solicitudData)
    
  } catch (error) {
    console.error('Error enviando solicitud:', error)
    alert('❌ Error al enviar la solicitud: ' + error.message)
  } finally {
    enviandoSolicitud.value = false
  }
}

// Inicialización
onMounted(() => {
  cargarHorariosDisponibles()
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

@keyframes rotation {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #e0e0e0;
  background: #fff3e0;
  border-radius: 8px 8px 0 0;
}

.modal-header h3 {
  margin: 0;
  color: #e65100;
  font-size: 1.2rem;
}

.btn-cerrar {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-cerrar:hover {
  background: #e0e0e0;
  border-radius: 50%;
}

.modal-body {
  padding: 20px;
}

.info-fechas {
  margin-bottom: 20px;
  padding: 15px;
  background: #fff8e1;
  border-radius: 6px;
  border: 1px solid #ffe082;
}

.info-fechas h4 {
  margin: 0 0 10px 0;
  color: #e65100;
  font-size: 1rem;
}

.fechas-lista {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.fecha-chip {
  background: #ffe0b2;
  color: #e65100;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.8rem;
  border: 1px solid #ffb74d;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #333;
}

.form-control {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  font-family: inherit;
  box-sizing: border-box;
}

.form-control:focus {
  outline: none;
  border-color: #e65100;
  box-shadow: 0 0 0 2px rgba(230, 81, 0, 0.2);
}

textarea.form-control {
  resize: vertical;
  min-height: 80px;
}

select.form-control {
  cursor: pointer;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 20px;
  border-top: 1px solid #e0e0e0;
  background: #f9f9f9;
  border-radius: 0 0 8px 8px;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: background-color 0.2s;
}

.btn-primary {
  background: #e65100;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #d84315;
}

.btn-primary:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.btn-secondary {
  background: #6c757d;
  color: white;
}

.btn-secondary:hover {
  background: #5a6268;
}

@media (max-width: 768px) {
  .modal-content {
    width: 95%;
    margin: 20px;
  }
  
  .modal-footer {
    flex-direction: column;
  }
  
  .btn {
    width: 100%;
  }
}
</style>