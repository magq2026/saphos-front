<!-- src/views/Login/SeleccionarModulo.vue -->
<template>
  <div class="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
    <div class="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
      <!-- INFORMACIÓN DEL USUARIO -->
      <div class="mb-6 text-center">
        <h6 class="border-b text-indigo-600 pb-2">
          Bienvenido, <strong>{{ nombre }}</strong>
        </h6>
        <p class="text-sm text-gray-600 mt-2">
          {{ departamento }} • <span class="font-semibold">{{ rolSistema }}</span>
        </p>
      </div>

      <!-- SELECCIÓN DE MÓDULO -->
      <h2 class="py-2 text-md font-bold mb-4 text-center border-b border-gray-300">
        Selecciona un Módulo
      </h2>
      
      <div v-if="modulos.length > 0" class="grid grid-cols-1 gap-3">
        <div v-for="modulo in modulos" :key="modulo.id">
          <button
            @click="seleccionarModulo(modulo)"
            class="bg-slate-50 p-4 w-full text-sm font-semibold border border-gray-300 rounded-lg cursor-pointer hover:bg-blue-600 hover:text-white transition-colors duration-200 flex flex-col items-start"
            :class="{
              'border-blue-500 border-2': moduloSeleccionado?.id === modulo.id
            }"
          >
            <span class="font-bold">{{ modulo.nombre }}</span>
            <small class="text-gray-500 text-xs mt-1">{{ modulo.role }}</small>
          </button>
        </div>
      </div>

      <!-- MENSAJE SI NO HAY MÓDULOS -->
      <div v-else class="text-center p-4 bg-yellow-50 rounded-lg">
        <p class="text-yellow-700 text-sm">
          No tienes módulos asignados. Contacta al administrador.
        </p>
      </div>

      <!-- INFORMACIÓN ADICIONAL -->
      <div class="mt-4 p-3 bg-blue-50 rounded-lg">
        <p class="text-blue-700 text-xs text-center">
          💡 <strong>Rol actual:</strong> {{ rolSistema }}<br>
          <span class="text-blue-600">Tienes acceso a {{ modulos.length }} módulo(s)</span>
        </p>
      </div>
    </div>

    <!-- BOTÓN CERRAR SESIÓN -->
    <button 
      @click="logout" 
      class="mt-6 px-6 py-2 text-sm text-red-600 hover:text-red-800 cursor-pointer border border-red-200 rounded-lg hover:bg-red-50 transition-colors duration-200"
    >
      Cerrar Sesión
    </button>
  </div>
</template>

<script>
import axios from 'axios'
import Swal from 'sweetalert2'
import { useToast } from 'vue-toastification'

