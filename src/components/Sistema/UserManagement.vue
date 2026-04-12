<template>
    <div class="user-management">
        <div class="header">
            <h2>Gestión de Usuarios</h2>
            <button @click="showCreateModal = true" class="btn btn-primary">
                <i class="fas fa-plus"></i> Nuevo Usuario
            </button>
        </div>

        <!-- Tabla de usuarios -->
        <div class="table-container">
            <table class="users-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nombres</th>
                        <th>Usuario</th>
                        <th>Email</th>
                        <th>Rol</th>
                        <th>Módulos</th>
                        <th>Estado</th>
                        <th>Fecha Creación</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="user in users" :key="user.id">
                        <td>{{ user.id }}</td>
                        <td>{{ user.nombres }}</td>
                        <td>{{ user.username }}</td>
                        <td>{{ user.email }}</td>
                        <td>
                            <span :class="['role-badge', user.role]">
                                {{ user.role }}
                            </span>
                        </td>
                        <td>
                            <div class="modulos-list">
                                <span v-for="modulo in user.modulos" :key="modulo.id" 
                                      class="modulo-tag">
                                    {{ modulo.nombre }}
                                </span>
                            </div>
                        </td>
                        <td>
                            <span :class="['status-badge', user.status === '1' ? 'active' : 'inactive']">
                                {{ user.status === '1' ? 'Activo' : 'Inactivo' }}
                            </span>
                        </td>
                        <td>{{ formatDate(user.created_at) }}</td>
                        <td class="actions">
                            <button @click="editUser(user)" class="btn btn-sm btn-edit">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button @click="deleteUser(user.id)" class="btn btn-sm btn-delete">
                                <i class="fas fa-trash"></i>
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <!-- Paginación -->
        <div class="pagination" v-if="pagination.pages > 1">
            <button @click="changePage(pagination.page - 1)" :disabled="pagination.page === 1">
                Anterior
            </button>
            <span>Página {{ pagination.page }} de {{ pagination.pages }}</span>
            <button @click="changePage(pagination.page + 1)" :disabled="pagination.page === pagination.pages">
                Siguiente
            </button>
        </div>

        <!-- Modal Crear/Editar Usuario -->
        <div v-if="showCreateModal || showEditModal" class="modal-overlay">
            <div class="modal">
                <div class="modal-header">
                    <h3>{{ showCreateModal ? 'Crear Usuario' : 'Editar Usuario' }}</h3>
                    <button @click="closeModal" class="btn-close">&times;</button>
                </div>
                <div class="modal-body">
                    <form @submit.prevent="submitUser">
                        <div class="form-group">
                            <label>Nombres Completos *</label>
                            <input type="text" v-model="currentUser.nombres" required>
                        </div>
                        <div class="form-group">
                            <label>Nombre de Usuario *</label>
                            <input type="text" v-model="currentUser.username" required>
                        </div>
                        <div class="form-group">
                            <label>Email *</label>
                            <input type="email" v-model="currentUser.email" required>
                        </div>
                        <div class="form-group">
                            <label>Rol</label>
                            <select v-model="currentUser.role">
                                <option value="user">Usuario</option>
                                <option value="admin">Administrador</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Módulos</label>
                            <div class="checkbox-group">
                                <label v-for="modulo in availableModulos" :key="modulo.id">
                                    <input type="checkbox" 
                                           :value="modulo.id" 
                                           v-model="currentUser.modulos">
                                    {{ modulo.nombre }}
                                </label>
                            </div>
                        </div>
                        <div class="form-group" v-if="showEditModal">
                            <label>Estado</label>
                            <select v-model="currentUser.status">
                                <option value="1">Activo</option>
                                <option value="0">Inactivo</option>
                            </select>
                        </div>
                        <div class="modal-actions">
                            <button type="button" @click="closeModal" class="btn btn-secondary">
                                Cancelar
                            </button>
                            <button type="submit" class="btn btn-primary" :disabled="loading">
                                {{ loading ? 'Procesando...' : (showCreateModal ? 'Crear' : 'Actualizar') }}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>

        <!-- Notificaciones -->
        <div v-if="notification.message" :class="['notification', notification.type]">
            {{ notification.message }}
            <button @click="notification.message = ''" class="btn-close">&times;</button>
        </div>
    </div>
</template>

<script>
import { userService } from '../../services/userService.js';

