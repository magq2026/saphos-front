<template>
  <div class="container mx-auto p-1 flex flex-col">
    <!-- Loader global -->
    <div v-if="cargandoGlobal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded-lg shadow-xl flex flex-col items-center">
        <div class="loader-spinner mb-4"></div>
        <p class="text-gray-700 font-semibold">Cargando datos...</p>
      </div>
    </div>

    <!-- Header con filtros -->
    <div class="grid grid-cols-1 md:grid-cols-5 gap-4 p-2 border-b border-gray-300 mb-2">
    
      <div class="col-span-1 text-lg font-bold text-gray-800 text-center pb-4"> 📊 Reporte de Asistencias Individual xxx</div>
      
      <!-- Selector de Empleado con lógica de permisos -->
      <div class="col-span-1">
        <label for="select-departamento" class="block text-sm font-medium text-gray-700 mb-1">
          <span v-if="permisosUsuario.soloVerseASiMismo">👤 Mi Información</span>
          <span v-else>Trabajador</span>
        </label>
        <div class="relative">
          <select 
            v-model="empleadoSeleccionado"
            :disabled="cargandoEmpleados || permisosUsuario.soloVerseASiMismo"
            class="h-8 w-full px-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 transition-all duration-200 appearance-none bg-white"
          >
            <option value="">Seleccionar empleado...</option>
            <option v-for="emp in empleados" :key="emp.empl_id" :value="emp">
              {{ emp.nombre_completo }} - {{ emp.cedula }}
            </option>
          </select>
          <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <span class="text-gray-400">👤</span>
          </div>
        </div>
        <div v-if="permisosUsuario.soloVerseASiMismo" class="text-xs text-blue-600 mt-1">
          ✅ Visualizando sus datos
        </div>
        <div v-if="cargandoEmpleados" class="mt-1 text-sm text-blue-600 flex items-center">
          <div class="loader-spinner-tiny mr-1"></div>
          Cargando empleados...
        </div>
      </div>

      <div class="col-span-1">
        <label for="fecha-inicio" class="block text-sm font-medium text-gray-700 mb-1">Mes</label>
        <div class="relative">
          <input
            type="month"
            v-model="mesSeleccionado"
            :max="mesActual"
            class="h-8 w-full px-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none bg-white"
          />
          <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <span class="text-gray-400">📅</span>
          </div>
        </div>
      </div>

      <div class="col-span-1">
        <div class="mb-3 pb-3"></div>
        <label class="flex items-center cursor-pointer h-8 w-full px-2 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-all duration-200">
          <div class="relative mr-3">
            <input
              type="checkbox"
              v-model="enviarCorreo"
              class="sr-only"
            />
            <div class="block bg-gray-300 w-10 h-6 rounded-full transition-all duration-200"></div>
            <div class="dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-all duration-200"></div>
          </div>
          <span class="text-sm text-gray-700 font-medium">Enviar por correo</span>
        </label>
      </div>

      <div class="col-span-1">
        <div>Acciones</div>
        <div class="flex justify-between gap-2">
          <button
            @click="generarPreview"
            :disabled="!filtrosValidos || generandoPreview"
            class="flex-1 h-8 px-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center">
            <span v-if="generandoPreview" class="flex items-center"><div class="loader-spinner-small mr-2"></div> Procesando...</span>
            <span v-else class="flex items-center">👁️ Preview</span>
          </button>
          
          <button
            @click="exportarPDF"
            :disabled="!datosPreview || generandoPDF"
            class="flex-1 h-8 px-2 bg-green-500 hover:bg-green-600 text-white rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center">
            <span v-if="generandoPDF" class="flex items-center"><div class="loader-spinner-small mr-2"></div> Generando...</span>
            <span v-else class="flex items-center">📄 Exportar PDF</span>
          </button>
        </div>
      </div>
    </div>

    <!-- El resto del template se mantiene igual -->
    <!-- Contenido principal -->
    <div v-if="datosPreview" class="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4 min-h-0">
      <!-- ... resto del template igual ... -->
    </div>

    <!-- Estado inicial -->
    <div v-if="!datosPreview" class="flex-1 flex items-center justify-center pt-6">
      <div class="text-center text-gray-400">
        <div class="text-6xl mb-4">📊</div>
        <h3 class="text-xl font-semibold text-gray-600 mb-2">Reporte de Asistencias Individual sss</h3>
        <p class="text-gray-500">Selecciona un empleado y un mes para generar el reporte</p>
        <div class="mt-4 flex justify-center space-x-4">
          <div class="text-center">
            <div class="text-2xl mb-2">👤</div>
            <p class="text-sm">Empleado</p>
          </div>
          <div class="text-center">
            <div class="text-2xl mb-2">📅</div>
            <p class="text-sm">Mes</p>
          </div>
          <div class="text-center">
            <div class="text-2xl mb-2">👁️</div>
            <p class="text-sm">Generar Preview</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import apiLocal from '../../../services/apiLocal2'
