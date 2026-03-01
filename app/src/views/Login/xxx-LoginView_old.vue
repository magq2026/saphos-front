<!-- src/views/Login/LoginView.vue -->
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
        <!-- CAMPO CÉDULA (REEMPLAZA USERNAME) -->
        <div>
          <label for="cedula" class="text-indigo-700 font-semibold">Cédula:</label>
          <Field
            name="cedula"
            type="text"
            id="cedula"
            v-model="cedula"
            pattern="[0-9]*"
            maxlength="10"
            class="pt-3 pb-2 block w-full border-b-2 border-gray-200 focus:outline-none focus:border-black"
            placeholder="Ingrese su cédula..."
            autocomplete="off"
            autofocus
            :disabled="loading || codigoSolicitado"
          />
          <ErrorMessage name="cedula" class="text-red-600 text-sm" />
        </div>

        <!-- BOTÓN PARA SOLICITAR CÓDIGO -->
        <div v-if="!codigoSolicitado">
          <button
            type="button"
            @click="solicitarCodigo"
            :disabled="loading || !cedulaValida"
            class="bg-green-500 text-white py-2 px-4 rounded hover:bg-green-600 w-full disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200"
          >
            {{ loading ? 'Enviando código...' : 'Siguiente' }}
          </button>
        </div>

        <!-- CAMPO CÓDIGO (SOLO SE MUESTRA DESPUÉS DE SOLICITAR) -->
        <div v-if="codigoSolicitado" class="relative">
          <label for="codigo" class="text-indigo-700 font-semibold">Código de Acceso:</label>
          <Field
            name="codigo"
            type="text"
            id="codigo"
            v-model="codigo"
            class="pt-3 pb-2 block w-full border-b-2 border-gray-200 focus:outline-none focus:border-black"
            placeholder="Ingrese el código de 6 dígitos"
            maxlength="6"
            :disabled="loading"
          />
          <div class="text-xs text-gray-500 mt-1">
            ⏰ Código válido por 1 minuto
          </div>
          <ErrorMessage name="codigo" class="text-red-600 text-sm" />
        </div>

        <!-- CONTADOR DE TIEMPO -->
        <div v-if="codigoSolicitado && tiempoRestante > 0" class="text-center">
          <span class="text-sm text-gray-600">
            Tiempo restante: <span class="font-bold">{{ formatTiempo(tiempoRestante) }}</span>
          </span>
        </div>

        <!-- BOTÓN REENVIAR CÓDIGO -->
        <div v-if="codigoSolicitado && tiempoRestante <= 0" class="text-center">
          <button
            type="button"
            @click="reenviarCodigo"
            :disabled="loading"
            class="text-blue-600 underline text-sm hover:text-blue-800 disabled:text-gray-400 disabled:cursor-not-allowed"
          >
            Reenviar código
          </button>
        </div>

        <!-- BOTÓN INICIAR SESIÓN -->
        <button
          v-if="codigoSolicitado"
          type="submit"
          :disabled="loading || !codigoValido"
          class="bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 w-full disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200"
        >
          {{ loading ? 'Verificando...' : 'Iniciar Sesión' }}
        </button>

        <p v-if="errorMessage" class="py-2 text-center text-red-600 font-semibold">
          {{ errorMessage }}
        </p>

        <p v-if="successMessage" class="py-2 text-center text-green-600 font-semibold">
          {{ successMessage }}
        </p>
      </Form>

      <!-- INFORMACIÓN SOBRE EL NUEVO SISTEMA -->
      <div class="mt-4 p-4 bg-blue-50 rounded-lg">
        <h3 class="text-blue-800 font-semibold text-sm mb-2 text-center border-b border-gray-300 pb-2">💡 Acceso al Sistema</h3>
        <p class="text-blue-700 text-xs">
          • Ingresa tu cédula<br>
          • Recibirás un código en Telegram<br>
          • Ingresa el código para acceder
        </p>
      </div>

      <p
        @click="goToReset"
        class="pt-4 text-center text-red-700 font-bold cursor-pointer hover:text-indigo-700 underline"
      >
        ¿ Problemas con el acceso ?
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
import apiLogin from '@/services/apiLogin';

