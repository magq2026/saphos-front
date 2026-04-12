<!-- src/views/Login/LoginView.vue -->
<template>
  <div class="min-h-screen bg-slate-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      
      <!-- Header -->
      <div class="text-center">
        <h2 class="text-3xl font-extrabold text-gray-900">Hospital General</h2>
        <p class="mt-2 text-sm text-gray-600">Dr. Gustavo Dominguez Zambrano</p>
        <p class="mt-4 text-lg font-semibold text-indigo-700">Inicio de Sesión</p>
      </div>

      <!-- Formulario de Login con TOTP -->
      <div class="bg-white py-8 px-4 shadow-xl rounded-lg sm:px-10 border border-gray-200">
        
        <!-- PASO 1: Ingreso de cédula -->
        <div v-if="!showTOTPModal && !showTOTPConfigModal" class="space-y-6">
          <div>
            <label for="cedula" class="block text-sm font-medium text-gray-700">
              Cédula
            </label>
            <div class="mt-1">
              <input
                type="text"
                id="cedula"
                v-model="cedula"
                maxlength="10"
                class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-center text-2xl"
                :class="{ 'border-red-500': errorMessage }"
                placeholder="Ingrese su cédula (10 dígitos)"
                @keyup.enter="validateAndRequestCode"
              />
            </div>
          </div>

          <div>
            <button
              @click="validateAndRequestCode"
              :disabled="isLoading || !cedulaValida"
              class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200"
            >
              <svg v-if="isLoading" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ isLoading ? 'Verificando...' : 'Continuar' }}
            </button>
          </div>

          <!-- Mensaje de error -->
          <div v-if="errorMessage" class="rounded-md bg-red-50 p-4">
            <div class="flex">
              <div class="flex-shrink-0">
                <svg class="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
                </svg>
              </div>
              <div class="ml-3">
                <p class="text-sm font-medium text-red-800">{{ errorMessage }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- PASO 2: Configuración TOTP (primera vez) -->
        <div v-if="showTOTPConfigModal" class="space-y-6">
          <div class="text-center">
            <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 mb-4">
              <svg class="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            
            <h3 class="text-lg font-semibold leading-6 text-gray-900 mb-2">
              Configurar Autenticador
            </h3>
            
            <p class="text-sm text-gray-600 mb-4">
              Escanee el código QR con Google Authenticator o Authy
            </p>
          </div>

          <!-- QR Code -->
          <div v-if="qrCode" class="flex justify-center mb-4">
            <img :src="'data:image/png;base64,' + qrCode" alt="QR Code" class="w-48 h-48 border-2 border-gray-200 rounded-lg p-2">
          </div>

          <!-- Secreto manual -->
          <div class="mb-4 p-3 bg-gray-50 rounded-md">
            <p class="text-xs text-gray-500 mb-1 text-center">O ingrese manualmente:</p>
            <p class="text-sm font-mono font-bold text-center text-indigo-600">{{ totpSecreto }}</p>
          </div>

          <!-- Input para código de verificación -->
          <div>
            <label for="codigo-totp" class="block text-sm font-medium text-gray-700 mb-1 text-center">
              Ingrese el código de 6 dígitos de la app
            </label>
            <input
              type="text"
              id="codigo-totp"
              v-model="codigo"
              maxlength="6"
              placeholder="••••••"
              class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border text-center text-2xl tracking-widest"
              :class="{ 'border-red-500': errorMessage }"
              @keyup.enter="confirmarTOTP"
            />
          </div>

          <!-- Botones -->
          <div class="flex gap-3">
            <button
              type="button"
              @click="closeModal"
              :disabled="isLoading"
              class="flex-1 rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              @click="confirmarTOTP"
              :disabled="isLoading"
              class="flex-1 rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50 flex items-center justify-center"
            >
              <svg v-if="isLoading" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ isLoading ? 'Verificando...' : 'Confirmar' }}
            </button>
          </div>
        </div>

        <!-- PASO 3: Verificación TOTP (ya configurado) -->
        <div v-if="showTOTPModal" class="space-y-6">
          <div class="text-center">
            <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 mb-4">
              <svg class="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            
            <h3 class="text-lg font-semibold leading-6 text-gray-900 mb-2">
              Código de Autenticación
            </h3>
            
            <p class="text-sm text-gray-600 mb-4">
              Ingrese el código de 6 dígitos de su aplicación autenticadora
            </p>
          </div>

          <!-- Mensaje de éxito -->
          <div v-if="successMessage" class="rounded-md bg-green-50 p-4">
            <p class="text-sm text-green-600 text-center">{{ successMessage }}</p>
          </div>

          <!-- Input para código -->
          <div>
            <input
              type="text"
              v-model="codigo"
              maxlength="6"
              placeholder="••••••"
              class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border text-center text-2xl tracking-widest"
              :class="{ 'border-red-500': errorMessage }"
              @keyup.enter="verificarTOTP"
            />
          </div>

          <!-- Mensaje de error -->
          <div v-if="errorMessage" class="text-sm text-red-600 text-center">
            {{ errorMessage }}
          </div>

          <!-- Botones -->
          <div class="flex flex-col gap-3">
            <button
              type="button"
              @click="verificarTOTP"
              :disabled="isLoading"
              class="w-full rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50 flex items-center justify-center"
            >
              <svg v-if="isLoading" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ isLoading ? 'Verificando...' : 'Acceder al Sistema' }}
            </button>
            
            <button
              type="button"
              @click="closeModal"
              class="text-sm text-gray-500 hover:text-gray-700"
            >
              Cancelar
            </button>
          </div>
        </div>

        <!-- Enlaces -->
        <div class="mt-6 text-center">
          <button
            @click="goToReset"
            class="text-sm text-red-600 hover:text-red-800 font-medium underline"
          >
            ¿Problemas con el acceso?
          </button>
        </div>

        <!-- Botón Home -->        
        <div class="mt-6 text-center"><button  @click="goToHome"  class="text-blue-600 hover:text-blue-800"> ← Volver al Inicio</button></div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import authService from '@/services/authService'