import Swal from 'sweetalert2'
import { RolePermissions } from '@/utils/rolePermissions'

// Estados reactivos
const empleados = ref([])
const empleadoSeleccionado = ref(null)
const mesSeleccionado = ref('')
const enviarCorreo = ref(false)
const filtroDias = ref('')
const datosPreview = ref(null)
const generandoPreview = ref(false)
const generandoPDF = ref(false)
const cargandoEmpleados = ref(false)
const cargandoGlobal = ref(false)

// ✅ Computed para permisos del usuario
const permisosUsuario = computed(() => {
  const user = RolePermissions.getUsuario()
  const rol = user.rol_sistema
  
  return {
    rol: rol,
    puedeVerDepartamentos: rol === 'ADMIN' || rol === 'HOD',
    puedeVerTodosEmpleados: rol === 'ADMIN',
    soloVerSuDepartamento: rol === 'HOD',
    soloVerseASiMismo: rol === 'USER',
    empl_id: user.empl_id,
    depa_id: user.depa_id
  }
})

// Computed properties
const filtrosValidos = computed(() => {
  // USER: Solo necesita mes (empleado auto-seleccionado)
  if (permisosUsuario.value.soloVerseASiMismo) {
    return mesSeleccionado.value
  }
  // HOD y ADMIN: Necesitan empleado y mes
  return empleadoSeleccionado.value && mesSeleccionado.value
})

const mesActual = computed(() => {
  const hoy = new Date()
  return hoy.toISOString().slice(0, 7)
})

const nombreMes = computed(() => {
  if (!mesSeleccionado.value) return ''
  
  const [anio, mes] = mesSeleccionado.value.split('-')
  const fecha = new Date(anio, mes - 1, 1)
  return fecha.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })
})

const diasDelMes = computed(() => {
  if (!mesSeleccionado.value) return 0
  const [anio, mes] = mesSeleccionado.value.split('-')
  return new Date(anio, mes, 0).getDate()
})

const diasFiltrados = computed(() => {
  if (!datosPreview.value?.datos_diarios) return []
  if (!filtroDias.value) return datosPreview.value.datos_diarios
  
  const filtro = filtroDias.value.toLowerCase()
  return datosPreview.value.datos_diarios.filter(dia =>
    formatFecha(dia.fecha).toLowerCase().includes(filtro) ||
    dia.dia_semana.toLowerCase().includes(filtro)
  )
})

// Funciones
const mostrarAlerta = (titulo, mensaje, tipo = 'success') => {
  Swal.fire({
    title: titulo,
    text: mensaje,
    icon: tipo,
    confirmButtonText: 'Aceptar',
    confirmButtonColor: '#3B82F6',
    timer: tipo === 'success' ? 3000 : undefined,
    timerProgressBar: tipo === 'success',
  })
}

