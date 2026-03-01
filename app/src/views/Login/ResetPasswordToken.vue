<template>
  <div class="pt-24 px-4 bg-gray-100 min-h-screen">
    <div class="mx-auto max-w-md px-6 py-12 border-0">
      <h1 class="text-indigo-700 text-center text-xl font-bold mb-8">Restablecer Contraseña</h1>
      <Form @submit="handleReset" :validation-schema="schema" class="space-y-4 p-8 border rounded-lg border-gray-300 shadow-xl bg-white">

        <!-- Campo Nueva Contraseña -->
        <div>
          <label for="password" class="text-indigo-700 font-semibold">Nueva Contraseña:</label>
          <Field
            name="password"
            type="password"
            id="password"
            class="block w-full px-3 py-2 mt-1 border rounded focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Ingresa tu nueva contraseña..."
          />
          <ErrorMessage name="password" class="text-red-600 text-sm" />
          <small class="text-gray-500 text-xs">Mínimo 8 caracteres</small>
        </div>

        <!-- Confirmar Contraseña -->
        <div>
          <label for="confirmPassword" class="text-indigo-700 font-semibold">Confirmar Contraseña:</label>
          <Field
            name="confirmPassword"
            type="password"
            id="confirmPassword"
            class="block w-full px-3 py-2 mt-1 border rounded focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Confirma tu nueva contraseña..."
          />
          <ErrorMessage name="confirmPassword" class="text-red-600 text-sm" />
        </div>

        <!-- Botón de Envío -->
        <button 
          type="submit" 
          :disabled="loading" 
          class="bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 w-full disabled:bg-blue-300"
        >
          {{ loading ? 'Actualizando...' : 'Actualizar Contraseña' }}
        </button>

        <!-- Mensajes de Error o Éxito -->
        <div v-if="errorMessage" class="p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {{ errorMessage }}
        </div>
        <div v-if="successMessage" class="p-3 bg-green-100 border border-green-400 text-green-700 rounded">
          {{ successMessage }}
        </div>

      </Form>
      
      <div class="mt-6 text-center">
        <button 
          @click="$router.push('/login')" 
          class="text-blue-600 hover:text-blue-800"
        >
          ← Volver al Login
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { Form, Field, ErrorMessage } from 'vee-validate';
import * as yup from 'yup';
import apiBeremia from '@/services/apiBeremia';

export default {
  name: 'ResetPasswordToken',
  components: {
    Form,
    Field,
    ErrorMessage,
  },
  data() {
    return {
      loading: false,
      errorMessage: '',
      successMessage: '',
      schema: yup.object({
        password: yup.string()
          .min(8, 'Debe tener al menos 8 caracteres')
          .required('La contraseña es obligatoria'),
        confirmPassword: yup.string()
          .oneOf([yup.ref('password')], 'Las contraseñas no coinciden')
          .required('Confirme la contraseña'),
      }),
    };
  },
  methods: {
    async handleReset(values) {
      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const token = this.$route.params.token;

      if (!token) {
        this.errorMessage = 'Token inválido o expirado.';
        this.loading = false;
        return;
      }

      try {
        const response = await apiBeremia.post('/users/reset-password.php', {
          token: token,
          password: values.password
        }, {
          withCredentials: true // Importante para CORS con credenciales
        });

        this.successMessage = response.data.message;
        
        setTimeout(() => {
          this.$router.push('/login');
        }, 3000);
        
      } catch (err) {
        this.errorMessage = err.response?.data?.message || err.response?.data?.error || 'Error al actualizar la contraseña';
        console.error('Error resetting password:', err);
      } finally {
        this.loading = false;
      }
    }
  },
  mounted() {
    if (!this.$route.params.token) {
      this.errorMessage = 'Token no proporcionado';
    }
  }
};
</script>