export default {
  data() {
    return {
      nombre: '',
      departamento: '',
      rolSistema: '',
      modulos: [],
      moduloSeleccionado: null,
      toast: null
    };
  },

  created() {
    const user = JSON.parse(localStorage.getItem('user')) || {};
    this.nombre = user.nombres || user.nombre || user.username || 'Usuario';
    this.departamento = user.departamento || 'Sin departamento';
    this.rolSistema = user.rol_sistema || 'USER';
    this.modulos = user.modulos || [];

    // console.log('🎯 [MODULO] Usuario:', {
    //   nombre: this.nombre,
    //   departamento: this.departamento,
    //   rol: this.rolSistema,
    //   modulos: this.modulos
    // });

    // Si solo hay un módulo, seleccionarlo automáticamente después de un breve delay
    if (this.modulos.length === 1) {
      // console.log('🎯 [MODULO] Un solo módulo, seleccionando automáticamente');
      setTimeout(() => {
        this.seleccionarModulo(this.modulos[0]);
      }, 500);
    }

    this.toast = useToast();
  },

  methods: {
    // seleccionarModulo(modulo) {
    //   // console.log('🎯 [MODULO] Seleccionando módulo:', modulo);
      
    //   this.moduloSeleccionado = modulo;
      
    //   // Guardar en localStorage
    //   localStorage.setItem("modulo_seleccionado", JSON.stringify(modulo));
      
    //   // Guardar también en sessionStorage para mejor performance
    //   sessionStorage.setItem("current_module", modulo.nombre);
    //   sessionStorage.setItem("current_module_role", modulo.role);

    //   // Mapeo de rutas por módulo
    //   const rutas = {
    //     'TTHH ENFERMERIA': { name: 'Talento' },
    //     'TALENTO HUMANO': { name: 'Talento' },
    //     'SISTEMA': { name: 'Sistema' },
    //     'GESTION DE RED': { name: 'gestion-red' },
    //     'PLANIFICACION': { name: 'planificacion' },
    //     'TTHH SUBDIRECCION': { name: 'subdireccion' },
    //     'TEST': { name: 'test' }
    //   };
      
    //   const ruta = rutas[modulo.nombre.toUpperCase()] || { name: 'SeleccionarModulo' };
      
    //   // console.log('🔄 [MODULO] Redirigiendo a:', ruta.name);
      
    //   this.toast.success(`Accediendo a ${modulo.nombre}`);
      
    //   // Pequeño delay para mejor UX
    //   setTimeout(() => {
    //     this.$router.push(ruta);
    //   }, 800);
    // },

    seleccionarModulo(modulo) {
        console.log('🎯 [MODULO] Seleccionando módulo:', modulo);
        
        this.moduloSeleccionado = modulo;
        
        // ✅ GUARDAR EN LOCALSTORAGE
        localStorage.setItem("modulo_seleccionado", JSON.stringify(modulo));
        
        // ✅ GUARDAR TAMBIÉN EN SESSIONSTORAGE PARA MEJOR PERFORMANCE
        sessionStorage.setItem("current_module", modulo.nombre);
        sessionStorage.setItem("current_module_role", modulo.role);

        // ✅ MAPEO ACTUALIZADO CON HGDZ
        const rutas = {
            'TTHH ENFERMERIA': { name: 'Talento' },
            'TALENTO HUMANO': { name: 'Talento' },
            'HGDZ': { name: 'Hospital' },  // ✅ NUEVO
            'SISTEMA': { name: 'Sistema' },
            'GESTION DE RED': { name: 'gestion-red' },
            'PLANIFICACION': { name: 'planificacion' },
            'TTHH SUBDIRECCION': { name: 'subdireccion' },
            'TEST': { name: 'test' }
        };
        
        const ruta = rutas[modulo.nombre.toUpperCase()] || { name: 'SeleccionarModulo' };
        
        console.log('🔄 [MODULO] Redirigiendo a:', ruta.name);
        
        this.toast.success(`Accediendo a ${modulo.nombre}`);
        
        // ✅ VERIFICAR SI LA RUTA EXISTE
        if (this.$router.hasRoute(ruta.name)) {
            setTimeout(() => {
                this.$router.push(ruta);
                console.log('✅ [MODULO] Redirección exitosa a:', ruta.name);
            }, 800);
        } else {
            console.error('❌ [MODULO] Ruta no encontrada:', ruta.name);
            this.toast.error('Error: Ruta no configurada');
        }
    },



    async logout() {
      try {
        // Limpiar todos los almacenamientos
        localStorage.removeItem("user");
        localStorage.removeItem("modulo_seleccionado");
        localStorage.removeItem("user_token");
        localStorage.removeItem("token_expiration");
        
        sessionStorage.removeItem("current_module");
        sessionStorage.removeItem("current_module_role");

        this.toast.success("Has cerrado sesión correctamente.");
        
        Swal.fire({
          text: "¡Sesión Cerrada!",
          icon: "success",
          timer: 1500,
          showConfirmButton: false
        }).then(() => {
          this.$router.push("/");
        });

      } catch (error) {
        console.error("Error cerrando sesión:", error);
        this.$router.push("/");
      }
    }
  }
};
</script>