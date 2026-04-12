<!-- src/components/Talento/Solicitudes/Modales/ModalAsignacionTimbre.vue -->
<template>
  <div class="modal-overlay" @click.self="$emit('cerrar')">
    <div class="modal-content">
      <div class="modal-header">
        <h3>⏰ Solicitar Asignación Manual de Timbres</h3>
        <button class="btn-cerrar" @click="$emit('cerrar')">×</button>
      </div>
      
      <div class="modal-body">
        <div class="info-fechas">
          <h4>Fechas Seleccionadas ({{ fechasSeleccionadas.length }}):</h4>
          <div class="fechas-lista">
            <span v-for="fecha in fechasSeleccionadas" :key="fecha" class="fecha-chip">
              {{ formatFecha(fecha) }}
            </span>
          </div>
        </div>

        <div class="form-group">
          <label>Justificación:</label>
          <textarea 
            v-model="justificacion" 
            placeholder="Describe el motivo de la solicitud de timbres manuales..."
            rows="4"
            class="form-control"
          ></textarea>
        </div>

        <div class="form-group">
          <label>Prioridad:</label>
          <select v-model="prioridad" class="form-control">
            <option value="NORMAL">Normal</option>
            <option value="ALTA">Alta</option>
            <option value="URGENTE">Urgente</option>
          </select>
        </div>
      </div>
      
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="$emit('cerrar')">Cancelar</button>
        <button 
          class="btn btn-primary" 
          @click="enviarSolicitud" 
          :disabled="!justificacion"
        >
          Enviar Solicitud
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'

export default {
  props: ['fechasSeleccionadas', 'usuarioActual'],
  emits: ['cerrar', 'solicitud-creada'],
  setup(props, { emit }) {
    const justificacion = ref('')
    const prioridad = ref('NORMAL')

    const formatFecha = (fecha) => {
      return new Date(fecha).toLocaleDateString('es-ES', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    }

    const enviarSolicitud = () => {
      const solicitudData = {
        tipo: 'ASIGNACION_TIMBRES',
        fechas: props.fechasSeleccionadas,
        justificacion: justificacion.value,
        prioridad: prioridad.value,
        usuario_solicitante_id: props.usuarioActual.empl_id,
        cedula_solicitante: props.usuarioActual.cedula,
        nombre_solicitante: `${props.usuarioActual.nombre} ${props.usuarioActual.apellido}`,
        fecha_solicitud: new Date().toISOString()
      }
      
      console.log('📤 Enviando solicitud de timbres:', solicitudData)
      emit('solicitud-creada', solicitudData)
    }

    return {
      justificacion,
      prioridad,
      formatFecha,
      enviarSolicitud
    }
  }
}
</script>

<style scoped>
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
  max-width: 500px;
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
  background: #f5f5f5;
  border-radius: 8px 8px 0 0;
}

.modal-header h3 {
  margin: 0;
  color: #333;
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
  background: #f8f9fa;
  border-radius: 6px;
  border: 1px solid #e9ecef;
}

.info-fechas h4 {
  margin: 0 0 10px 0;
  color: #495057;
  font-size: 1rem;
}

.fechas-lista {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.fecha-chip {
  background: #e3f2fd;
  color: #1976d2;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.8rem;
  border: 1px solid #bbdefb;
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
  border-color: #1976d2;
  box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.2);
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
  background: #1976d2;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #1565c0;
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