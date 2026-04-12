// src/composables/useAuth.js
import { reactive, readonly, computed } from 'vue';

// Estado reactivo
const state = reactive({
  user: JSON.parse(localStorage.getItem('user_data')) || null,
  token: localStorage.getItem('auth_token') || null,
  isAuthenticated: !!localStorage.getItem('auth_token')
});

// Getters
const getters = {
  isAuthenticated: computed(() => state.isAuthenticated),
  user: computed(() => state.user),
  isAdmin: computed(() => state.user?.role === 'admin'),
  hasPermission: computed(() => (module, action) => {
    const permission = state.user?.permissions?.find(p => p.name === module);
    if (!permission) return false;
    
    switch(action) {
      case 'view': return permission.can_view;
      case 'create': return permission.can_create;
      case 'edit': return permission.can_edit;
      case 'delete': return permission.can_delete;
      default: return false;
    }
  })
};

// Mutations (acciones que modifican el estado)
const mutations = {
  setUser(user) {
    state.user = user;
    state.isAuthenticated = true;
    localStorage.setItem('user_data', JSON.stringify(user));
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
    localStorage.removeItem('user_data');
  }
};

// Actions (acciones asíncronas)
const actions = {
  async login(credentials) {
    try {
      const api = (await import('@/services/apiBeremia')).default;
      const response = await api.login(credentials);
      
      if (response.data.success) {
        mutations.setToken(response.data.token);
        mutations.setUser(response.data.user);
        return { success: true };
      }
      return { success: false, message: response.data.message };
    } catch (error) {
      return { success: false, message: 'Error de conexión' };
    }
  },
  
  async logout() {
    try {
      const api = (await import('@/services/apiBeremia')).default;
      await api.logout();
    } finally {
      mutations.logout();
    }
  }
};

// Hook para usar en componentes
export function useAuth() {
  return {
    state: readonly(state),
    getters,
    ...actions,
    mutations
  };
}

// Exportar para uso global
export default {
  install(app) {
    app.provide('auth', {
      state: readonly(state),
      getters,
      ...actions,
      mutations
    });
    
    // También lo hacemos disponible globalmente
    app.config.globalProperties.$auth = {
      state: readonly(state),
      getters,
      ...actions,
      mutations
    };
  }
};