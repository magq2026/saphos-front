<!-- src/components/Talento/Modales/ModalCrearControl.vue -->
<template>
  <div v-if="dialogVisible" class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
    <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="cerrar"></div>
    
    <div class="fixed inset-0 z-10 overflow-y-auto">
      <div class="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
        <div class="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg">
          <div class="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 sm:mx-0 sm:h-10 sm:w-10">
                <svg class="h-6 w-6 text-blue-600 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div class="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
                <h3 class="text-lg font-semibold leading-6 text-gray-900">
                  Generar Control Flash
                </h3>
                <div class="mt-4">
                  <label class="block text-sm font-medium text-gray-700 text-left mb-2">
                    Seleccione los departamentos a controlar:
                  </label>
                  <div v-if="cargandoDepartamentos" class="text-center py-8">
                    <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <p class="text-sm text-gray-500 mt-2">Cargando departamentos...</p>
                  </div>
                  <div v-else-if="departamentos.length === 0" class="text-center py-8 text-gray-500">
                    <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    <p>No hay departamentos disponibles</p>
                  </div>
                  <div v-else class="departamentos-container max-h-96 overflow-y-auto border border-gray-300 rounded-lg p-3">
                    <div class="flex flex-wrap gap-2">
                      <button
                        v-for="depto in departamentos"
                        :key="depto.id"
                        @click="toggleDepartamento(depto.id)"
                        :class="[
                          'px-3 py-2 rounded-full text-sm font-medium transition-all duration-200 transform hover:scale-105',
                          departamentosSeleccionados.includes(depto.id)
                            ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        ]"
                      >
                        {{ depto.nombre }}
                        <span v-if="departamentosSeleccionados.includes(depto.id)" class="ml-1">✓</span>
                      </button>
                    </div>
                  </div>
                  <div class="mt-2 text-xs text-gray-500">
                    Seleccionados: <strong>{{ departamentosSeleccionados.length }}</strong> departamento(s)
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
            <button
              type="button"
              @click="crearControl"
              :disabled="departamentosSeleccionados.length === 0 || cargando"
              class="inline-flex w-full justify-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 sm:ml-3 sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              <svg v-if="cargando" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ cargando ? 'Creando...' : 'Confirmar Crear Control' }}
            </button>
            <button
              type="button"
              @click="cerrar"
              class="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto transition-all duration-200"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from '@/services/apiLogin'
import { departamentosAPI } from '@/services/apiLocal2'
import sqliteApi from '@/services/sqliteApi'
import Swal from 'sweetalert2'

