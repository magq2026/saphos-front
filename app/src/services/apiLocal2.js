// src/services/apiLocal2.js 
import axios from 'axios'

const apiLocal = axios.create({
  baseURL: 'http://192.168.91.21:8080/api/v2',
  headers: { 'Content-Type': 'application/json' }
})

// ✅ INTERCEPTOR PARA AUTENTICACIÓN (FALTANTE)
apiLocal.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('user_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// ✅ INTERCEPTOR PARA RESPUESTAS
apiLocal.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn('⚠️ Sesión expirada o no autenticada')
      // Opcional: redirigir a login
      // window.location.href = '/'
    }
    return Promise.reject(error)
  }
)

export const departamentosAPI = {
  getDepartamentos: (params) => apiLocal.get('/departamentos/', { params }),
  getDepartamentosHijos: (depaId) => 
    apiLocal.get(`/departamentos/jerarquia/${depaId}`),
  getDepartamentosPorRol: (usuarioRol, usuarioDepaId) => {
    if (usuarioRol === 'SHOD') {
      return apiLocal.get(`/departamentos/jerarquia/${usuarioDepaId}`)
    } else {
      return apiLocal.get('/departamentos/', { 
        params: { usuario_rol: usuarioRol, usuario_depa_id: usuarioDepaId }
      })
    }
  }
}

export const empleadosAPI = {
  getEmpleadosPorJerarquia: (depaIdPadre) =>
    apiLocal.get(`/empleados/empleados-por-jerarquia/?depa_id_padre=${depaIdPadre}`),
  getEmpleadosPorDepartamento: (depaId) =>
    apiLocal.get(`/empleados/empleados-por-departamento/?depa_id=${depaId}`),
  getEmpleados: (params) => apiLocal.get('/empleados/', { params })
}

export default apiLocal