const mostrarConfirmacion = (titulo, mensaje) => {
  return Swal.fire({
    title: titulo,
    text: mensaje,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Sí, continuar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#3B82F6',
    cancelButtonColor: '#6B7280',
  })
}

const formatFecha = (fechaStr) => {
  if (!fechaStr) return ''
  try {
    const fecha = new Date(fechaStr)
    if (isNaN(fecha.getTime())) return fechaStr
    const dia = fecha.getDate().toString().padStart(2, '0')
    const mes = (fecha.getMonth() + 1).toString().padStart(2, '0')
    const anio = fecha.getFullYear()
    return `${dia}/${mes}/${anio}`
  } catch {
    return fechaStr
  }
}

const obtenerDiaSemana = (fechaStr) => {
  if (!fechaStr) return ''
  try {
    const fecha = new Date(fechaStr)
    if (isNaN(fecha.getTime())) return ''
    const dias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
    return dias[fecha.getDay()]
  } catch {
    return ''
  }
}

const obtenerEmojiDia = (diaSemana) => {
  const emojis = {
    'Lun': '📅', 'Mar': '🔥', 'Mié': '🌊', 'Jue': '🎯', 
    'Vie': '🎉', 'Sáb': '🎨', 'Dom': '🌅'
  }
  return emojis[diaSemana] || '📌'
}

// ✅ CORREGIDA: Cargar empleados según permisos
const cargarEmpleados = async () => {
  cargandoEmpleados.value = true
  try {
    const permisos = permisosUsuario.value
    
    // console.log(`🔐 Cargando empleados para: ${permisos.rol}`, permisos)

    // USER: usar autovisión
    if (permisos.soloVerseASiMismo) {
      // console.log('🔐 USER: usando endpoint de autovisión')
      
      const response = await apiLocal.get('/mi-informacion/')
      empleados.value = response.data
      
      // Auto-seleccionar para USER
      if (empleados.value.length > 0) {
        empleadoSeleccionado.value = empleados.value[0]
        // console.log('✅ USER: Auto-seleccionado:', empleadoSeleccionado.value.nombre_completo)
      }
      return
    }

    // Para ADMIN: necesitamos un endpoint diferente o cargar todos los departamentos primero
    if (permisos.rol === 'ADMIN') {
      // console.log('🔐 ADMIN: cargando todos los empleados')
      
      // Opción 1: Usar un endpoint específico para ADMIN que no requiera depa_id
      try {
        const response = await apiLocal.get('/empleados-activos/')
        empleados.value = response.data
        // console.log(`✅ ADMIN: Empleados cargados: ${empleados.value.length}`)
        return
      } catch (error) {
        // console.log('⚠️ ADMIN: Falló endpoint específico, intentando con departamentos...')
        // Continuar con la lógica normal
      }
    }

    // HOD y ADMIN - lógica normal con departamento
    const params = {
      usuario_rol: permisos.rol,
      usuario_empl_id: permisos.empl_id,
      usuario_depa_id: permisos.depa_id
    }

    // Para HOD: usar su departamento automáticamente
    if (permisos.soloVerSuDepartamento && permisos.depa_id) {
      params.depa_id = permisos.depa_id
    }
    
    // Para ADMIN: si no tenemos un departamento específico, usar uno por defecto o cargar todos
    if (permisos.rol === 'ADMIN' && !params.depa_id) {
      // console.log('⚠️ ADMIN sin depa_id específico, intentando cargar departamentos primero...')
      
      // Cargar departamentos para obtener uno por defecto
      const deptResponse = await apiLocal.get('/departamentos/', {
        params: {
          usuario_rol: 'ADMIN',
          usuario_depa_id: null
        }
      })
      
      if (deptResponse.data.length > 0) {
        params.depa_id = deptResponse.data[0].id
        // console.log(`✅ ADMIN: Usando departamento por defecto: ${params.depa_id}`)
      } else {
        console.error('❌ ADMIN: No hay departamentos disponibles')
        mostrarAlerta('Error', 'No se pudieron cargar los departamentos', 'error')
        return
      }
    }

    // console.log('📤 Parámetros para empleados:', params)
    
    const response = await apiLocal.get('/empleados-por-departamento/', { params })
    empleados.value = response.data

    // Auto-seleccionar para HOD si hay empleados
    if (permisos.soloVerSuDepartamento && empleados.value.length > 0 && !empleadoSeleccionado.value) {
      empleadoSeleccionado.value = empleados.value[0]
      // console.log('✅ HOD: Empleado auto-seleccionado')
    }
    
    // console.log(`✅ Empleados cargados: ${empleados.value.length}`)
    
  } catch (error) {
    console.error('❌ Error al cargar empleados:', error)
    console.error('📊 Detalles:', error.response?.data)
    
    // Manejo específico de errores
    if (error.response?.status === 422) {
      if (permisosUsuario.value.rol === 'ADMIN') {
        // console.log('🔄 ADMIN: Error 422, usando endpoint alternativo')
        // Intentar con endpoint que no requiera depa_id
        try {
          const response = await apiLocal.get('/empleados-activos/')
          empleados.value = response.data
          // console.log(`✅ ADMIN: Empleados cargados por endpoint alternativo: ${empleados.value.length}`)
          return
        } catch (fallbackError) {
          console.error('❌ ADMIN: También falló endpoint alternativo:', fallbackError)
        }
      }
    }
    
    mostrarAlerta('Error', 'No se pudieron cargar los empleados', 'error')
  } finally {
    cargandoEmpleados.value = false
  }
}

