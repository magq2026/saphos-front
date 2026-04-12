// src/store/index.js
import { createStore } from 'vuex';

export default createStore({
  state: {
    user: null,
    token: localStorage.getItem('auth_token') || null,
    isAuthenticated: !!localStorage.getItem('auth_token')
  },
  
  mutations: {
    setUser(state, user) {
      state.user = user;
      state.isAuthenticated = true;
    },
    
    setToken(state, token) {
      state.token = token;
      localStorage.setItem('auth_token', token);
    },
    
    logout(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user_data');
    }
  },
  
  actions: {
    async login({ commit }, credentials) {
      try {
        const response = await api.login(credentials);
        if (response.data.success) {
          commit('setToken', response.data.token);
          commit('setUser', response.data.user);
          localStorage.setItem('user_data', JSON.stringify(response.data.user));
          return { success: true };
        }
        return { success: false, message: response.data.message };
      } catch (error) {
        return { success: false, message: 'Error de conexión' };
      }
    },
    
    async logout({ commit }) {
      try {
        await api.logout();
      } finally {
        commit('logout');
      }
    }
  },
  
  getters: {
    isAdmin: state => state.user?.role === 'admin',
    userPermissions: state => state.user?.permissions || [],
    hasPermission: (state) => (module, action) => {
      const permission = state.user?.permissions?.find(p => p.name === module);
      if (!permission) return false;
      
      switch(action) {
        case 'view': return permission.can_view;
        case 'create': return permission.can_create;
        case 'edit': return permission.can_edit;
        case 'delete': return permission.can_delete;
        default: return false;
      }
    }
  }
});