export default {
  components: {
    Form,
    Field,
    ErrorMessage,
  },
  data() {
    return {
      cedula: '',
      codigo: '',
      codigoSolicitado: false,
      loading: false,
      errorMessage: '',
      successMessage: '',
      tiempoRestante: 0,
      timer: null,
      
      loginSchema: yup.object({
        cedula: yup.string()
          .required('La cédula es obligatoria')
          .length(10, 'La cédula debe tener 10 dígitos')
          .matches(/^\d+$/, 'La cédula debe contener solo números'),
        codigo: yup.string()
          .when('codigoSolicitado', {
            is: true,
            then: yup.string()
              .required('El código es obligatorio')
              .length(6, 'El código debe tener 6 dígitos')
              .matches(/^\d+$/, 'El código debe contener solo números')
          })
      }),
    };
  },
  computed: {
    cedulaValida() {
      return this.cedula && this.cedula.length === 10 && /^\d+$/.test(this.cedula);
    },
    codigoValido() {
      return this.codigo && this.codigo.length === 6 && /^\d+$/.test(this.codigo);
    }
  },
  methods: {
    async solicitarCodigo() {
      if (!this.cedulaValida) {
        this.errorMessage = 'Por favor ingrese una cédula válida de 10 dígitos';
        return;
      }

      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      try {
        // console.log('🔐 [LOGIN] Solicitando código para cédula:', this.cedula);
        
        // const response = await apiTelegram.post('/api/auth/solicitar-codigo-login', {
        const response = await apiLogin.post('/api/login/auth/solicitar-codigo', {
          cedula: this.cedula
        });

        // console.log('📨 [LOGIN] Respuesta recibida:', response.data);

        if (response.data.success) {
          this.codigoSolicitado = true;
          this.successMessage = response.data.mensaje;
          // this.successMessage = 'Código enviado a tu cuenta de Telegram';
          this.iniciarTemporizador(60);
          
          Swal.fire({
            title: 'Código Enviado',
            text: 'Revisa tu cuenta de Telegram para obtener el código de acceso',
            icon: 'success',
            timer: 3000,
            showConfirmButton: false,
          });
        } else {
          this.errorMessage = response.data.mensaje || 'Error al solicitar código';
          Swal.fire({
            title: 'Error',
            text: this.errorMessage,
            icon: 'error'
          });
        }
      } catch (err) {
        // console.error('💥 [LOGIN] Error completo:', err);
        // console.error('📡 [LOGIN] Response error:', err.response);
        
        this.errorMessage = err.response?.data?.detail || err.response?.data?.message || err.message || 'Error al solicitar código';
        
        Swal.fire({
          title: 'Error',
          text: this.errorMessage,
          icon: 'error'
        });
      } finally {
        this.loading = false;
      }
    },

    async reenviarCodigo() {
      this.loading = true;
      this.errorMessage = '';
      
      try {
        // console.log('🔄 [LOGIN-NUEVO] Reenviando código para cédula:', this.cedula);
        
        // ✅ CAMBIAR: Usar nuevo endpoint del módulo login
        const response = await apiLogin.post('/api/login/auth/solicitar-codigo', {
          cedula: this.cedula
        });

        if (response.data.success) {
          this.successMessage = 'Código reenviado a su cuenta de Telegram';
          this.iniciarTemporizador(60);
          this.codigo = '';
          
          Swal.fire({
            title: 'Código Reenviado',
            text: 'Se ha enviado un nuevo código a tu cuenta de Telegram',
            icon: 'success',
            timer: 3000,
            showConfirmButton: false,
          });
        } else {
          this.errorMessage = response.data.mensaje || 'Error al reenviar código';
        }
      } catch (err) {
        this.errorMessage = err.response?.data?.detail || 'Error al reenviar código';
      } finally {
        this.loading = false;
      }
    },

    async handleLogin(values) {
      this.loading = true;
      this.errorMessage = '';

      try {
        const response = await apiLogin.post('/api/login/auth/verificar-codigo', {
          cedula: this.cedula,
          codigo: this.codigo
        });

        if (response.data.success) {
          const userData = response.data.user;
          const token = response.data.token;
          
          // ✅ DEBUG: Verificar datos recibidos del backend
          console.log('🔍 [LOGIN] Datos COMPLETOS recibidos del backend:', userData);
          console.log('🔍 [LOGIN] partida recibida:', userData.partida);
          console.log('🔍 [LOGIN] modulos recibidos:', userData.modulos);

          // ✅ CONSTRUIR USERINFO CON TODOS LOS CAMPOS NECESARIOS
          const userInfo = {
            empl_id: userData.empl_id,
            nombre: userData.nombre,
            apellido: userData.apellido,
            cedula: userData.cedula,
            username: userData.username || userData.cedula,
            correo: userData.correo,
            departamento: userData.departamento,
            rol_sistema: userData.rol_sistema || 'USER',
            modulos: userData.modulos || [],
            depa_id: userData.depa_id,
            dep_depa_id: userData.dep_depa_id,
            dep_nivel: userData.dep_nivel,
            // ✅ CAMPOS CRÍTICOS PARA PERMISOS
            partida: userData.partida || 'NO',  // ✅ Asegurar valor por defecto
            codigo_jde: userData.codigo_jde || null
          };

          // ✅ GUARDAR TOKEN Y DATOS DE USUARIO
          localStorage.setItem('user_token', token);
          localStorage.setItem('user', JSON.stringify(userInfo));
          localStorage.setItem('empl_id', userData.empl_id);

          console.log('✅ [LOGIN] Usuario guardado en localStorage:', userInfo);
          
          Swal.fire({
            title: '¡Bienvenido!',
            text: `Hola ${userData.nombre} ${userData.apellido}`,
            icon: 'success',
            timer: 1500,
            showConfirmButton: false,
          }).then(() => {
            try {
              this.redirigirSegunModulos(userData.modulos);
            } catch (error) {
              console.error('💥 [LOGIN] Error en redirección:', error);
              this.$router.push('/seleccionar-modulo');
            }
          });

        } else {
          this.errorMessage = response.data.mensaje || 'Error al verificar código';
          Swal.fire({
            title: 'Error',
            text: this.errorMessage,
            icon: 'error'
          });
        }
      } catch (err) {
        console.error('💥 [LOGIN] Error verificación:', err);
        this.errorMessage = err.response?.data?.detail || err.response?.data?.message || err.message || 'Error al verificar código';
        
        Swal.fire({
          title: 'Error',
          text: this.errorMessage,
          icon: 'error'
        });
      } finally {
        this.loading = false;
      }  
    },

    obtenerInfoDispositivo() {
      return {
        navegador: navigator.userAgent,
        plataforma: navigator.platform,
        idioma: navigator.language,
        resolucion: `${screen.width}x${screen.height}`,
        timestamp: new Date().toISOString()
      };
    },


    redirigirSegunModulos(modulos) {
      console.log('🔄 [LOGIN] Redirigiendo según módulos:', modulos);
      
      if (!modulos || modulos.length === 0) {
          console.log('⚠️ [LOGIN] No hay módulos, redirigiendo a selección');
          this.$router.push('/seleccionar-modulo');
          return;
      }

      if (modulos.length > 1) {
          console.log('🔄 [LOGIN] Múltiples módulos, redirigiendo a selección');
          this.$router.push('/seleccionar-modulo');
          return;
      }

      // Solo un módulo disponible
      const modulo = modulos[0];
      console.log('🎯 [LOGIN] Un solo módulo, redirigiendo directamente:', modulo.nombre);
      
      // ✅ GUARDAR EL MÓDULO SELECCIONADO INMEDIATAMENTE
      localStorage.setItem("modulo_seleccionado", JSON.stringify(modulo));
      
      // ✅ PEQUEÑO DELAY PARA ASEGURAR QUE SE GUARDE EN LOCALSTORAGE
      setTimeout(() => {
          this.redirigirPorModulo(modulo);
      }, 100);
    },

    redirigirPorModulo(modulo) {
        console.log('🎯 [LOGIN] Redirigiendo por módulo:', modulo.nombre);        
        
        try {
            const rutas = {
                'TTHH ENFERMERIA': { name: 'Talento' },
                'TALENTO HUMANO': { name: 'Talento' },
                'HGDZ': { name: 'Hospital' },  // ✅ NUEVO MÓDULO HGDZ
                'SISTEMA': { name: 'Sistema' },
                'GESTION DE RED': { name: 'gestion-red' },
                'PLANIFICACION': { name: 'planificacion' },
                'TTHH SUBDIRECCION': { name: 'subdireccion' },
                'TEST': { name: 'test' }
            };        
            
            const ruta = rutas[modulo.nombre.toUpperCase()] || { name: 'SeleccionarModulo' };        
            console.log('🔄 [LOGIN] Redirigiendo a:', ruta.name);
            
            // ✅ VERIFICAR SI LA RUTA EXISTE ANTES DE REDIRIGIR
            if (this.$router.hasRoute(ruta.name)) {
                this.$router.push(ruta);
                console.log('✅ [LOGIN] Redirección exitosa a:', ruta.name);
            } else {
                console.error('❌ [LOGIN] Ruta no encontrada:', ruta.name);
                this.$router.push('/seleccionar-modulo');
            }
        } catch (error) {
            console.error('💥 [LOGIN] Error en redirección:', error);
            this.$router.push('/seleccionar-modulo');
        }
    },

    // ✅ MÉTODO PARA MÓDULOS POR DEFECTO (backup)
    obtenerModulosPorDefecto(departamento) {
      // console.log('🛡️ [LOGIN] Usando módulos por defecto para:', departamento);
      
      if (departamento && departamento.includes('ENFERMERIA')) {
        return [{ id: 5, nombre: 'TTHH ENFERMERIA', role: 'USER' }];
      }
      
      return [{ id: 4, nombre: 'SISTEMA', role: 'USER' }];
    },

    iniciarTemporizador(segundos) {
      this.tiempoRestante = segundos;
      
      if (this.timer) {
        clearInterval(this.timer);
      }
      
      this.timer = setInterval(() => {
        this.tiempoRestante--;
        
        if (this.tiempoRestante <= 0) {
          clearInterval(this.timer);
          this.timer = null;
          this.successMessage = 'El código ha expirado. Solicita uno nuevo.';
        }
      }, 1000);
    },

    formatTiempo(segundos) {
      const mins = Math.floor(segundos / 60);
      const secs = segundos % 60;
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    },

    generateTempToken() {
      return 'temp_token_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
    },

    goToReset() {
      this.$router.push('/reset-password-request');
    },

    goToHome() {
      this.$router.push('/');
    }
  },
  
  beforeUnmount() {
    if (this.timer) {
      clearInterval(this.timer);
    }
  }
};
</script>

<style scoped>

</style>