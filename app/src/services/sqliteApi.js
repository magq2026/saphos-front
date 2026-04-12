// src/services/sqliteApi.js
import api from '@/services/apiLogin'

class SQLiteApi {
  constructor() {
    // console.log('📦 SQLiteApi inicializado (usando backend real)')
  }

  // Obtener controles recientes desde el backend
  async obtenerControlesRecientes(limit = 5) {
    try {
      // console.log(`🔍 Solicitando controles recientes con limit=${limit}`)
      const response = await api.get(`/api/control-flash/recientes/${limit}`)
      // console.log('📡 Response:', response)
      // console.log('📡 Response.data:', response.data)
      
      // Asegurarse de que response.data existe y tiene la estructura correcta
      if (response.data && response.data.success && response.data.controles) {
        // console.log(`✅ ${response.data.controles.length} controles cargados`)
        return response.data.controles
      }
      
      // console.warn('⚠️ Respuesta inesperada:', response.data)
      return []
    } catch (error) {
      // console.error('❌ Error al obtener controles recientes:', error)
      return []
    }
  }

  // Obtener estadísticas de un control
  async obtenerEstadisticasControl(idControl) {
    try {
      const response = await api.get(`/api/control-flash/estadisticas/${idControl}`)
      if (response.data && response.data.success) {
        return response.data.estadisticas
      }
      return { total: 0, presentes: 0, ausentes: 0 }
    } catch (error) {
      // console.error('Error al obtener estadísticas:', error)
      return { total: 0, presentes: 0, ausentes: 0 }
    }
  }

  async obtenerDetallesPorControl(idControl) {
    try {
      const response = await api.get(`/api/control-flash/detalles/${idControl}`)
      // console.log(`📡 Detalles para control ${idControl}:`, response.data)
      if (response.data && response.data.success) {
        return response.data.detalles
      }
      return []
    } catch (error) {
      // console.error('Error al obtener detalles del control:', error)
      return []
    }
  }

  // Verificar si empleado ya está registrado
  async verificarEmpleadoRegistrado(idControl, cedula) {
    try {
      const response = await api.get(`/api/control-flash/verificar-empleado/${idControl}/${cedula}`)
      if (response.data && response.data.success) {
        return response.data.ya_registrado ? response.data.empleado : null
      }
      return null
    } catch (error) {
      // console.error('Error al verificar empleado registrado:', error)
      return null
    }
  }

  // Buscar empleado en control
  async buscarEmpleadoEnControl(idControl, cedula) {
    try {
      const response = await api.get(`/api/control-flash/verificar-empleado/${idControl}/${cedula}`)
      if (response.data && response.data.success) {
        return response.data.empleado
      }
      return null
    } catch (error) {
      // console.error('Error al buscar empleado en control:', error)
      return null
    }
  }

  // Actualizar registro de control (registrar asistencia)
 // src/services/sqliteApi.js - Actualizar el método actualizarRegistroControl

async actualizarRegistroControl(data) {
  try {
    // console.log('📤 Enviando registro de asistencia:')
    // console.log('  - id_control:', data.id_control)
    // console.log('  - cedula:', data.cedula_empleado)
    // console.log('  - controlador_id:', data.controlador_id)
    // console.log('  - controlador_nombre:', data.controlador_nombre)
    // console.log('  - comentarios:', data.comentarios)
    // console.log('  - hora_control:', data.hora_control)
    
    const payload = {
      cedula: data.cedula_empleado,
      controlador_id: data.controlador_id,
      controlador_nombre: data.controlador_nombre,
      comentarios: data.comentarios
    }
    
    // console.log('📦 Payload a enviar:', payload)
    
    const response = await api.post(`/api/control-flash/registrar-asistencia/${data.id_control}`, payload)
    // console.log('✅ Respuesta:', response.data)
    return response.data.success
  } catch (error) {
    // console.error('❌ Error al actualizar registro de control:')
    // console.error('  - Status:', error.response?.status)
    // console.error('  - Data:', error.response?.data)
    // console.error('  - Config:', error.config)
    throw error
  }
}