import Swal from 'sweetalert2'

export default {
  name: 'LoginView',
  setup() {
    const router = useRouter()
    
    // Estados
    const showTOTPModal = ref(false)
    const showTOTPConfigModal = ref(false)
    const cedula = ref('')
    const codigo = ref('')
    const errorMessage = ref('')
    const successMessage = ref('')
    const isLoading = ref(false)
    const qrCode = ref('')
    const totpSecreto = ref('')

    // Validar cédula
    const cedulaValida = () => {
      return cedula.value && cedula.value.length === 10 && /^\d+$/.test(cedula.value)
    }

    // Cerrar modales
    const closeModal = () => {
      showTOTPModal.value = false
      showTOTPConfigModal.value = false
      showModal.value = false  // Para HomeView
      cedula.value = ''
      codigo.value = ''
      errorMessage.value = ''
      successMessage.value = ''
      isLoading.value = false
      qrCode.value = ''
      totpSecreto.value = ''
    }

    // Validar cédula y verificar TOTP
    const validateAndRequestCode = async () => {
      if (!cedulaValida()) {
        errorMessage.value = 'La cédula debe tener 10 dígitos numéricos'
        return
      }

      isLoading.value = true
      errorMessage.value = ''
      successMessage.value = ''

      try {
        // Verificar si el usuario tiene TOTP configurado
        const totpStatus = await authService.verificarTOTPStatus(cedula.value)
        
        if (totpStatus.configurado) {
          showTOTPModal.value = true
          successMessage.value = 'Ingrese el código de su aplicación autenticadora'
        } else {
          const config = await authService.iniciarConfiguracionTOTP(cedula.value)
          
          if (config.success) {
            qrCode.value = config.qr
            totpSecreto.value = config.secreto
            showTOTPConfigModal.value = true
          } else {
            errorMessage.value = config.mensaje || 'Error al iniciar configuración'
          }
        }
      } catch (error) {
        errorMessage.value = error.message || 'Error de conexión con el servidor'
      } finally {
        isLoading.value = false
      }
    }

    // Confirmar configuración TOTP
    const confirmarTOTP = async () => {
      if (!codigo.value || codigo.value.length < 6) {
        errorMessage.value = 'Ingrese el código de 6 dígitos'
        return
      }

      isLoading.value = true
      errorMessage.value = ''

      try {
        const response = await authService.confirmarConfiguracionTOTP(
          cedula.value,
          codigo.value
        )
        
        if (response.success) {
          successMessage.value = 'Autenticador configurado correctamente'
          showTOTPConfigModal.value = false
          showTOTPModal.value = true
          codigo.value = ''
        } else {
          errorMessage.value = response.mensaje || 'Error al confirmar código'
        }
      } catch (error) {
        errorMessage.value = error.message || 'Error al verificar código'
      } finally {
        isLoading.value = false
      }
    }

    // Verificar código TOTP y acceder
    // En LoginView.vue, verificarTOTP:
    const verificarTOTP = async () => {
      if (!codigo.value || codigo.value.length < 6) {
        errorMessage.value = 'Ingrese el código de 6 dígitos'
        return
      }

      isLoading.value = true
      errorMessage.value = ''

      try {
        const response = await authService.verificarTOTP(
          cedula.value,
          codigo.value
        )
        
        // ✅ Verificar response.data.success
        if (response.data && response.data.success) {
          const userData = response.data.user
          
          // Guardar datos
          localStorage.setItem('user', JSON.stringify(userData))
          localStorage.setItem('user_token', response.data.token)
          localStorage.setItem('empl_id', userData.empl_id)
          
          const expiration = Date.now() + 24 * 60 * 60 * 1000
          localStorage.setItem('token_expiration', expiration)

          const modulos = userData.modulos || []
          
          console.log('🎯 [LOGIN] Usuario autenticado:', userData)
          console.log('🎯 [LOGIN] Módulos disponibles:', modulos)

          // Swal.fire({
          //   title: '¡Bienvenido!',
          //   html: `<p class="text-lg">Hola ${userData.nombre} ${userData.apellido}</p>`,
          //   icon: 'success',
          //   timer: 1500,
          //   showConfirmButton: false,
          // }).then(() => {
          //   if (modulos.length === 0) {
          //     router.push('/seleccionar-modulo')
          //   } else if (modulos.length === 1) {
          //     const modulo = modulos[0]
          //     localStorage.setItem('modulo_seleccionado', JSON.stringify(modulo))
          //     sessionStorage.setItem('current_module', modulo.nombre)
          //     sessionStorage.setItem('current_module_role', modulo.role)
              
          //     const rutas = {
          //       'TTHH ENFERMERIA': '/talento-humano',
          //       'TALENTO HUMANO': '/talento-humano',
          //       'HGDZ': '/hospital',
          //       'SISTEMA': '/sistema',
          //       'GESTION DE RED': '/gestion-red',
          //       'PLANIFICACION': '/planificacion',
          //       'TTHH SUBDIRECCION': '/subdireccion',
          //       'TEST': '/test'
          //     }
              
          //     const ruta = rutas[modulo.nombre.toUpperCase()] || '/seleccionar-modulo'
          //     router.push(ruta)
          //   } else {
          //     router.push('/seleccionar-modulo')
          //   }
          // })
          

          // En LoginView.vue, dentro de verificarTOTP:

          Swal.fire({
            title: '¡Bienvenido!',
            html: `<p class="text-lg">Hola ${userData.nombre} ${userData.apellido}</p>`,
            icon: 'success',
            timer: 1500,
            showConfirmButton: false,
          }).then(() => {
            // ✅ Si es admin por permiso, redirigir directamente a /sistema
            if (userData.es_admin_por_permiso) {
              console.log('🎯 Usuario admin por permiso, redirigiendo a /sistema')
              
              // Crear módulo SISTEMA para el admin
              const moduloAdmin = { id: 4, nombre: 'SISTEMA', role: 'ADMIN' }
              localStorage.setItem('modulo_seleccionado', JSON.stringify(moduloAdmin))
              sessionStorage.setItem('current_module', 'SISTEMA')
              sessionStorage.setItem('current_module_role', 'ADMIN')
              
              router.push('/sistema')
              return
            }
            
            // Lógica normal para otros usuarios
            if (modulos.length === 0) {
              router.push('/seleccionar-modulo')
            } else if (modulos.length === 1) {
              const modulo = modulos[0]
              localStorage.setItem('modulo_seleccionado', JSON.stringify(modulo))
              sessionStorage.setItem('current_module', modulo.nombre)
              sessionStorage.setItem('current_module_role', modulo.role)
              
              const rutas = {
                'TTHH ENFERMERIA': '/talento-humano',
                'TALENTO HUMANO': '/talento-humano',
                'HGDZ': '/hospital',
                'SISTEMA': '/sistema',
                'GESTION DE RED': '/gestion-red',
                'PLANIFICACION': '/planificacion',
                'TTHH SUBDIRECCION': '/subdireccion',
                'TEST': '/test'
              }
              
              const ruta = rutas[modulo.nombre.toUpperCase()] || '/seleccionar-modulo'
              router.push(ruta)
            } else {
              router.push('/seleccionar-modulo')
            }
          })





          closeModal()
        } else {
          errorMessage.value = response.data?.mensaje || 'Código incorrecto'
        }
      } catch (error) {
        errorMessage.value = error.message || 'Error verificando código'
        console.error('❌ [LOGIN] Error:', error)
      } finally {
        isLoading.value = false
      }
    }


    const goToReset = () => {
      router.push('/reset-password-request')
    }

    const goToHome = () => {
      router.push('/')
    }

    return {
      showTOTPModal,
      showTOTPConfigModal,
      cedula,
      codigo,
      errorMessage,
      successMessage,
      isLoading,
      qrCode,
      totpSecreto,
      cedulaValida,
      closeModal,
      validateAndRequestCode,
      confirmarTOTP,
      verificarTOTP,
      goToReset,
      goToHome
    }
  }
}
</script>

<style scoped>
/* Animaciones suaves */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>