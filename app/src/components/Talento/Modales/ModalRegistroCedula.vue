<!-- src/components/Talento/Modales/ModalRegistroCedula.vue -->
<template>
  <div v-if="visible" class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
    <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="cerrar"></div>
    
    <div class="fixed inset-0 z-10 overflow-y-auto">
      <div class="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
        <div class="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-md">
          <div class="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 sm:mx-0 sm:h-10 sm:w-10">
                <svg class="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div class="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
                <div class="flex justify-between items-center">
                  <h3 class="text-lg font-semibold leading-6 text-gray-900">
                    Validar Asistencia
                  </h3>
                  <button @click="cerrar" class="text-gray-400 hover:text-gray-500">
                    <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                
                <div class="mt-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 text-left">
                      Número de Cédula
                    </label>
                    <input
                      type="number"
                      v-model="cedula"
                      autofocus
                      class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      placeholder="Ingrese la cédula del empleado"
                      @keyup.enter="validarCedula"
                    />
                  </div>
                  
                  <div v-if="mensajeError" class="mt-3 rounded-md bg-red-50 p-3">
                    <div class="flex">
                      <div class="flex-shrink-0">
                        <svg class="h-5 w-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div class="ml-3">
                        <p class="text-sm text-red-700">{{ mensajeError }}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div v-if="mensajeExito" class="mt-3 rounded-md bg-green-50 p-3">
                    <div class="flex">
                      <div class="flex-shrink-0">
                        <svg class="h-5 w-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div class="ml-3">
                        <p class="text-sm text-green-700">{{ mensajeExito }}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
            <button
              type="button"
              @click="validarCedula"
              :disabled="!cedula || cargando"
              class="inline-flex w-full justify-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 sm:ml-3 sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg v-if="cargando" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ cargando ? 'Validando...' : 'Validar' }}
            </button>
            <button
              type="button"
              @click="cerrar"
              class="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<!-- src/components/Talento/Modales/ModalRegistroCedula.vue -->
<script>
import api from '@/services/apiLogin'
import sqliteApi from '@/services/sqliteApi'
import Swal from 'sweetalert2'

