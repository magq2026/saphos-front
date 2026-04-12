<script setup>
import { ref, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import authService from '@/services/authService'
import Swal from 'sweetalert2'

const router = useRouter()

// Estados
const showModal = ref(false)
const selectedItem = ref(null)
const cedula = ref('')
const codigo = ref('')
const codigoTOTP = ref('')
const step = ref('cedula')
const isLoading = ref(false)
const errorMessage = ref('')
const sessionCode = ref('')
const codigoRecibido = ref('')

// Referencias
const cedulaInput = ref(null)
const codigoInput = ref(null)
const totpInput = ref(null)

const reportItems = [
  { label: 'Losep', id: 2 },
  { label: 'Código', id: 1 },
  { label: 'Devengante', id: 0 },
  { label: 'Interno', id: 1001 },
  { label: 'Posgradista', id: 1003 },
  { label: 'Pasante', id: 1002 },
]

const cedulaValida = () => /^\d{10}$/.test(cedula.value)
const codigoValido = () => /^\d{6}$/.test(codigo.value)
const codigoTOTPValido = () => /^\d{6}$/.test(codigoTOTP.value)

const openModal = async (item) => {
  selectedItem.value = item
  showModal.value = true
  step.value = 'cedula'
  cedula.value = ''
  codigo.value = ''
  codigoTOTP.value = ''
  codigoRecibido.value = ''
  errorMessage.value = ''
  await nextTick()
  cedulaInput.value?.focus()
}

const closeModal = () => {
  showModal.value = false
  step.value = 'cedula'
  cedula.value = ''
  codigo.value = ''
  codigoTOTP.value = ''
  codigoRecibido.value = ''
  errorMessage.value = ''
  isLoading.value = false
}

// Paso 1: Solicitar código (se muestra automáticamente)
const solicitarCodigo = async () => {
  if (!cedulaValida()) {
    errorMessage.value = 'Cédula inválida (10 dígitos)'
    return
  }

  isLoading.value = true
  errorMessage.value = ''

  try {
    const res = await authService.solicitarCodigo(cedula.value, selectedItem.value.id)
    
    if (res.success) {
      codigoRecibido.value = res.codigo || res.code || ''
      // Auto-completar el código
      if (codigoRecibido.value) {
        codigo.value = codigoRecibido.value
      }
      step.value = 'codigo'
      await nextTick()
      codigoInput.value?.focus()
    } else {
      errorMessage.value = res.mensaje || res.message || 'Error al solicitar el código'
    }
  } catch (error) {
    errorMessage.value = 'Error de conexión'
  } finally {
    isLoading.value = false
  }
}

// Paso 2: Verificar código
const verificarCodigo = async () => {
  if (!codigoValido()) {
    errorMessage.value = 'Código inválido (6 dígitos)'
    return
  }

  isLoading.value = true
  errorMessage.value = ''

  try {
    const res = await authService.verificarCodigo(cedula.value, codigo.value)
    
    if (res.success) {
      const requiereTotp = res.requiere_totp || res.requires_totp || false
      if (requiereTotp) {
        // Tiene TOTP configurado
        sessionCode.value = res.session_code || res.sessionCode || ''
        step.value = 'totp'
        codigoTOTP.value = ''
        await nextTick()
        totpInput.value?.focus()
      } else {
        // Login directo
        await loginExitoso(res)
      }
    } else {
      errorMessage.value = res.mensaje || res.message || 'Código incorrecto'
    }
  } catch (error) {
    errorMessage.value = 'Error verificando código'
  } finally {
    isLoading.value = false
  }
}

// Paso 3: Verificar TOTP
const verificarTOTP = async () => {
  if (!codigoTOTPValido()) {
    errorMessage.value = 'Código TOTP inválido (6 dígitos)'
    return
  }

  isLoading.value = true
  errorMessage.value = ''

  try {
    const res = await authService.verificarTOTP(cedula.value, codigoTOTP.value, sessionCode.value)
    
    if (res.success) {
      await loginExitoso(res)
    } else {
      errorMessage.value = res.mensaje || res.message || 'Código TOTP incorrecto'
    }
  } catch (error) {
    errorMessage.value = 'Error verificando TOTP'
  } finally {
    isLoading.value = false
  }
}

// Login exitoso
const loginExitoso = async (response) => {
  const user = response.user || response.usuario || response.data?.user || JSON.parse(localStorage.getItem('auth_user') || 'null')
  const token = response.token || response.data?.token || localStorage.getItem('auth_token')

  console.log('=== LOGIN EXITOSO ===')
  console.log('Usuario:', user?.nombre || 'Usuario', user?.apellido || '')
  console.log('Módulos:', user?.modulos?.length || 0)
  console.log('Rol:', user?.rol_sistema)
  
  if (user) {
    localStorage.setItem('auth_user', JSON.stringify(user))
    localStorage.setItem('user', JSON.stringify(user))
  }
  if (token) {
    localStorage.setItem('auth_token', token)
    localStorage.setItem('user_token', token)
  }
  
  await Swal.fire({
    title: '¡Bienvenido!',
    text: `${user?.nombre || 'Usuario'} ${user?.apellido || ''}`,
    icon: 'success',
    timer: 1500,
    showConfirmButton: false
  })
  
  closeModal()
  // Todos los usuarios van a seleccionar módulo
  router.push('/seleccionar-modulo')
}

// Configurar TOTP (cuando no está configurado)
const iniciarConfiguracionTOTP = async () => {
  isLoading.value = true
  try {
    const res = await authService.iniciarConfiguracionTOTP(cedula.value)
    if (res.success) {
      await Swal.fire({
        title: 'Configurar Autenticador',
        html: `
          <div class="text-center">
            <img src="data:image/png;base64,${res.qr}" style="width:200px;margin:10px auto;border:1px solid #ddd;border-radius:8px;padding:8px">
            <p class="text-sm text-gray-600 mb-2">O ingrese manualmente:</p>
            <code class="bg-gray-100 px-3 py-2 rounded text-sm font-mono">${res.secreto}</code>
            <p class="text-xs text-gray-500 mt-3">Escanee el código QR con Google Authenticator o Authy</p>
          </div>
        `,
        input: 'text',
        inputPlaceholder: 'Código de 6 dígitos',
        inputLabel: 'Código de verificación',
        confirmButtonText: 'Activar',
        showCancelButton: true,
        width: '400px'
      }).then(async (result) => {
        if (result.isConfirmed && result.value) {
          const confirmRes = await authService.confirmarConfiguracionTOTP(cedula.value, result.value)
          if (confirmRes.success) {
            await Swal.fire('Éxito', 'Autenticador configurado correctamente', 'success')
            // Volver al paso de TOTP para iniciar sesión
            step.value = 'totp'
            codigoTOTP.value = ''
            await nextTick()
            totpInput.value?.focus()
          } else {
            Swal.fire('Error', confirmRes.mensaje, 'error')
          }
        }
      })
    }
  } catch (error) {
    errorMessage.value = 'Error en configuración'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <main class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
    <div class="container mx-auto px-4 py-12">
      <div class="text-center mb-12">
        <h1 class="text-4xl font-bold text-indigo-800 mb-2">Hospital General</h1>
        <p class="text-gray-600">Dr. Gustavo Dominguez Zambrano</p>
        <p class="text-sm text-gray-500 mt-4">Seleccione su tipo de acceso</p>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
        <button
          v-for="item in reportItems"
          :key="item.id"
          @click="openModal(item)"
          class="bg-white p-6 rounded-xl shadow-md hover:shadow-lg hover:bg-blue-50 transition-all text-center"
        >
          <div class="text-3xl mb-2">🔐</div>
          <div class="font-semibold">{{ item.label }}</div>
        </button>
      </div>

      <!-- Modal -->
      <div v-if="showModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
          
          <!-- Paso 1: Cédula -->
          <div v-if="step === 'cedula'">
            <h3 class="text-xl font-bold text-center mb-4">Acceso {{ selectedItem?.label }}</h3>
            <input
              ref="cedulaInput"
              v-model="cedula"
              type="text"
              maxlength="10"
              placeholder="Cédula (10 dígitos)"
              class="w-full p-3 border rounded-lg text-center text-2xl font-mono mb-4"
              @keyup.enter="solicitarCodigo"
            />
            <p v-if="errorMessage" class="text-red-500 text-sm text-center mb-4">{{ errorMessage }}</p>
            <div class="flex gap-3">
              <button @click="closeModal" class="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50">Cancelar</button>
              <button @click="solicitarCodigo" :disabled="isLoading" class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
                {{ isLoading ? 'Cargando...' : 'Continuar' }}
              </button>
            </div>
          </div>

          <!-- Paso 2: Código de verificación (se autocompleta) -->
          <div v-if="step === 'codigo'">
            <h3 class="text-xl font-bold text-center mb-2">Código de Verificación</h3>
            <p class="text-center text-gray-500 text-sm mb-4">Ingrese el código de 6 dígitos</p>
            <input
              ref="codigoInput"
              v-model="codigo"
              type="text"
              maxlength="6"
              placeholder="••••••"
              class="w-full p-3 border rounded-lg text-center text-2xl font-mono tracking-widest mb-4"
              :class="{ 'bg-green-50': codigoRecibido }"
              @keyup.enter="verificarCodigo"
            />
            <p v-if="codigoRecibido" class="text-center text-xs text-green-600 mb-2">
              Código: {{ codigoRecibido }}
            </p>
            <p v-if="errorMessage" class="text-red-500 text-sm text-center mb-4">{{ errorMessage }}</p>
            <div class="flex gap-3">
              <button @click="step = 'cedula'" class="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50">Volver</button>
              <button @click="verificarCodigo" :disabled="isLoading || !codigoValido()" class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
                {{ isLoading ? 'Verificando...' : 'Verificar' }}
              </button>
            </div>
            <button @click="solicitarCodigo" class="w-full mt-3 text-sm text-blue-600 hover:underline">Reenviar código</button>
          </div>

          <!-- Paso 3: TOTP -->
          <div v-if="step === 'totp'">
            <h3 class="text-xl font-bold text-center mb-2">Autenticación de Dos Factores</h3>
            <p class="text-center text-gray-500 text-sm mb-4">Ingrese el código de Google Authenticator</p>
            <input
              ref="totpInput"
              v-model="codigoTOTP"
              type="text"
              maxlength="6"
              placeholder="••••••"
              class="w-full p-3 border rounded-lg text-center text-2xl font-mono tracking-widest mb-4"
              @keyup.enter="verificarTOTP"
            />
            <p v-if="errorMessage" class="text-red-500 text-sm text-center mb-4">{{ errorMessage }}</p>
            <div class="flex gap-3">
              <button @click="step = 'codigo'" class="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50">Volver</button>
              <button @click="verificarTOTP" :disabled="isLoading || !codigoTOTPValido()" class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
                {{ isLoading ? 'Verificando...' : 'Acceder' }}
              </button>
            </div>
            <button @click="iniciarConfiguracionTOTP" class="w-full mt-3 text-sm text-gray-500 hover:text-blue-600">
              Configurar autenticador
            </button>
          </div>

        </div>
      </div>
    </div>
  </main>
</template>
