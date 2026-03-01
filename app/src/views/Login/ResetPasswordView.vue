<template>
  <div class="pt-24 px-4 bg-gray-100 min-h-screen">
    <div class="mx-auto max-w-md px-6 py-12 border-0">
      <div class="border-b border-dotted text-center font-semibold mb-4">
        <span>Hospital General</span><br>
        <span>Dr. Gustavo Dominguez Zambrano</span>
      </div>
      <h1 class="text-indigo-700 text-center text-xl font-bold mb-8">Recuperar Contraseña</h1>

      <Form @submit="handleRequest" :validation-schema="schema" class="space-y-4 p-8 border rounded-lg shadow-xl bg-white">
        <div>
          <label for="email" class="text-indigo-700 font-semibold">Correo Electrónico:</label>
          <Field
            name="email"
            type="email"
            id="email"
            class="block w-full px-3 py-2 mt-1 border rounded focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Ingrese su correo electrónico"
            autocomplete="email"
          />
          <ErrorMessage name="email" class="text-red-600 text-sm" />
        </div>

        <button 
          type="submit" 
          :disabled="loading" 
          class="bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 w-full disabled:bg-blue-300"
        >
          {{ loading ? 'Enviando...' : 'Enviar Enlace' }}
        </button>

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
  name: 'ResetPasswordView',
  components: { Form, Field, ErrorMessage },
  data() {
    return {
      loading: false,
      errorMessage: '',
      successMessage: '',
      schema: yup.object({
        email: yup
          .string()
          .email('Correo electrónico no válido')
          .required('El correo es obligatorio'),
      }),
    };
  },
  methods: {
    async handleRequest({ email }) {
      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';
      
      try {
        const { data } = await apiBeremia.post('/users/request-reset.php', { email });
        this.successMessage = data.message;
      } catch (err) {
        this.errorMessage = err.response?.data?.message || 'Error al enviar el correo';
        console.error('Error requesting reset:', err);
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>