const generarPreview = async () => {
  if (!filtrosValidos.value) {
    mostrarAlerta('Faltan datos', 'Por favor, complete todos los filtros', 'warning')
    return
  }

  generandoPreview.value = true
  cargandoGlobal.value = true
  
  try {
    const [anio, mes] = mesSeleccionado.value.split('-')
    const fechaInicio = new Date(anio, mes - 1, 1)
    const fechaFin = new Date(anio, mes, 0)

    // ✅ Determinar empleado_id según permisos
    let empleado_id
    if (permisosUsuario.value.soloVerseASiMismo) {
      // USER: usar su propio ID
      empleado_id = permisosUsuario.value.empl_id
    } else {
      // HOD y ADMIN: usar empleado seleccionado
      empleado_id = empleadoSeleccionado.value.empl_id
    }

    const params = {
      empleado_id: empleado_id,
      fecha_inicio: fechaInicio.toISOString().split('T')[0],
      fecha_fin: fechaFin.toISOString().split('T')[0]
    }

    // console.log('🔐 Generando preview con permisos:', permisosUsuario.value)
    // console.log('📊 Parámetros enviados:', params)

    const response = await apiLocal.get('/preview-reporte/', { params })
    
    const datosProcesados = {
      ...response.data,
      datos_diarios: response.data.datos_diarios?.map(dia => ({
        ...dia,
        dia_semana: obtenerDiaSemana(dia.fecha)
      })) || []
    }
    
    datosPreview.value = datosProcesados
    
    let mensaje = `Reporte de `
    if (permisosUsuario.value.soloVerseASiMismo) {
      mensaje += 'sus datos generado correctamente.'
    } else {
      mensaje += `${empleadoSeleccionado.value.nombre_completo} generado correctamente.`
    }
    
    mostrarAlerta('¡Preview generado!', mensaje)
    
  } catch (error) {
    console.error('Error generando preview:', error)
    mostrarAlerta('Error', 'No se pudo generar el preview: ' + (error.response?.data?.detail || error.message), 'error')
  } finally {
    generandoPreview.value = false
    cargandoGlobal.value = false
  }
}