export default {
  name: 'ModalCrearControl',
  props: {
    value: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      departamentos: [],
      departamentosSeleccionados: [],
      cargando: false,
      cargandoDepartamentos: false,
      cargandoPersonal: false,
      usuarioActual: null,
      usuarioInfo: null
    }
  },
  computed: {
    dialogVisible: {
      get() {
        return this.value
      },
      set(val) {
        this.$emit('input', val)
      }
    }
  },
  mounted() {
    this.cargarUsuarioActual()
  },
  watch: {
    dialogVisible(val) {
      if (val) {
        this.cargarDepartamentos()
      } else {
        this.resetForm()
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
            cedula: user.cedula,
            partida: user.partida,
            codigo_jde: user.codigo_jde,
            depa_id: user.depa_id,
            rol_sistema: user.rol_sistema
          }
          
          this.usuarioInfo = {
            codigo_jde: user.codigo_jde,
            depa_id: user.depa_id,
            rol_sistema: user.rol_sistema
          }
          
          // console.log('👤 Usuario cargado:', this.usuarioInfo)
        }
      } catch (error) {
        // console.error('Error cargando usuario:', error)
      }
    },
    
    async cargarDepartamentos() {
      this.cargandoDepartamentos = true
      this.departamentos = []
      
      const toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true
      })
      
      try {
        const codigoJde = this.usuarioActual?.codigo_jde
        const depaId = this.usuarioActual?.depa_id
        
        let rol = 'USER'
        if (codigoJde === 1666) {
          rol = 'ADMIN'
        } else if (codigoJde === 1000) {
          rol = 'SHOD'
        } else if (codigoJde === 1001) {
          rol = 'HOD'
        }
        
        let response
        
        if (rol === 'ADMIN') {
          response = await departamentosAPI.getDepartamentos({
            usuario_rol: 'ADMIN',
            usuario_depa_id: depaId,
            todos: true
          })
        } else if (rol === 'SHOD') {
          response = await departamentosAPI.getDepartamentosHijos(depaId)
        } else if (rol === 'HOD') {
          response = await departamentosAPI.getDepartamentosPorRol('HOD', depaId)
        } else {
          response = { data: [] }
        }
        
        if (response && response.data) {
          this.departamentos = response.data.map(depto => ({
            id: depto.depa_id || depto.id,
            nombre: depto.descripcion || depto.nombre
          }))
          
          if (rol === 'HOD' && this.departamentos.length === 1) {
            this.departamentosSeleccionados = [this.departamentos[0].id]
          }
          
          toast.fire({
            icon: 'success',
            title: `${this.departamentos.length} departamentos cargados`
          })
        }
        
      } catch (error) {
        // console.error('Error al cargar departamentos:', error)
        
        try {
          const fallbackResponse = await api.get('/api/v2/departamentos-individual/', {
            params: { todos: true }
          })
          if (fallbackResponse && fallbackResponse.data) {
            this.departamentos = fallbackResponse.data.map(depto => ({
              id: depto.depa_id || depto.id,
              nombre: depto.descripcion || depto.nombre
            }))
          }
        } catch (fallbackError) {
          // console.error('Fallback también falló:', fallbackError)
        }
        
        Swal.fire({
          title: 'Advertencia',
          text: 'No se pudieron cargar los departamentos. Verifique su conexión.',
          icon: 'warning',
          confirmButtonText: 'Aceptar'
        })
      } finally {
        this.cargandoDepartamentos = false
      }
    },
    
    toggleDepartamento(id) {
      const index = this.departamentosSeleccionados.indexOf(id)
      if (index === -1) {
        this.departamentosSeleccionados.push(id)
      } else {
        this.departamentosSeleccionados.splice(index, 1)
      }
    },
    
    async obtenerPersonalConHorario(departamentosIds, fecha) {
      try {
        const response = await api.post('/api/control-flash/personal-con-horario/', {
          departamentos: departamentosIds,
          fecha: fecha
        })
        
        if (response.data && response.data.success) {
          return response.data.empleados_con_horario || []
        }
        
        return []
        
      } catch (error) {
        // console.error('Error al obtener personal con horario:', error)
        return []
      }
    },
    
    async crearControl() {
      if (this.departamentosSeleccionados.length === 0) {
        Swal.fire({
          title: 'Error',
          text: 'Debe seleccionar al menos un departamento',
          icon: 'warning',
          confirmButtonText: 'Aceptar'
        })
        return
      }
      
      this.cargando = true
      
      try {
        const fechaActual = new Date().toISOString().split('T')[0]
        
        const deptosSeleccionados = this.departamentos.filter(d => 
          this.departamentosSeleccionados.includes(d.id)
        )
        
        const personalConHorario = await this.obtenerPersonalConHorario(
          this.departamentosSeleccionados,
          fechaActual
        )
        
        if (personalConHorario.length === 0) {
          Swal.fire({
            title: 'Advertencia',
            text: 'No se encontró personal con horario para los departamentos seleccionados en la fecha actual.',
            icon: 'warning',
            confirmButtonText: 'Aceptar'
          })
          this.cargando = false
          return
        }
        
        const deptosNombres = deptosSeleccionados.map(d => d.nombre).join(', ')
        const confirmResult = await Swal.fire({
          title: 'Confirmar Control Flash',
          html: `
            <div class="text-left">
              <p><strong>📋 Resumen del Control</strong></p>
              <p>📌 Departamentos: <strong>${deptosNombres}</strong></p>
              <p>📅 Fecha: <strong>${fechaActual}</strong></p>
              <p>👥 Empleados a controlar: <strong>${personalConHorario.length}</strong></p>
              <hr class="my-3">
              <p class="text-sm text-gray-500">¿Desea continuar con la creación del control?</p>
            </div>
          `,
          icon: 'question',
          showCancelButton: true,
          confirmButtonText: '✅ Sí, crear control',
          cancelButtonText: '❌ Cancelar',
          confirmButtonColor: '#3085d6',
          cancelButtonColor: '#d33'
        })
        
        if (!confirmResult.isConfirmed) {
          this.cargando = false
          return
        }
        
        const response = await api.post('/api/control-flash/crear', {
          creado_por_id: this.usuarioActual.id,
          creado_por_nombre: this.usuarioActual.nombres,
          departamentos: deptosSeleccionados,
          personal_con_horario: personalConHorario
        })
        
        if (response.data && response.data.success) {
          Swal.fire({
            title: '✅ Control Creado',
            html: `
              <div class="text-center">
                <p>Control flash creado exitosamente</p>
                <p class="text-sm text-green-600 mt-2">
                  📊 ${personalConHorario.length} empleados registrados
                </p>
              </div>
            `,
            icon: 'success',
            timer: 2500,
            showConfirmButton: false,
            timerProgressBar: true
          })
          this.$emit('control-creado')
          this.cerrar()
        } else {
          throw new Error(response.data?.message || 'Error al crear control')
        }
        
      } catch (error) {
        // console.error('Error al crear control:', error)
        Swal.fire({
          title: '❌ Error',
          text: error.response?.data?.detail || error.message || 'Error al crear el control flash',
          icon: 'error',
          confirmButtonText: 'Aceptar'
        })
      } finally {
        this.cargando = false
      }
    },
    
    resetForm() {
      this.departamentosSeleccionados = []
    },
    
    cerrar() {
      this.dialogVisible = false
    }
  }
}
</script>

<style scoped>
.departamentos-container {
  background-color: #f9fafb;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.animate-spin {
  animation: spin 1s linear infinite;
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

.transform {
  transition-property: transform;
}

.hover\:scale-105:hover {
  transform: scale(1.05);
}

.transition-all {
  transition-property: all;
}

.duration-200 {
  transition-duration: 200ms;
}
</style>