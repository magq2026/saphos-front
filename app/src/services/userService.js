import apiBeremia from './apiBeremia.js';

export const userService = {
    // Obtener lista de usuarios
    async getUsers(page = 1, limit = 10) {
        try {
            const response = await apiBeremia.get(`/users/read.php?page=${page}&limit=${limit}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },

    // Crear usuario
    async createUser(userData) {
        try {
            const response = await apiBeremia.post('/users/create.php', userData);
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },

    // Actualizar usuario
    async updateUser(userData) {
        try {
            const response = await apiBeremia.put('/users/update.php', userData);
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },

    // Eliminar usuario
    async deleteUser(userId) {
        try {
            const response = await apiBeremia.delete('/users/delete.php', {
                data: { id: userId }
            });
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },

    // Obtener módulos disponibles
    async getModulos() {
        try {
            const response = await apiBeremia.get('/users/modulos.php');
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },

    // Confirmar cuenta con contraseña
    async confirmAccount(token, password) {
        try {
            const response = await apiBeremia.post('/users/confirm_account.php', {
                token,
                password
            });
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    }
};