  // Actualizar estado del control (cerrar/anular)
  async actualizarEstadoControl(idControl, estado) {
    try {
      const response = await api.put(`/api/control-flash/estado/${idControl}`, {
        nuevo_estado: estado,
        usuario: 'Sistema',
        comentarios: `Control ${estado.toLowerCase()}`
      })
      return response.data.success
    } catch (error) {
      // console.error('Error al actualizar estado del control:', error)
      throw error
    }
  }

  // Registrar log de auditoría
  async registrarLog(data) {
    // console.log('Log registrado:', data)
    return true
  }

  // Obtener logs por control
  async obtenerLogsPorControl(idControl) {
    try {
      const response = await api.get(`/api/control-flash/logs/${idControl}`)
      if (response.data && response.data.success) {
        return response.data.logs
      }
      return []
    } catch (error) {
      // console.error('Error al obtener logs:', error)
      return []
    }
  }

  // NUEVOS METODOS PARA BUSQUEDA Y DESCARGA
  // Buscar controles con filtros
  async buscarControles(filtros = {}) {
    try {
      const params = new URLSearchParams()
      if (filtros.fechaInicio) params.append('fecha_inicio', filtros.fechaInicio)
      if (filtros.fechaFin) params.append('fecha_fin', filtros.fechaFin)
      if (filtros.controlId) params.append('control_id', filtros.controlId)
      if (filtros.estado) params.append('estado', filtros.estado)
      
      const url = `/api/control-flash/buscar${params.toString() ? '?' + params.toString() : ''}`
      const response = await api.get(url)
      
      if (response.data && response.data.success) {
        return response.data
      }
      return { controles: [], total: 0 }
    } catch (error) {
      // console.error('Error buscando controles:', error)
      return { controles: [], total: 0 }
    }
  }

  // Obtener historial de un empleado
  async obtenerHistorialEmpleado(cedula, fechaInicio = null, fechaFin = null) {
    try {
      const params = new URLSearchParams()
      if (fechaInicio) params.append('fecha_inicio', fechaInicio)
      if (fechaFin) params.append('fecha_fin', fechaFin)
      
      const url = `/api/control-flash/historial-empleado/${cedula}${params.toString() ? '?' + params.toString() : ''}`
      const response = await api.get(url)
      
      if (response.data && response.data.success) {
        return response.data
      }
      return { empleado: null, registros: [], total_registros: 0 }
    } catch (error) {
      // console.error('Error obteniendo historial del empleado:', error)
      return { empleado: null, registros: [], total_registros: 0 }
    }
  }

  // Exportar control a Excel
  async exportarControlExcel(idControl) {
    try {
      const response = await api.get(`/api/control-flash/exportar-excel/${idControl}`, {
        responseType: 'blob'
      })
      
      // Crear link de descarga
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `control_${idControl}_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.xlsx`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      
      return true
    } catch (error) {
      // console.error('Error exportando control a Excel:', error)
      throw error
    }
  }

  // Exportar control a PDF
  async exportarControlPDF(idControl) {
    try {
      const response = await api.get(`/api/control-flash/exportar-pdf/${idControl}`, {
        responseType: 'blob'
      })
      
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `control_${idControl}_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      
      return true
    } catch (error) {
      // console.error('Error exportando control a PDF:', error)
      throw error
    }
  }

  // Obtener encabezado de un control
  async obtenerEncabezadoControl(idControl) {
    try {
      const response = await api.get(`/api/control-flash/recientes/10`)
      if (response.data && response.data.success) {
        const control = response.data.controles.find(c => c.id === idControl)
        return control
      }
      return null
    } catch (error) {
      // console.error('Error obteniendo encabezado del control:', error)
      return null
    }
  }




}

// Crear una instancia única del servicio
const sqliteApi = new SQLiteApi()
export default sqliteApi