export default {
  name: 'ModalRegistroCedula',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    idControl: {
      type: Number,
      required: true
    },
    empleado: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      cedula: '',
      cargando: false,
      mensajeError: '',
      mensajeExito: '',
      usuarioActual: null
    }
  },
  mounted() {
    this.cargarUsuarioActual()
  },
  watch: {
    visible(val) {
      if (!val) {
        this.resetForm()
      } else if (this.empleado) {
        this.cedula = this.empleado.cedula_empleado
      }
    }
  },
  methods: {
    cargarUsuarioActual() {
      try {
        const userStr = localStorage.getItem('user')
        if (userStr) {
          const user = JSON.parse(userStr)
          this.usuarioActual = {
            id: user.empl_id,
            nombres: `${user.nombre} ${user.apellido}`,
            cedula: user.cedula
          }
        }
      } catch (error) {
        console.error('Error cargando usuario:', error)
      }
    },
    
    async buscarEmpleadoPorCedula(cedula) {
      try {
        console.log('🔍 Buscando empleado con cédula:', cedula)
        // Asegurarse de que la URL no tenga doble slash
        const url = `/api/v2/empleados/por-cedula/${cedula}`
        console.log('🌐 URL:', url)
        
        const response = await api.get(url)
        console.log('📡 Respuesta completa:', response)
        console.log('📡 Datos del empleado:', response.data)
        
        if (response.data) {
          return response.data
        }
        return null
      } catch (error) {
        console.error('❌ Error al buscar empleado:')
        console.error('  - Status:', error.response?.status)
        console.error('  - Data:', error.response?.data)
        console.error('  - Message:', error.message)
        
        if (error.response?.status === 404) {
          this.mensajeError = `Cédula ${cedula} no encontrada en el sistema`
        } else {
          this.mensajeError = error.response?.data?.detail || 'Error al buscar empleado'
        }
        return null
      }
    },
    
    // async validarCedula() {
    //   if (!this.cedula || this.cedula.length < 10) {
    //     this.mensajeError = 'Ingrese una cédula válida (10 dígitos)'
    //     return
    //   }
      
    //   this.cargando = true
    //   this.mensajeError = ''
    //   this.mensajeExito = ''
      
    //   try {
    //     // 1. Verificar si el empleado ya está registrado en este control
    //     const yaRegistrado = await sqliteApi.verificarEmpleadoRegistrado(
    //       this.idControl,
    //       this.cedula
    //     )
        
    //     if (yaRegistrado && yaRegistrado.estado_empleado === 'PRESENTE') {
    //       this.mensajeError = 'Usuario ya registrado en el control'
    //       this.cargando = false
    //       return
    //     }
        
    //     // 2. Buscar empleado en PostgreSQL
    //     const empleadoData = await this.buscarEmpleadoPorCedula(this.cedula)
        
    //     if (!empleadoData) {
    //       // El mensaje de error ya se estableció en buscarEmpleadoPorCedula
    //       this.cargando = false
    //       return
    //     }
        
    //     console.log('✅ Empleado encontrado:', empleadoData)
        
    //     // 3. Verificar si el empleado está en el control actual
    //     const detalleControl = await sqliteApi.buscarEmpleadoEnControl(
    //       this.idControl,
    //       empleadoData.cedula
    //     )
        
    //     const horaActual = new Date().toLocaleTimeString()
        
    //     if (detalleControl) {
    //       // Empleado está en el horario del control
    //       if (detalleControl.estado_empleado === 'PRESENTE') {
    //         this.mensajeError = 'Usuario ya registrado en el control'
    //         this.cargando = false
    //         return
    //       }
          
    //       // Actualizar registro existente
    //       await sqliteApi.actualizarRegistroControl({
    //         id: detalleControl.id,
    //         id_control: this.idControl,
    //         cedula_empleado: this.cedula,
    //         // hora_control: horaActual,
    //         estado_empleado: 'PRESENTE',
    //         controlador_id: this.usuarioActual.id,
    //         controlador_nombre: this.usuarioActual.nombres,
    //         comentarios: null
    //       })
          
    //       this.mensajeExito = `Asistencia registrada para ${empleadoData.nombre} ${empleadoData.apellido}`
    //       Swal.fire({
    //         title: 'Éxito',
    //         text: this.mensajeExito,
    //         icon: 'success',
    //         timer: 2000,
    //         showConfirmButton: false
    //       })
    //       this.$emit('registro-completado')
    //       this.cerrar()
    //     } else {
    //       // Empleado no está en el horario del control
    //       const result = await Swal.fire({
    //         title: 'Empleado fuera de horario',
    //         html: `
    //           <div class="text-left">
    //             <p>Este empleado no está en el horario programado para este control.</p>
    //             <p class="text-sm text-gray-500 mt-2">
    //               Empleado: <strong>${empleadoData.nombre} ${empleadoData.apellido}</strong><br>
    //               Departamento: ${empleadoData.departamento_nombre}
    //             </p>
    //             <p class="text-sm text-red-500 mt-2">¿Desea registrarlo igualmente?</p>
    //           </div>
    //         `,
    //         icon: 'warning',
    //         showCancelButton: true,
    //         confirmButtonText: 'Sí, registrar',
    //         cancelButtonText: 'No'
    //       })
          
    //       if (result.isConfirmed) {
    //         await this.crearRegistroFueraHorario(empleadoData, horaActual)
    //         this.mensajeExito = `Empleado registrado fuera de horario: ${empleadoData.nombre} ${empleadoData.apellido}`
    //         Swal.fire({
    //           title: 'Registrado',
    //           text: this.mensajeExito,
    //           icon: 'success',
    //           timer: 2000,
    //           showConfirmButton: false
    //         })
    //         this.$emit('registro-completado')
    //         this.cerrar()
    //       }
    //     }
    //   } catch (error) {
    //     console.error('❌ Error al validar cédula:', error)
    //     this.mensajeError = 'Error al procesar la solicitud'
    //   } finally {
    //     this.cargando = false
    //   }
    // },





    async validarCedula() {
      if (!this.cedula || this.cedula.length < 10) {
        Swal.fire({
          title: '⚠️ Cédula inválida',
          text: 'Ingrese una cédula válida (10 dígitos)',
          icon: 'warning',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 2000,
          timerProgressBar: true
        })
        return
      }
      
      this.cargando = true
      this.mensajeError = ''
      this.mensajeExito = ''
      
      const toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true
      })
      
      toast.fire({
        icon: 'info',
        title: 'Validando cédula...'
      })
      
      try {
        const yaRegistrado = await sqliteApi.verificarEmpleadoRegistrado(
          this.idControl,
          this.cedula
        )
        
        if (yaRegistrado && yaRegistrado.estado_empleado === 'PRESENTE') {
          Swal.fire({
            title: '⚠️ Empleado ya registrado',
            text: 'Este empleado ya ha registrado su asistencia en este control',
            icon: 'warning',
            confirmButtonText: 'Aceptar'
          })
          this.cargando = false
          return
        }
        
        const empleadoData = await this.buscarEmpleadoPorCedula(this.cedula)
        
        if (!empleadoData) {
          this.cargando = false
          return
        }
        
        const detalleControl = await sqliteApi.buscarEmpleadoEnControl(
          this.idControl,
          empleadoData.cedula
        )
        
        const horaActual = new Date().toLocaleTimeString()
        
        if (detalleControl) {
          if (detalleControl.estado_empleado === 'PRESENTE') {
            Swal.fire({
              title: '⚠️ Ya registrado',
              text: 'Este empleado ya ha registrado su asistencia',
              icon: 'warning',
              confirmButtonText: 'Aceptar'
            })
            this.cargando = false
            return
          }
          
          const confirmResult = await Swal.fire({
            title: '✅ Confirmar Registro',
            html: `
              <div class="text-left">
                <p><strong>Empleado:</strong> ${empleadoData.nombre} ${empleadoData.apellido}</p>
                <p><strong>Departamento:</strong> ${empleadoData.departamento_nombre}</p>
                <p><strong>Horario:</strong> ${detalleControl.codigo_horario || 'No especificado'}</p>
                <p><strong>Hora de registro:</strong> ${horaActual}</p>
                <hr class="my-3">
                <p class="text-sm text-green-600">¿Desea registrar la asistencia de este empleado?</p>
              </div>
            `,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: '✅ Registrar',
            cancelButtonText: '❌ Cancelar',
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33'
          })
          
          if (!confirmResult.isConfirmed) {
            this.cargando = false
            return
          }
          
          await sqliteApi.actualizarRegistroControl({
            id: detalleControl.id,
            id_control: this.idControl,
            cedula_empleado: this.cedula,
            estado_empleado: 'PRESENTE',
            controlador_id: this.usuarioActual.id,
            controlador_nombre: this.usuarioActual.nombres,
            comentarios: null
          })
          
          Swal.fire({
            title: '✅ Asistencia Registrada',
            html: `
              <div class="text-center">
                <p>${empleadoData.nombre} ${empleadoData.apellido}</p>
                <p class="text-sm text-green-600 mt-2">Hora: ${horaActual}</p>
              </div>
            `,
            icon: 'success',
            timer: 2000,
            showConfirmButton: false,
            timerProgressBar: true
          })
          
          this.$emit('registro-completado')
          this.cerrar()
        } else {
          const confirmResult = await Swal.fire({
            title: '⚠️ Empleado fuera de horario',
            html: `
              <div class="text-left">
                <p>Este empleado no está en el horario programado para este control.</p>
                <p class="text-sm text-gray-500 mt-2">
                  <strong>Empleado:</strong> ${empleadoData.nombre} ${empleadoData.apellido}<br>
                  <strong>Departamento:</strong> ${empleadoData.departamento_nombre}
                </p>
                <p class="text-sm text-orange-500 mt-2">
                  ⚠️ El registro se guardará como "FUERA DE HORARIO"
                </p>
                <p class="text-sm text-red-500 mt-2">¿Desea registrar igualmente?</p>
              </div>
            `,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: '✅ Sí, registrar fuera de horario',
            cancelButtonText: '❌ No registrar',
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6'
          })
          
          if (confirmResult.isConfirmed) {
            await this.crearRegistroFueraHorario(empleadoData, horaActual)
            
            Swal.fire({
              title: '✅ Registro Exitoso',
              html: `
                <div class="text-center">
                  <p>${empleadoData.nombre} ${empleadoData.apellido}</p>
                  <p class="text-sm text-orange-500 mt-2">Registrado FUERA DE HORARIO</p>
                  <p class="text-xs text-gray-500 mt-1">Hora: ${horaActual}</p>
                </div>
              `,
              icon: 'success',
              timer: 2500,
              showConfirmButton: false,
              timerProgressBar: true
            })
            
            this.$emit('registro-completado')
            this.cerrar()
          }
        }
      } catch (error) {
        console.error('Error al validar cédula:', error)
        Swal.fire({
          title: '❌ Error',
          text: 'Error al procesar la solicitud. Intente nuevamente.',
          icon: 'error',
          confirmButtonText: 'Aceptar'
        })
      } finally {
        this.cargando = false
      }
    },



    
    async crearRegistroFueraHorario(empleadoData, horaActual) {
      try {
        const detalles = await sqliteApi.obtenerDetallesPorControl(this.idControl)
        const maxOrden = detalles.length > 0 ? Math.max(...detalles.map(d => d.orden)) : 0
        
        const nuevoRegistro = {
          id_control: this.idControl,
          orden: maxOrden + 1,
          codigo_empleado: empleadoData.codigo_empleado || '',
          cedula_empleado: empleadoData.cedula,
          nombres_empleado: `${empleadoData.apellido} ${empleadoData.nombre}`,
          cargo_empleado: empleadoData.cargo_nombre || '',
          departamento_empleado: empleadoData.departamento_nombre,
          fecha_control: new Date().toISOString().split('T')[0],
          hora_control: horaActual,
          codigo_horario: null,
          desde: null,
          hasta: null,
          estado_empleado: 'PRESENTE',
          controlador_id: this.usuarioActual.id,
          controlador_nombre: this.usuarioActual.nombres,
          comentarios: 'EMPLEADO SIN HORARIO - Registrado fuera del control programado'
        }
        
        await sqliteApi.crearDetallesControl([nuevoRegistro])
      } catch (error) {
        console.error('Error al crear registro fuera de horario:', error)
        throw error
      }
    },
    
    resetForm() {
      this.cedula = ''
      this.mensajeError = ''
      this.mensajeExito = ''
    },
    
    cerrar() {
      this.$emit('close')
    }
  }
}
</script>


