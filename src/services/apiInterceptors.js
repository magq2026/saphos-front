// services/apiInterceptors.js - INTERCEPTOR MEJORADO
import api from './apiTelegram';

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('user_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Sesión inválida o cerrada remotamente
      localStorage.removeItem('user_token');
      localStorage.removeItem('user');
      localStorage.removeItem('empl_id');
      
      await Swal.fire({
        title: 'Sesión Cerrada',
        text: 'Tu sesión ha sido cerrada en todos los dispositivos.',
        icon: 'info',
        confirmButtonText: 'Ir al Login'
      });
      
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);