// src/composables/useAuth.js - Versión simplificada
import { reactive, readonly } from 'vue';

const state = reactive({
  user: JSON.parse(localStorage.getItem('auth_user') || 'null'),
  token: localStorage.getItem('auth_token') || null,
  isAuthenticated: !!localStorage.getItem('auth_token')
});

const mutations = {
  setUser(user) {
    state.user = user;
    state.isAuthenticated = true;
    localStorage.setItem('auth_user', JSON.stringify(user));
  },
  setToken(token) {
    state.token = token;
    localStorage.setItem('auth_token', token);
  },
  logout() {
    state.user = null;
    state.token = null;
    state.isAuthenticated = false;
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
  }
};

export function useAuth() {
  return {
    state: readonly(state),
    ...mutations
  };
}

export default {
  install(app) {
    const auth = {
      state: readonly(state),
      ...mutations
    };
    app.provide('auth', auth);
    app.config.globalProperties.$auth = auth;
  }
};