const exportarPDF = async () => {
  if (!datosPreview.value) return

  const confirmacion = await mostrarConfirmacion(
    'Generar PDF', 
    `¿Desea generar el reporte PDF${enviarCorreo.value ? ' y enviarlo por correo' : ''}?`
  )
  
  if (!confirmacion.isConfirmed) return

  generandoPDF.value = true
  cargandoGlobal.value = true
  
  try {
    const [anio, mes] = mesSeleccionado.value.split('-')
    const fechaInicio = new Date(anio, mes - 1, 1)
    const fechaFin = new Date(anio, mes, 0)

    // ✅ Determinar empleado_id según permisos
    let empleado_id
    if (permisosUsuario.value.soloVerseASiMismo) {
      empleado_id = permisosUsuario.value.empl_id
    } else {
      empleado_id = empleadoSeleccionado.value.empl_id
    }

    const params = {
      empleado_id: empleado_id,
      fecha_inicio: fechaInicio.toISOString().split('T')[0],
      fecha_fin: fechaFin.toISOString().split('T')[0],
      enviar_correo: enviarCorreo.value
    }

    // console.log('🔐 Exportando PDF con permisos:', permisosUsuario.value)
    // console.log('📊 Parámetros PDF:', params)

    const response = await apiLocal.get('/generar-reporte-pdf/', { 
      params,
      responseType: 'blob'
    })

    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    
    let nombreArchivo = `reporte_`
    if (permisosUsuario.value.soloVerseASiMismo) {
      nombreArchivo += `personal_${mesSeleccionado.value}.pdf`
    } else {
      nombreArchivo += `${empleadoSeleccionado.value.nombre_completo}_${mesSeleccionado.value}.pdf`
    }
    
    link.setAttribute('download', nombreArchivo)
    document.body.appendChild(link)
    link.click()
    link.remove()

    if (enviarCorreo.value) {
      mostrarAlerta('¡Éxito!', 'PDF generado y enviado por correo exitosamente')
    } else {
      mostrarAlerta('¡Éxito!', 'PDF generado exitosamente')
    }
    
  } catch (error) {
    console.error('Error generando PDF:', error)
    mostrarAlerta('Error', 'No se pudo generar el PDF: ' + (error.response?.data?.detail || error.message), 'error')
  } finally {
    generandoPDF.value = false
    cargandoGlobal.value = false
  }
}

const cerrarPreview = () => {
  datosPreview.value = null
  filtroDias.value = ''
}

const inicializarMes = () => {
  const hoy = new Date()
  const mes = hoy.getMonth() + 1
  const anio = hoy.getFullYear()
  mesSeleccionado.value = `${anio}-${mes.toString().padStart(2, '0')}`
}

// ✅ Watcher para auto-seleccionar empleado cuando cambian permisos
watch(permisosUsuario, (nuevosPermisos) => {
  // console.log('🔐 Permisos actualizados en asistencias:', nuevosPermisos)
  
  if (nuevosPermisos.soloVerseASiMismo) {
    // Recargar empleados para auto-seleccionar
    cargarEmpleados()
  }
}, { immediate: true })

onMounted(() => {
  inicializarMes()
  cargarEmpleados()
})
</script>

<style scoped>
/* Estilos se mantienen igual */
.custom-scrollbar::-webkit-scrollbar {
  width: 8px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: #f8fafc;
  border-radius: 4px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 4px;
  border: 2px solid #f8fafc;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background-color: #94a3b8;
}

.loader-spinner-small {
  width: 1rem;
  height: 1rem;
  border: 2px solid transparent;
  border-top-color: currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.loader-spinner-tiny {
  width: 0.75rem;
  height: 0.75rem;
  border: 2px solid transparent;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.loader-spinner {
  width: 2.5rem;
  height: 2.5rem;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

input[type="month"] {
  appearance: none;
  -webkit-appearance: none;
}

input:checked ~ .dot {
  transform: translateX(100%);
  background-color: #3b82f6;
}

input:checked ~ .block {
  background-color: #3b82f6;
}

.transition-all {
  transition: all 0.3s ease;
}

.container {
  max-width: 100%;
}
</style>