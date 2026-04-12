<template>
  <div class="pt-12 w-full">
    <div class="mx-auto max-w-md px-6 py-12 border-0">
      <div class="mx-auto text-center font-semibold mb-4 dark:bg-gray-50">
        <span>Hospital General</span><br>
        <span>Dr. Gustavo Dominguez Zambrano</span>
      </div>

      <div class="mb-4">
        <h1 class="text-indigo-700 text-center text-xl font-bold">Inicio de Sesión</h1>
      </div>

      <Form
        @submit="handleLogin"
        :validation-schema="loginSchema"
        class="space-y-4 p-8 border rounded-lg border-gray-300 shadow-xl bg-white dark:bg-gray-50"
      >
        <div>
          <label for="username" class="text-indigo-700 font-semibold">Usuario:</label>
          <Field
            name="username"
            type="text"
            id="username"
            class="pt-3 pb-2 block w-full border-b-2 border-gray-200 focus:outline-none focus:border-black"
            placeholder="Ingrese su usuario..."
            autocomplete="off"
            autofocus
          />
          <ErrorMessage name="username" class="text-red-600 text-sm" />
        </div>

        <div class="relative">
          <label for="password" class="text-indigo-700 font-semibold">Contraseña:</label>
          <Field
            :type="passwordVisible ? 'text' : 'password'"
            name="password"
            id="password"
            class="pt-3 pb-2 block w-full border-b-2 border-gray-200 focus:outline-none focus:border-black"
            placeholder="******"
          />
          <button
            type="button"
            @click="togglePasswordVisibility"
            class="absolute bottom-3 right-0 px-2"
          >
            <Eye v-if="passwordVisible" class="w-5 h-5 text-gray-600" />
            <EyeOff v-else class="w-5 h-5 text-gray-600" />
          </button>
          <ErrorMessage name="password" class="text-red-600 text-sm" />
        </div>

        <div class="py-4 md:flex justify-between text-center">
          <span class="w-1/2 text-indigo-700 font-semibold">
            Cuánto es : {{ captcha.num1 }} + {{ captcha.num2 }} = ?
          </span>
          <input
            type="number"
            v-model.number="captchaInput"
            class="w-1/2 border border-indigo-300 rounded-md px-4 text-sm text-indigo-700 font-bold"
            required
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 w-full"
        >
          {{ loading ? 'Iniciando sesión...' : 'Iniciar Sesión' }}
        </button>

        <p v-if="errorMessage" class="py-2 text-center text-red-600 font-semibold">
          {{ errorMessage }}
        </p>
      </Form>

      <p
        @click="goToReset"
        class="pt-4 text-center text-red-700 font-bold cursor-pointer hover:text-indigo-700 underline"
      >
        ¿Olvidaste tu contraseña?
      </p>

      <div @click="goToHome" class="mt-8 w-8 h-8 mx-auto cursor-pointer">
        <button
          type="button"
          class="text-blue-700 border border-blue-700 hover:bg-blue-700 hover:text-white font-medium rounded-full text-sm p-1.5"
        >
          <svg
            class="w-6 h-6"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              fill-rule="evenodd"
              d="M11.293 3.293a1 1 0 0 1 1.414 0l6 6 2 2a1 1 0 0 1-1.414 1.414L19 12.414V19a2 2 0 0 1-2 2h-3a1 1 0 0 1-1-1v-3h-2v3a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2v-6.586l-.293.293a1 1 0 0 1-1.414-1.414l2-2 6-6Z"
              clip-rule="evenodd"
            />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { Form, Field, ErrorMessage } from 'vee-validate';
import * as yup from 'yup';
import Swal from 'sweetalert2';
import { Eye, EyeOff } from 'lucide-vue-next';
import apiBeremia from '@/services/apiBeremia';

export default {
  components: {
    Form,
    Field,
    ErrorMessage,
    Eye,
    EyeOff,
  },
  data() {
    return {
      captcha: { num1: 0, num2: 0 },
      captchaInput: '',
      errorMessage: '',
      loading: false,
      passwordVisible: false,
      loginSchema: yup.object({
        username: yup.string().required('El campo de usuario es obligatorio.'),
        password: yup.string().required('El campo de contraseña es obligatorio.'),
      }),
    };
  },
  created() {
    this.generateCaptcha();
  },
  methods: {
    generateCaptcha() {
      this.captcha.num1 = Math.floor(Math.random() * 10) + 1;
      this.captcha.num2 = Math.floor(Math.random() * 10) + 1;
    },

    async handleLogin(values) {
      this.loading = true;
      this.errorMessage = '';

      const sumaCorrecta = this.captcha.num1 + this.captcha.num2;
      if (this.captchaInput !== sumaCorrecta) {
        Swal.fire({
          title: 'Error',
          text: 'El resultado de la suma no es correcto.',
          icon: 'error'
        });
        this.loading = false;
        return;
      }

      try {
        const response = await apiBeremia.post('/users/login.php', {
          username: values.username,
          password: values.password,
        });

        const data = response.data;

        if (data.status === 'success') {
          const tokenExpiration = new Date().getTime() + 3600000; // 1 hora
          localStorage.setItem('user_token', data.token);
          localStorage.setItem('token_expiration', tokenExpiration);
          localStorage.setItem('user', JSON.stringify(data.user));

          // Verificar si tiene múltiples módulos
          if (response.data.user.modulos && response.data.user.modulos.length > 1) {
            this.$router.push('/seleccionar-modulo')
          } else if (response.data.user.modulos && response.data.user.modulos.length === 1) {
            // Si solo tiene un módulo, seleccionarlo automáticamente
            const modulo = response.data.user.modulos[0]
            localStorage.setItem("modulo_seleccionado", JSON.stringify(modulo))
            
            const rutas = {
              'TTHH ENFERMERIA': { name: 'Sistema' },
              'TALENTO HUMANO': { name: 'Talento' },
              'SISTEMA': { name: 'Sistema' }
              // ... otros módulos
            }
            const ruta = rutas[modulo.nombre.toUpperCase()] || { name: 'SeleccionarModulo' }
            this.$router.push(ruta)
          } else {
            // Si no tiene módulos, ir a selección
            this.$router.push('/seleccionar-modulo')
          }

          Swal.fire({
            title: '¡Bienvenido!',
            text: 'Seleccione el módulo en el que desea ingresar.',
            icon: 'success',
            timer: 3000,
            showConfirmButton: false,
          });

          this.$router.push('/seleccionar-modulo');

        } else {
          this.errorMessage = data.message;
          Swal.fire({
            title: 'Error',
            text: data.message,
            icon: 'error'
          });
        }
      } catch (err) {
        this.errorMessage = err.response?.data?.message || 'Error al iniciar sesión.';
        Swal.fire({
          title: 'Error',
          text: this.errorMessage,
          icon: 'error'
        });
      } finally {
        this.loading = false;
      }
    },

    goToReset() { this.$router.push('/reset-password-request');},

    goToHome() { this.$router.push('/'); },

    togglePasswordVisibility() { this.passwordVisible = !this.passwordVisible; },
  },
};
</script>
