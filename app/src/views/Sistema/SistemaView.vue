<!-- src/views/Sistema/SistemaView.vue -->
<script>
    import { ref, reactive, computed, onMounted } from 'vue'
    import { useRouter, useRoute } from 'vue-router'
    import Swal from 'sweetalert2'
    import api from '@/services/apiLogin'
    import ControlFlash from '@/components/Talento/ControlFlash.vue'
    import AdminLayout from '@/components/layout/AdminLayout.vue'

    export default {
        name: 'SistemaView',
        components: {ControlFlash, AdminLayout},
        setup() {
            const router = useRouter()
            const route = useRoute()
            const userInfo = ref({})
            const isLoading = ref(false)
            const activeModal = ref('')

            const modalControlFlash = ref(false)
            const abrirControlFlash = () => { modalControlFlash.value = true}
            
            // Formulario para reportes individuales
            const formData = reactive({
            mes: '',
            desde: '',
            hasta: ''
            })

            // Formulario para reportes de jefes
            const jefeFormData = reactive({
            desde: '',
            hasta: ''
            })

            // ✅ COMPUTED PROPERTIES PARA ROLES
            const esAdmin = computed(() => {
            return userInfo.value.partida === 'SI' && userInfo.value.codigo_jde === 1666
            })

            const esJefe = computed(() => {
            return userInfo.value.roles?.includes(1001) || false
            })

            const roleBadgeClass = computed(() => {
            if (esAdmin.value) return 'bg-red-100 text-red-800'
            if (esJefe.value) return 'bg-indigo-100 text-indigo-800'
            return 'bg-blue-100 text-blue-800'
            })

            // Fechas mínimas y máximas
            const fechaMinAsistencia = computed(() => {
            if (userInfo.value.fechaIngreso) {
                return userInfo.value.fechaIngreso.substring(0, 7)
            }
            return '2020-01'
            })

            const fechaMaxAsistencia = computed(() => {
            const now = new Date()
            return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
            })

            const fechaMinRango = computed(() => {
            if (userInfo.value.fechaIngreso) {
                return userInfo.value.fechaIngreso
            }
            return '2020-01-01'
            })

            const fechaMaxRango = computed(() => {
            const now = new Date()
            return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
            })

            // Lógica para faltas
            const fechaMinFaltas = computed(() => {
            if (!userInfo.value.fechaIngreso) return '2022-01-01'
            
            const fechaIngreso = new Date(userInfo.value.fechaIngreso)
            const fechaInicioSistema = new Date('2022-01-01')
            
            if (fechaIngreso < fechaInicioSistema) {
                return '2022-01-01'
            }
            
            if (fechaIngreso >= fechaInicioSistema) {
                const primerDiaMes = new Date(fechaIngreso.getFullYear(), fechaIngreso.getMonth(), 1)
                return primerDiaMes.toISOString().split('T')[0]
            }
            
            return '2022-01-01'
            })

            const fechaHastaDefault = computed(() => {
            const now = new Date()
            return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
            })

            const fechaMaxFaltas = computed(() => {
            const now = new Date()
            return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
            })

            // ✅ DETECTAR SI HAY RUTAS HIJAS ACTIVAS
            const hasActiveChildRoute = computed(() => {
            // Mostrar contenido de reportes solo en el dashboard (ruta hija por defecto)
            return route.name !== 'SistemaDashboard'
            })

            // Configuración de modales
            const modalConfig = {
            timbres: {
                title: 'Timbres',
                icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
                color: 'bg-green-100',
                iconColor: 'text-green-600'
            },
            permisos: {
                title: 'Permisos',
                icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
                color: 'bg-yellow-100',
                iconColor: 'text-yellow-600'
            },
            atrasos: {
                title: 'Atrasos',
                icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
                color: 'bg-red-100',
                iconColor: 'text-red-600'
            },
            faltas: {
                title: 'Faltas',
                icon: 'M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636',
                color: 'bg-purple-100',
                iconColor: 'text-purple-600'
            }
            }

            const modalTitle = computed(() => modalConfig[activeModal.value]?.title || '')
            const modalIcon = computed(() => modalConfig[activeModal.value]?.icon || '')
            const modalColorClass = computed(() => modalConfig[activeModal.value]?.color || 'bg-gray-100')
            const modalIconColorClass = computed(() => modalConfig[activeModal.value]?.iconColor || 'text-gray-600')

            // Cargar información del usuario
            const loadUserInfo = () => {
            try {
                const userStr = localStorage.getItem('user')
                if (userStr) {
                const user = JSON.parse(userStr)
                
                const roles = user.roles || []
                
                userInfo.value = {
                    nombre: user.nombre || '',
                    apellido: user.apellido || '',
                    cargo: user.cargo || 'Sin cargo',
                    departamento: user.departamento || 'Sin departamento',
                    fechaIngreso: user.fecha_ingreso || null,
                    rol_sistema: user.rol_sistema || 'USER',
                    empl_id: user.empl_id,
                    cedula: user.cedula,
                    depa_id: user.depa_id,
                    partida: user.partida,
                    codigo_jde: user.codigo_jde,
                    roles: roles,
                    modulos: user.modulos || []
                }
                
                // console.log('✅ userInfo cargado:', userInfo.value)
                } else {
                router.push('/')
                }
            } catch (error) {
                // console.error('Error cargando usuario:', error)
                router.push('/')
            }
            }

            // Formatear fecha de ingreso
            const formatFechaIngreso = (fecha) => {
            if (!fecha) return 'No registrada'
            
            try {
                const [year, month, day] = fecha.split('-')
                const date = new Date(year, month - 1, day)
                
                return date.toLocaleDateString('es-EC', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
                })
            } catch (error) {
                return 'Fecha inválida'
            }
            }

            // Abrir modal
            const openModal = (tipo) => {
            activeModal.value = tipo
            formData.mes = ''
            formData.desde = ''
            formData.hasta = ''
            
            if (tipo === 'faltas') {
                formData.desde = fechaMinFaltas.value
                formData.hasta = fechaHastaDefault.value
            }
            }

            // Cerrar modal
            const closeModal = () => {
            activeModal.value = ''
            formData.mes = ''
            formData.desde = ''
            formData.hasta = ''
            }

            // Generar reporte individual
            const generarReporte = async () => {
            if (!userInfo.value.empl_id) {
                Swal.fire({
                title: 'Error',
                text: 'No se pudo identificar al usuario',
                icon: 'error'
                })
                return
            }

            isLoading.value = true

            try {
                let url = ''
                let fechaInicio = ''
                let fechaFin = ''

                switch (activeModal.value) {
                case 'asistencia':
                    if (!formData.mes) {
                    Swal.fire('Error', 'Debe seleccionar un mes', 'warning')
                    isLoading.value = false
                    return
                    }
                    const [year, month] = formData.mes.split('-')
                    const ultimoDia = new Date(year, month, 0).getDate()
                    fechaInicio = `${year}-${month}-01`
                    fechaFin = `${year}-${month}-${ultimoDia}`
                    url = '/api/v2/generar-reporte-pdf-individual/'
                    break

                case 'timbres':
                case 'permisos':
                
                
                case 'atrasos':
                  if (!formData.desde || !formData.hasta) {
                      Swal.fire('Error', 'Debe seleccionar ambas fechas', 'warning')
                      isLoading.value = false
                      return
                  }
                  fechaInicio = formData.desde
                  fechaFin = formData.hasta
                  url = '/api/v2/generar-reporte-atrasos-pdf-individual/'  // ← Cambiar a este endpoint
                  break


                case 'faltas':
                    if (!formData.desde || !formData.hasta) {
                    Swal.fire('Error', 'Debe seleccionar ambas fechas', 'warning')
                    isLoading.value = false
                    return
                    }
                    fechaInicio = formData.desde
                    fechaFin = formData.hasta
                    url = '/api/v2/reporte-faltas-pdf-individual/'
                    break
                }

                const params = new URLSearchParams({
                cedula: userInfo.value.cedula,
                fecha_inicio: fechaInicio,
                fecha_fin: fechaFin,
                tipo_reporte: 'trabajador'
                })

                const response = await api.get(`${url}?${params.toString()}`, {
                responseType: 'blob'
                })

                const blob = new Blob([response.data], { type: 'application/pdf' })
                const downloadUrl = window.URL.createObjectURL(blob)
                const link = document.createElement('a')
                link.href = downloadUrl
                
                const contentDisposition = response.headers['content-disposition']
                let filename = `${activeModal.value}_${userInfo.value.cedula}_${fechaInicio}_${fechaFin}.pdf`
                
                if (contentDisposition) {
                const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
                if (filenameMatch && filenameMatch[1]) {
                    filename = filenameMatch[1].replace(/['"]/g, '')
                }
                }
                
                link.setAttribute('download', filename)
                document.body.appendChild(link)
                link.click()
                link.remove()
                window.URL.revokeObjectURL(downloadUrl)

                Swal.fire({
                title: 'Reporte Generado',
                text: `El reporte de ${modalTitle.value} se ha generado correctamente`,
                icon: 'success',
                timer: 2000,
                showConfirmButton: false
                })

                closeModal()

            } catch (error) {
                if (error.response && error.response.data instanceof Blob) {
                const reader = new FileReader()
                reader.onload = () => {
                    try {
                    const errorData = JSON.parse(reader.result)
                    Swal.fire({
                        title: 'Error',
                        text: errorData.detail || 'No se pudo generar el reporte',
                        icon: 'error'
                    })
                    } catch (e) {
                    Swal.fire({
                        title: 'Error',
                        text: 'No se pudo generar el reporte',
                        icon: 'error'
                    })
                    }
                }
                reader.readAsText(error.response.data)
                } else {
                Swal.fire({
                    title: 'Error',
                    text: error.response?.data?.detail || 'No se pudo generar el reporte',
                    icon: 'error'
                })
                }
            } finally {
                isLoading.value = false
            }
            }

            // Generar reporte consolidado por departamento (solo para jefes y admins)
            const generarReporteDepartamento = async () => {
            if (!userInfo.value.depa_id) {
                Swal.fire({
                title: 'Error',
                text: 'No se pudo identificar el departamento del usuario',
                icon: 'error'
                })
                return
            }

            if (!jefeFormData.desde || !jefeFormData.hasta) {
                Swal.fire({
                title: 'Error',
                text: 'Debe seleccionar ambas fechas',
                icon: 'warning'
                })
                return
            }

            isLoading.value = true

            try {
                const url = '/api/v2/generar-reporte-departamento-pdf-individual/'
                
                const params = new URLSearchParams({
                depa_id: userInfo.value.depa_id,
                fecha_inicio: jefeFormData.desde,
                fecha_fin: jefeFormData.hasta
                })

                const response = await api.get(`${url}?${params.toString()}`, {
                responseType: 'blob'
                })

                const blob = new Blob([response.data], { type: 'application/pdf' })
                const downloadUrl = window.URL.createObjectURL(blob)
                const link = document.createElement('a')
                link.href = downloadUrl
                
                const contentDisposition = response.headers['content-disposition']
                let filename = `reporte_departamento_${userInfo.value.depa_id}_${jefeFormData.desde}_${jefeFormData.hasta}.pdf`
                
                if (contentDisposition) {
                const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
                if (filenameMatch && filenameMatch[1]) {
                    filename = filenameMatch[1].replace(/['"]/g, '')
                }
                }
                
                link.setAttribute('download', filename)
                document.body.appendChild(link)
                link.click()
                link.remove()
                window.URL.revokeObjectURL(downloadUrl)

                Swal.fire({
                title: 'Reporte Generado',
                text: 'El reporte consolidado del departamento se ha generado correctamente',
                icon: 'success',
                timer: 2000,
                showConfirmButton: false
                })

                jefeFormData.desde = ''
                jefeFormData.hasta = ''

            } catch (error) {
                if (error.response && error.response.data instanceof Blob) {
                const reader = new FileReader()
                reader.onload = () => {
                    try {
                    const errorData = JSON.parse(reader.result)
                    Swal.fire({
                        title: 'Error',
                        text: errorData.detail || 'No se pudo generar el reporte',
                        icon: 'error'
                    })
                    } catch (e) {
                    Swal.fire({
                        title: 'Error',
                        text: 'No se pudo generar el reporte',
                        icon: 'error'
                    })
                    }
                }
                reader.readAsText(error.response.data)
                } else {
                Swal.fire({
                    title: 'Error',
                    text: error.response?.data?.detail || 'No se pudo generar el reporte',
                    icon: 'error'
                })
                }
            } finally {
                isLoading.value = false
            }
            }

            // Cerrar sesión
            const logout = async () => {
            const result = await Swal.fire({
                title: '¿Cerrar sesión?',
                text: '¿Estás seguro que deseas salir?',
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'Sí, salir',
                cancelButtonText: 'Cancelar'
            })

            if (result.isConfirmed) {
                localStorage.removeItem('user')
                localStorage.removeItem('token')
                localStorage.removeItem('modulo_seleccionado')
                localStorage.removeItem('token_expiration')
                sessionStorage.clear()
                router.push('/')
            }
            }

            onMounted(() => {
            loadUserInfo()
            })

            return {
              userInfo,
              isLoading,
              activeModal,
              formData,
              jefeFormData,
              esJefe,
              esAdmin,
              roleBadgeClass,
              modalTitle,
              modalIcon,
              modalColorClass,
              modalIconColorClass,
              formatFechaIngreso,
              fechaMinAsistencia,
              fechaMaxAsistencia,
              fechaMinRango,
              fechaMaxRango,
              fechaMinFaltas,
              fechaHastaDefault,
              fechaMaxFaltas,
              openModal,
              closeModal,
              generarReporte,
              generarReporteDepartamento,
              logout,
              modalControlFlash,
              abrirControlFlash,
              hasActiveChildRoute
            }
        }
    }
</script>

<template>
  <AdminLayout>
    <div class="h-full flex flex-col">
      <!-- Page Header -->
      <div class="flex-shrink-0 mb-4 sm:mb-8">
        <div class="grid grid-cols-1 md:grid-cols-4 py-4">
          <!-- Logo o título -->
          <div class="flex justify-center items-start">
            <h1 class="text-xl py-1 font-bold text-gray-900">Sistema de Reportes</h1>
            <span class="ml-3 px-2.5 py-1 mt-1 rounded-md text-xs font-medium" :class="roleBadgeClass">
              {{ esAdmin ? 'Administrador' : esJefe ? 'Jefe Departamental' : (userInfo.rol_sistema || 'Usuario') }}
            </span>
          </div>

          <!-- Información del usuario -->
          <div class="text-center">
            <p class="text-sm font-semibold text-gray-900">{{ userInfo.nombre }} {{ userInfo.apellido }}</p>
            <p class="text-xs text-gray-500">{{ userInfo.cargo }} • {{ userInfo.departamento }}</p>
          </div>

          <!-- Fecha de ingreso -->
          <div class="text-center border-l border-gray-300 pl-6">
            <p class="text-xs text-gray-500">Fecha Ingreso</p>
            <p class="text-sm font-medium text-gray-900">{{ formatFechaIngreso(userInfo.fechaIngreso) }}</p>
          </div>

          <!-- Botón cerrar sesión -->
          <div class="flex justify-center items-center">
            <button
              @click="logout"
              class="sm:text-center md:float-right inline-flex items-center bg-red-100 p-2 border border-red-300 rounded-md text-indigo-500 font-semibold hover:text-white hover:bg-red-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg> Cerrar Sesión
            </button>
          </div>
        </div>
      </div>

      <!-- Content Area -->
      <div class="flex-1 min-h-0">
        <!-- SECCIÓN 1: REPORTES INDIVIDUALES (VISIBLE SOLO EN DASHBOARD) -->
        <div v-if="!hasActiveChildRoute" class="mb-8">
          <h2 class="text-xl font-semibold text-gray-800 mb-4 border-b border-gray-200 pb-2">📋 Reportes Individuales</h2>
          <p class="text-sm text-gray-600 mb-4">Reportes personales de asistencia, timbres, permisos, atrasos y faltas</p>

          <!-- Grid de opciones para empleados -->
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <!-- Asistencia -->
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-all duration-300 group">
            <div class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 items-center mb-6">    
              <div class="row-span-2 p-3 bg-blue-50 rounded-xl group-hover:bg-blue-600 transition-colors duration-300">
                <svg class="h-8 w-8 text-blue-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <h3 class="text-xl font-bold text-gray-900 leading-none">Asistencia</h3>
              <p class="text-sm text-gray-500 leading-tight">Descargar reporte de asistencia mensual</p>
            </div>
            <button
              @click="openModal('asistencia')"
              class="w-full inline-flex justify-center items-center gap-2 px-4 py-2.5 border border-transparent shadow-sm text-sm font-semibold rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg> Generar Reporte
            </button>
          </div>

          <!-- Timbres -->
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-all duration-300 group">
            <div class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 items-center mb-6">    
              <div class="row-span-2 p-3 bg-blue-50 rounded-xl group-hover:bg-blue-600 transition-colors duration-300">
                <svg class="h-8 w-8 text-blue-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>                    
              </div>
              <h3 class="text-xl font-bold text-gray-900 leading-none">Timbres</h3>
              <p class="text-sm text-gray-500 leading-tight">Descargar reporte de timbres por período</p>
            </div>
            <button
              @click="openModal('timbres')"
              class="w-full inline-flex justify-center items-center gap-2 px-4 py-2.5 border border-transparent shadow-sm text-sm font-bold rounded-lg border-purple-300 text-purple-700 bg-indigo-200 hover:bg-indigo-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg> Generar Reporte
            </button>
          </div>

          <!-- Permisos -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div class="flex items-center mb-4">
              <div class="p-2 bg-yellow-100 rounded-lg">
                <svg class="h-10 w-10 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 class="ml-3 text-xl font-medium text-gray-900">Permisos</h3>
            </div>
            <p class="text-sm text-gray-500 mb-4">Descargar reporte de permisos por período</p>
            <button
              @click="openModal('permisos')"
              class="w-full inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <svg class="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Generar Reporte
            </button>
          </div>

          <!-- Atrasos -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div class="flex items-center mb-4">
              <div class="p-2 bg-red-100 rounded-lg">
                <svg class="h-10 w-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 class="ml-3 text-xl font-medium text-gray-900">Atrasos</h3>
            </div>
            <p class="text-sm text-gray-500 mb-4">Descargar reporte de atrasos por período</p>
            <button
              @click="openModal('atrasos')"
              class="w-full inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <svg class="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Generar Reporte
            </button>
          </div>

          <!-- Faltas -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div class="flex items-center mb-4">
              <div class="p-2 bg-purple-100 rounded-lg">
                <svg class="h-10 w-10 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                </svg>
              </div>
              <h3 class="ml-3 text-xl font-medium text-gray-900">Faltas</h3>
            </div>
            <p class="text-sm text-gray-500 mb-4">Descargar reporte de faltas por período</p>
            <button
              @click="openModal('faltas')"
              class="w-full inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <svg class="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Generar Reporte
            </button>
          </div>
        </div>
      </div>

      <!-- SECCIÓN 2: PANEL DE JEFATURA (SOLO PARA JEFES Y ADMINS) -->
      <div v-if="esJefe || esAdmin" class="mt-12 pt-8 border-t-2 border-indigo-200">
        <div class="flex items-center mb-4">
          <div class="p-2 bg-indigo-100 rounded-lg mr-3">
            <svg class="h-8 w-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h2 class="text-2xl font-bold text-indigo-800">Panel de Jefatura</h2>
          <span class="ml-3 px-3 py-1 bg-indigo-100 text-indigo-800 text-xs font-semibold rounded-full">
            {{ esAdmin ? 'Administrador' : 'Jefe Departamental' }}
          </span>
        </div>
        
        <p class="text-sm text-gray-600 mb-6">
          Reportes consolidados de asistencia por departamento. Puede visualizar y descargar reportes de todos los empleados de su unidad.
        </p>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div class="bg-gradient-to-br from-indigo-50 to-white rounded-lg shadow-md border-2 border-indigo-200 p-6 hover:shadow-lg transition-shadow">
            <div class="flex items-center mb-4">
              <div class="p-3 bg-indigo-600 rounded-lg">
                <svg class="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 class="ml-3 text-xl font-semibold text-gray-900">Atrasos / Salidas Antes</h3>
            </div>
            <p class="text-sm text-gray-600 mb-4">
              Reporte consolidado de Atrasos y Salidas Anticipadas de todos los empleados del departamento
            </p>
            
            <div class="space-y-3 mb-4">
              <div>
                <label class="block text-xs font-medium text-gray-700 text-left">Fecha Desde</label>
                <input
                  type="date"
                  v-model="jefeFormData.desde"
                  class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  :max="jefeFormData.hasta"
                />
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-700 text-left">Fecha Hasta</label>
                <input
                  type="date"
                  v-model="jefeFormData.hasta"
                  class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  :min="jefeFormData.desde"
                />
              </div>
            </div>

            <button
              @click="generarReporteDepartamento"
              :disabled="!jefeFormData.desde || !jefeFormData.hasta || isLoading"
              class="w-full inline-flex justify-center items-center px-4 py-3 bg-indigo-600 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200"
            >
              <svg v-if="isLoading" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ isLoading ? 'Generando...' : 'Generar Reporte Consolidado' }}
            </button>
          </div>
        </div>
      </div>

      <!-- SECCIÓN 3: PANEL DE ADMINISTRACIÓN (SOLO PARA ADMINISTRADORES) -->
      <div v-if="esAdmin" class="mt-12 pt-8 border-t-2 border-red-200">
        <div class="flex items-center mb-4">
          <div class="p-2 bg-red-100 rounded-lg mr-3">
            <svg class="h-8 w-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <h2 class="text-2xl font-bold text-red-800">Panel de Administración</h2>
          <span class="ml-3 px-3 py-1 bg-red-100 text-red-800 text-xs font-semibold rounded-full">
            Administrador
          </span>
        </div>
        
        <p class="text-sm text-gray-600 mb-6">
          Gestión de usuarios, módulos y control de asistencia flash del sistema.
        </p>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <!-- Gestión de Usuarios -->
          <div class="bg-white rounded-lg shadow-md border border-red-200 p-6 hover:shadow-lg transition-shadow">
            <div class="flex items-center mb-4">
              <div class="p-3 bg-red-500 rounded-lg">
                <svg class="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <h3 class="ml-3 text-xl font-semibold text-gray-900">Usuarios</h3>
            </div>
            <p class="text-sm text-gray-600 mb-4">
              Gestión de usuarios, roles y permisos del sistema
            </p>
            <router-link
              to="/sistema/usuarios"
              class="w-full inline-flex justify-center items-center px-4 py-3 bg-red-600 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200"
            >
              Administrar Usuarios
            </router-link>
          </div>

          <!-- Gestión de Módulos -->
          <div class="bg-white rounded-lg shadow-md border border-red-200 p-6 hover:shadow-lg transition-shadow">
            <div class="flex items-center mb-4">
              <div class="p-3 bg-red-500 rounded-lg">
                <svg class="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </div>
              <h3 class="ml-3 text-xl font-semibold text-gray-900">Módulos</h3>
            </div>
            <p class="text-sm text-gray-600 mb-4">
              Configuración de módulos y permisos por rol
            </p>
            <router-link
              to="/sistema/modulos"
              class="w-full inline-flex justify-center items-center px-4 py-3 bg-red-600 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200"
            >
              Configurar Módulos
            </router-link>
          </div>

          <!-- Control Flash -->
      





          <div class="bg-white rounded-lg shadow-md border border-blue-200 p-6 hover:shadow-lg transition-shadow">
            <div class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 items-center mb-6">    
              <div class="row-span-2 p-3 bg-blue-500 rounded-xl group-hover:bg-blue-600 transition-colors duration-300">
                <svg class="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>                   
              </div>
              <h3 class="text-xl font-bold text-gray-900 leading-none">Control Flash</h3>
              <p class="text-sm text-gray-500 leading-tight">Generar controles sorpresa de asistencia por departamentos</p>
            </div>                       
            <button
              @click="abrirControlFlash"
              class="w-full inline-flex justify-center items-center px-4 py-3 bg-blue-500 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200">
              <svg class="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg> Abrir Control Flash
            </button>
          </div>
        </div>
      </div>

      <!-- Modales de reportes -->
      <!-- Modal Asistencia -->
      <div v-if="activeModal === 'asistencia'" class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="closeModal"></div>
        <div class="fixed inset-0 z-10 overflow-y-auto">
          <div class="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
            <div class="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg">
              <div class="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                <div class="sm:flex sm:items-start">
                  <div class="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 sm:mx-0 sm:h-10 sm:w-10">
                    <svg class="h-10 w-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <div class="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
                    <h3 class="text-xl font-semibold leading-6 text-gray-900">Reporte de Asistencia</h3>
                    <div class="mt-4">
                      <label class="block text-sm font-medium text-gray-700 text-left">Seleccionar Mes</label>
                      <input
                        type="month"
                        v-model="formData.mes"
                        class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        :min="fechaMinAsistencia"
                        :max="fechaMaxAsistencia"
                      />
                      <p class="mt-1 text-xs text-gray-500 text-left">Seleccione el mes para generar el reporte de asistencia</p>
                    </div>
                  </div>
                </div>
              </div>
              <div class="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
                <button
                  type="button"
                  @click="generarReporte"
                  :disabled="!formData.mes || isLoading"
                  class="inline-flex w-full justify-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 sm:ml-3 sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg v-if="isLoading" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {{ isLoading ? 'Generando...' : 'Generar PDF' }}
                </button>
                <button
                  type="button"
                  @click="closeModal"
                  class="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal para Timbres, Permisos, Atrasos, Faltas -->
      <div v-if="['timbres', 'permisos', 'atrasos', 'faltas'].includes(activeModal)" class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="closeModal"></div>
        <div class="fixed inset-0 z-10 overflow-y-auto">
          <div class="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
            <div class="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg">
              <div class="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                <div class="sm:flex sm:items-start">
                  <div class="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full" :class="modalColorClass">
                    <svg class="h-6 w-6" :class="modalIconColorClass" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="modalIcon" />
                    </svg>
                  </div>
                  <div class="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
                    <h3 class="text-lg font-semibold leading-6 text-gray-900">Reporte de {{ modalTitle }}</h3>
                    <div class="mt-4 space-y-4">
                      <div>
                        <label class="block text-md font-medium text-gray-700 text-left">Desde</label>
                        <input
                          type="date"
                          v-model="formData.desde"
                          class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-md"
                          :max="formData.hasta"
                          :min="fechaMinFaltas"
                        />
                        <p v-if="activeModal === 'faltas' && userInfo.fechaIngreso" class="mt-1 text-xs text-purple-600 text-left">
                          📅 
                          <span v-if="new Date(userInfo.fechaIngreso) < new Date('2022-01-01')">
                            <strong>Empleado ingresó antes de 2022</strong> → Fecha desde = 01-01-2022
                          </span>
                          <span v-else>
                            <strong>Ingresó en {{ new Date(userInfo.fechaIngreso).toLocaleDateString('es-EC', { month: 'long', year: 'numeric' }) }}</strong> → 
                            Reporte Desde ({{ formatFechaIngreso(formData.desde) }})
                          </span>
                        </p>
                      </div>
                      <div>
                        <label class="block text-md font-medium text-gray-700 text-left">Hasta</label>
                        <input
                          type="date"
                          v-model="formData.hasta"
                          class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-md"
                          :min="formData.desde"
                          :max="fechaMaxFaltas"
                        />
                      </div>
                      <p class="text-xs text-gray-500 text-left">
                        {{ activeModal === 'faltas' 
                          ? 'Seleccione el rango de fechas para generar el reporte de faltas' 
                          : 'Seleccione el rango de fechas para generar el reporte' 
                        }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div class="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
                <button
                  type="button"
                  @click="generarReporte"
                  :disabled="!formData.desde || !formData.hasta || isLoading"
                  class="inline-flex w-full justify-center rounded-md bg-blue-600 px-3 py-2 text-md font-semibold text-white shadow-sm hover:bg-blue-500 sm:ml-3 sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg v-if="isLoading" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {{ isLoading ? 'Generando...' : 'Generar PDF' }}
                </button>
                <button
                  type="button"
                  @click="closeModal"
                  class="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-md font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

        <!-- Router View for nested routes -->
        <router-view />
      </div>
    </div>

    <!-- Modal de Control Flash -->
    <ControlFlash
      v-if="modalControlFlash"
      :visible="modalControlFlash"
      @close="modalControlFlash = false"
    />
  </AdminLayout>
</template>

