// src/services/api.js
import axios from 'axios'

// ============================================================
// INSTANCIA BASE (para endpoints generales /api)
// ============================================================
const api = axios.create({
  baseURL: 'http://192.168.91.21:8080/api',
  headers: { 'Content-Type': 'application/json' }
})

// ============================================================
// INSTANCIA V2 (para asistencias y reportes /api/v2)
// ============================================================
const apiV2 = axios.create({
  baseURL: 'http://192.168.91.21:8080/api/v2',
  headers: { 'Content-Type': 'application/json' }
})

// ============================================================
// INSTANCIA FALTAS (para el nuevo módulo /api/faltas)
// ============================================================
const apiFaltas = axios.create({
  baseURL: 'http://192.168.91.21:8080/api/faltas',
  headers: { 'Content-Type': 'application/json' }
})

// ============================================================
// INTERCEPTORES COMUNES
// ============================================================
const authInterceptor = (config) => {
  // Probar ambos nombres de token
  let token = localStorage.getItem('auth_token') || localStorage.getItem('user_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
}

const errorInterceptor = (error) => {
  if (error.response?.status === 401) {
    console.warn('⚠️ Sesión expirada o no autenticada')
    // Opcional: redirect a login
    // window.location.href = '/login'
  }
  return Promise.reject(error)
}

// Aplicar interceptores a todas las instancias
[api, apiV2, apiFaltas].forEach(instance => {
  instance.interceptors.request.use(authInterceptor, (error) => Promise.reject(error))
  instance.interceptors.response.use((response) => response, errorInterceptor)
})

// ============================================================
// EXPORTAR INSTANCIAS
// ============================================================
export default api
export { apiV2, apiFaltas }

// ============================================================
// APIS ESPECÍFICAS POR MÓDULO
// ============================================================

// API para Departamentos y Empleados (usando apiV2)
export const departamentosAPI = {
  getDepartamentos: (params) => apiV2.get('/departamentos/', { params }),
  getDepartamentosHijos: (depaId) => apiV2.get(`/departamentos/jerarquia/${depaId}`),
  getDepartamentosPorRol: (usuarioRol, usuarioDepaId) => {
    if (usuarioRol === 'SHOD') {
      return apiV2.get(`/departamentos/jerarquia/${usuarioDepaId}`)
    } else {
      return apiV2.get('/departamentos/', { 
        params: { usuario_rol: usuarioRol, usuario_depa_id: usuarioDepaId }
      })
    }
  }
}

export const empleadosAPI = {
  getEmpleadosPorJerarquia: (depaIdPadre) =>
    apiV2.get(`/empleados/empleados-por-jerarquia/?depa_id_padre=${depaIdPadre}`),
  getEmpleadosPorDepartamento: (depaId) =>
    apiV2.get(`/empleados/empleados-por-departamento/?depa_id=${depaId}`),
  getEmpleados: (params) => apiV2.get('/empleados/', { params })
}

// API para el módulo de Faltas
export const faltasAPI = {
  // Reportes PDF
  generarReporteFaltasPDF: (params) => apiFaltas.get('/reporte-faltas-pdf/', { 
    params, 
    responseType: 'blob' 
  }),
  
  // Resúmenes
  resumenFaltasTrabajador: (params) => apiFaltas.get('/resumen-faltas-trabajador/', { params }),
  resumenFaltasDepartamento: (params) => apiFaltas.get('/resumen-faltas-departamento/', { params }),
  
  // Justificaciones
  justificarFalta: (data) => apiFaltas.post('/justificar', data),
  consultarJustificacion: (empleadoId, fecha) => apiFaltas.get(`/consultar/${empleadoId}/${fecha}`),
  historialJustificaciones: (empleadoId, params) => apiFaltas.get(`/historial/${empleadoId}`, { params }),
  
  // Listados
  listarJustificaciones: (params) => apiFaltas.get('/listar', { params }),
  misJustificaciones: (params) => apiFaltas.get('/mis-justificaciones', { params }),
  todasJustificaciones: (params) => apiFaltas.get('/todas-justificaciones', { params }),
  
  // Estadísticas
  estadisticas: () => apiFaltas.get('/estadisticas'),
  
  // Exportar Excel
  exportarJustificacionesExcel: (empleadoId, params) => 
    apiFaltas.get(`/exportar-excel/${empleadoId}`, { params, responseType: 'blob' })
}

// API para Asistencias (si necesitas endpoints específicos)
export const asistenciasAPI = {
  reporteAsistencias: (params) => apiV2.get('/reporte-asistencias/', { params }),
  generarReportePDF: (params) => apiV2.get('/generar-reporte-pdf/', { params, responseType: 'blob' })
}