export default {
    name: 'UserManagement',
    data() {
        return {
            users: [],
            availableModulos: [],
            currentUser: {
                id: null,
                nombres: '',
                username: '',
                email: '',
                role: 'user',
                status: '1',
                modulos: []
            },
            showCreateModal: false,
            showEditModal: false,
            loading: false,
            pagination: {
                page: 1,
                limit: 10,
                total: 0,
                pages: 0
            },
            notification: {
                message: '',
                type: 'success'
            }
        };
    },
    async mounted() {
        await this.loadUsers();
        await this.loadModulos();
    },
    methods: {
        async loadUsers() {
            try {
                const response = await userService.getUsers(this.pagination.page, this.pagination.limit);
                this.users = response.users;
                this.pagination = response.pagination;
            } catch (error) {
                this.showNotification('Error al cargar usuarios: ' + (error.error || error.message), 'error');
            }
        },
        async loadModulos() {
            try {
                const response = await userService.getModulos();
                this.availableModulos = response.modulos;
            } catch (error) {
                this.showNotification('Error al cargar módulos: ' + (error.error || error.message), 'error');
            }
        },
        async submitUser() {
            this.loading = true;
            try {
                if (this.showCreateModal) {
                    await userService.createUser(this.currentUser);
                    this.showNotification('Usuario creado exitosamente. Se ha enviado un correo de confirmación.');
                } else {
                    await userService.updateUser(this.currentUser);
                    this.showNotification('Usuario actualizado exitosamente.');
                }
                this.closeModal();
                await this.loadUsers();
            } catch (error) {
                this.showNotification('Error: ' + (error.error || error.message), 'error');
            } finally {
                this.loading = false;
            }
        },
        editUser(user) {
            this.currentUser = {
                id: user.id,
                nombres: user.nombres,
                username: user.username,
                email: user.email,
                role: user.role,
                status: user.status,
                modulos: user.modulos.map(m => m.id)
            };
            this.showEditModal = true;
        },
        async deleteUser(userId) {
            if (confirm('¿Estás seguro de que deseas eliminar este usuario?')) {
                try {
                    await userService.deleteUser(userId);
                    this.showNotification('Usuario eliminado exitosamente.');
                    await this.loadUsers();
                } catch (error) {
                    this.showNotification('Error al eliminar usuario: ' + (error.error || error.message), 'error');
                }
            }
        },
        closeModal() {
            this.showCreateModal = false;
            this.showEditModal = false;
            this.resetCurrentUser();
        },
        resetCurrentUser() {
            this.currentUser = {
                id: null,
                nombres: '',
                username: '',
                email: '',
                role: 'user',
                status: '1',
                modulos: []
            };
        },
        async changePage(page) {
            this.pagination.page = page;
            await this.loadUsers();
        },
        showNotification(message, type = 'success') {
            this.notification = { message, type };
            setTimeout(() => {
                this.notification.message = '';
            }, 5000);
        },
        formatDate(dateString) {
            return new Date(dateString).toLocaleDateString('es-ES');
        }
    }
};
</script>

<style scoped>
.user-management {
    padding: 20px;
}

.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
}

.table-container {
    background: white;
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.users-table {
    width: 100%;
    border-collapse: collapse;
}

.users-table th,
.users-table td {
    padding: 12px;
    text-align: left;
    border-bottom: 1px solid #eee;
}

.users-table th {
    background-color: #f8f9fa;
    font-weight: 600;
}

.role-badge {
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 600;
}

.role-badge.admin {
    background-color: #e3f2fd;
    color: #1976d2;
}

.role-badge.user {
    background-color: #f3e5f5;
    color: #7b1fa2;
}

.status-badge {
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 600;
}

.status-badge.active {
    background-color: #e8f5e8;
    color: #2e7d32;
}

.status-badge.inactive {
    background-color: #ffebee;
    color: #c62828;
}

.modulos-list {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
}

.modulo-tag {
    background-color: #f5f5f5;
    padding: 2px 6px;
    border-radius: 3px;
    font-size: 11px;
    color: #666;
}

.actions {
    display: flex;
    gap: 8px;
}

.btn {
    padding: 8px 16px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
    transition: background-color 0.3s;
}

.btn-primary {
    background-color: #007bff;
    color: white;
}

.btn-secondary {
    background-color: #6c757d;
    color: white;
}

.btn-edit {
    background-color: #ffc107;
    color: white;
}

.btn-delete {
    background-color: #dc3545;
    color: white;
}

.btn-sm {
    padding: 4px 8px;
    font-size: 12px;
}

.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0,0,0,0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
}

.modal {
    background: white;
    border-radius: 8px;
    width: 500px;
    max-width: 90%;
    max-height: 90%;
    overflow-y: auto;
}

.modal-header {
    padding: 20px;
    border-bottom: 1px solid #eee;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.modal-body {
    padding: 20px;
}

.form-group {
    margin-bottom: 15px;
}

.form-group label {
    display: block;
    margin-bottom: 5px;
    font-weight: 600;
}

.form-group input,
.form-group select {
    width: 100%;
    padding: 8px;
    border: 1px solid #ddd;
    border-radius: 4px;
}

.checkbox-group {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 8px;
}

.checkbox-group label {
    display: flex;
    align-items: center;
    font-weight: normal;
    cursor: pointer;
}

.checkbox-group input {
    width: auto;
    margin-right: 8px;
}

.modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 20px;
}

.pagination {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 15px;
    margin-top: 20px;
}

.notification {
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    border-radius: 4px;
    color: white;
    display: flex;
    justify-content: space-between;
    align-items: center;
    min-width: 300px;
    z-index: 1001;
}

.notification.success {
    background-color: #28a745;
}

.notification.error {
    background-color: #dc3545;
}

.btn-close {
    background: none;
    border: none;
    font-size: 18px;
    cursor: pointer;
    color: inherit;
}
</style>