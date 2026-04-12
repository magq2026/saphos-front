<template>
  <div class="max-w-md mx-auto p-6 bg-white rounded-lg shadow">
    <h2 class="text-2xl font-bold mb-4">Configurar Autenticador</h2>
    
    <div v-if="!configurado">
      <p class="mb-4 text-gray-600">
        Protege tu cuenta con autenticación de dos factores.
      </p>
      
      <div v-if="qrCode" class="text-center mb-4">
        <img :src="'data:image/png;base64,' + qrCode" class="mx-auto border p-2 rounded">
        <p class="text-sm text-gray-500 mt-2">Escanee el código QR con Google Authenticator</p>
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Código de verificación</label>
        <input
          v-model="codigo"
          type="text"
          maxlength="6"
          placeholder="Ingrese el código de 6 dígitos"
          class="w-full p-2 border rounded"
          @keyup.enter="confirmar"
        />
      </div>
      
      <button
        @click="iniciar"
        :disabled="cargando"
        class="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
      >
        {{ cargando ? 'Cargando...' : 'Configurar Autenticador' }}
      </button>
    </div>
    
    <div v-else class="text-center">
      <div class="text-green-600 text-5xl mb-4">✓</div>
      <p class="text-green-600 font-bold">Autenticador configurado</p>
      <p class="text-sm text-gray-500 mt-2">Tu cuenta está protegida con 2FA</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import authService from '@/services/authService'
import Swal from 'sweetalert2'
import { useAuth } from '@/composables/useAuth'

const { getUserData } = useAuth()
const qrCode = ref('')
const codigo = ref('')
const cargando = ref(false)
const configurado = ref(false)

const iniciar = async () => {
  const user = getUserData()
  if (!user.cedula) {
    Swal.fire('Error', 'No se encontró la cédula del usuario', 'error')
    return
  }
  
  cargando.value = true
  try {
    const res = await authService.iniciarConfiguracionTOTP(user.cedula)
    if (res.success) {
      qrCode.value = res.qr
      await Swal.fire({
        title: 'Configurar Autenticador',
        html: `
          <div class="text-center">
            <img src="data:image/png;base64,${res.qr}" style="width:200px;margin:10px auto;border:1px solid #ddd;border-radius:8px;padding:8px">
            <p class="text-sm text-gray-600 mb-2">O ingrese manualmente:</p>
            <code class="bg-gray-100 px-3 py-2 rounded text-sm font-mono">${res.secreto}</code>
            <p class="text-xs text-gray-500 mt-3">Escanee el código QR con Google Authenticator</p>
          </div>
        `,
        input: 'text',
        inputPlaceholder: 'Código de 6 dígitos',
        confirmButtonText: 'Activar',
        showCancelButton: true,
        width: '450px'
      }).then(async (result) => {
        if (result.isConfirmed && result.value) {
          const confirmRes = await authService.confirmarConfiguracionTOTP(user.cedula, result.value)
          if (confirmRes.success) {
            configurado.value = true
            Swal.fire('Éxito', 'Autenticador configurado correctamente', 'success')
          } else {
            Swal.fire('Error', confirmRes.mensaje, 'error')
          }
        }
      })
    } else {
      Swal.fire('Error', res.mensaje, 'error')
    }
  } catch (error) {
    Swal.fire('Error', 'Error al iniciar configuración TOTP', 'error')
  } finally {
    cargando.value = false
  }
}

const confirmar = async () => {
  const user = getUserData()
  if (!codigo.value || codigo.value.length !== 6) {
    Swal.fire('Error', 'Ingrese un código de 6 dígitos', 'error')
    return
  }
  
  cargando.value = true
  try {
    const res = await authService.confirmarConfiguracionTOTP(user.cedula, codigo.value)
    if (res.success) {
      configurado.value = true
      Swal.fire('Éxito', 'Autenticador configurado correctamente', 'success')
    } else {
      Swal.fire('Error', res.mensaje, 'error')
    }
  } catch (error) {
    Swal.fire('Error', 'Error al confirmar código', 'error')
  } finally {
    cargando.value = false
  }
}

onMounted(async () => {
  const user = getUserData()
  if (user.cedula) {
    const res = await authService.verificarTOTPStatus(user.cedula)
    configurado.value = res.configurado || false
  }
})
</script>
