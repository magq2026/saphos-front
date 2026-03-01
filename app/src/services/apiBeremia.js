// src/services/apiBeremia.js
// import axios from 'axios'
// export default axios.create({
//   baseURL: 'https://beremia.com/api_tthh',
//   headers: {'Content-Type': 'application/json'}
// })

// ################################################

import axios from 'axios';

const API_URL = 'https://beremia.com/api_tthh/app';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Interceptor para agregar token a las peticiones
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token expirado o inválido
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user_data');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default {
  // Auth endpoints
  login(credentials) {
    return api.post('/auth/login.php', credentials);
  },
  
  logout() {
    return api.post('/auth/logout.php');
  },
  
  resetPassword(data) {
    return api.post('/auth/reset_password.php', data);
  },
  
  updateEmail(data) {
    return api.post('/auth/update_email.php', data);
  },
  
  updatePassword(data) {
    return api.post('/auth/update_password.php', data);
  },
  
  // User endpoints
  getProfile() {
    return api.get('/users/profile.php');
  }
};