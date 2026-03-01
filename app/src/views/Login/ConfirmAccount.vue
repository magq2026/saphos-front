<template>
    <div class="confirm-account">
        <div class="container">
            <div class="card">
                <div class="logo">
                    <h2>Beremia</h2>
                </div>
                <h3>Activar Cuenta</h3>
                <p>Establece tu contraseña para activar tu cuenta</p>
                
                <form @submit.prevent="confirmAccount" class="form">
                    <div class="form-group">
                        <label>Nueva Contraseña *</label>
                        <input 
                            type="password" 
                            v-model="password" 
                            required 
                            minlength="8"
                            :class="{ 'error': errors.password }"
                            @input="validatePassword">
                        <div v-if="errors.password" class="error-message">
                            {{ errors.password }}
                        </div>
                        <small>Mínimo 8 caracteres, con mayúsculas, minúsculas y números</small>
                    </div>
                    
                    <div class="form-group">
                        <label>Confirmar Contraseña *</label>
                        <input 
                            type="password" 
                            v-model="confirmPassword" 
                            required
                            :class="{ 'error': errors.confirmPassword }"
                            @input="validateConfirmPassword">
                        <div v-if="errors.confirmPassword" class="error-message">
                            {{ errors.confirmPassword }}
                        </div>
                    </div>
                    
                    <button 
                        type="submit" 
                        class="btn btn-primary" 
                        :disabled="loading || !isFormValid">
                        {{ loading ? 'Activando Cuenta...' : 'Activar Cuenta' }}
                    </button>
                </form>

                <div v-if="message" :class="['message', messageType]">
                    {{ message }}
                    <span v-if="messageType === 'success'" class="redirect-message">
                        Serás redirigido al login en {{ countdown }} segundos...
                    </span>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { userService } from '../../services/userService.js';

export default {
    name: 'ConfirmAccount',
    data() {
        return {
            password: '',
            confirmPassword: '',
            loading: false,
            message: '',
            messageType: 'success',
            countdown: 5,
            errors: {
                password: '',
                confirmPassword: ''
            }
        };
    },
    computed: {
        token() {
            return this.$route.params.token;
        },
        isFormValid() {
            return this.password && 
                   this.confirmPassword && 
                   !this.errors.password && 
                   !this.errors.confirmPassword &&
                   this.password === this.confirmPassword;
        }
    },
    methods: {
        validatePassword() {
            this.errors.password = '';
            
            if (this.password.length < 8) {
                this.errors.password = 'La contraseña debe tener al menos 8 caracteres';
                return;
            }
            
            if (!/[A-Z]/.test(this.password)) {
                this.errors.password = 'Debe contener al menos una letra mayúscula';
                return;
            }
            
            if (!/[a-z]/.test(this.password)) {
                this.errors.password = 'Debe contener al menos una letra minúscula';
                return;
            }
            
            if (!/[0-9]/.test(this.password)) {
                this.errors.password = 'Debe contener al menos un número';
                return;
            }
        },
        
        validateConfirmPassword() {
            this.errors.confirmPassword = '';
            
            if (this.confirmPassword && this.password !== this.confirmPassword) {
                this.errors.confirmPassword = 'Las contraseñas no coinciden';
            }
        },
        
        async confirmAccount() {
            this.validatePassword();
            this.validateConfirmPassword();
            
            if (!this.isFormValid) {
                this.showMessage('Por favor, corrige los errores del formulario', 'error');
                return;
            }

            this.loading = true;
            try {
                await userService.confirmAccount(this.token, this.password);
                this.showMessage('¡Cuenta activada exitosamente! Ya puedes iniciar sesión.', 'success');
                
                // Redirigir al login después de 5 segundos
                this.startCountdown();
            } catch (error) {
                this.showMessage('Error: ' + (error.error || error.message), 'error');
            } finally {
                this.loading = false;
            }
        },
        
        startCountdown() {
            const timer = setInterval(() => {
                this.countdown--;
                if (this.countdown === 0) {
                    clearInterval(timer);
                    this.$router.push('/login');
                }
            }, 1000);
        },
        
        showMessage(message, type) {
            this.message = message;
            this.messageType = type;
            this.countdown = 5;
        }
    },
    mounted() {
        if (!this.token) {
            this.showMessage('Token de activación no válido', 'error');
        }
    }
};
</script>

<style scoped>
.confirm-account {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.container {
    width: 100%;
    max-width: 450px;
    padding: 20px;
}

.card {
    background: white;
    padding: 40px 30px;
    border-radius: 12px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.2);
    text-align: center;
}

.logo h2 {
    color: #667eea;
    margin-bottom: 20px;
    font-size: 28px;
}

.card h3 {
    color: #333;
    margin-bottom: 10px;
    font-size: 24px;
}

.card p {
    color: #666;
    margin-bottom: 30px;
}

.form {
    margin-top: 20px;
    text-align: left;
}

.form-group {
    margin-bottom: 20px;
}

.form-group label {
    display: block;
    margin-bottom: 8px;
    font-weight: 600;
    color: #333;
}

.form-group input {
    width: 100%;
    padding: 12px;
    border: 2px solid #e1e5e9;
    border-radius: 6px;
    box-sizing: border-box;
    font-size: 16px;
    transition: border-color 0.3s;
}

.form-group input:focus {
    outline: none;
    border-color: #667eea;
}

.form-group input.error {
    border-color: #e74c3c;
}

.form-group small {
    color: #888;
    font-size: 12px;
    margin-top: 5px;
    display: block;
}

.error-message {
    color: #e74c3c;
    font-size: 12px;
    margin-top: 5px;
}

.btn {
    width: 100%;
    padding: 14px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-size: 16px;
    font-weight: 600;
    transition: transform 0.2s;
}

.btn:hover:not(:disabled) {
    transform: translateY(-2px);
}

.btn:disabled {
    background: #bdc3c7;
    cursor: not-allowed;
    transform: none;
}

.message {
    margin-top: 20px;
    padding: 15px;
    border-radius: 6px;
    font-weight: 500;
}

.message.success {
    background-color: #d4edda;
    color: #155724;
    border: 1px solid #c3e6cb;
}

.message.error {
    background-color: #f8d7da;
    color: #721c24;
    border: 1px solid #f5c6cb;
}

.redirect-message {
    display: block;
    margin-top: 10px;
    font-size: 14px;
    font-weight: normal;
}
</style>