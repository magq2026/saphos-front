// src/routers/index.js
import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LoginView from '../views/Login/LoginView.vue'
import ResetPasswordView from '../views/Login/ResetPasswordView.vue'
import SeleccionarModuloView from '../views/Login/SeleccionarModulo.vue'
import TalentoView from '../views/Talento/TalentoView.vue'
import SistemaView from '../views/Sistema/SistemaView.vue'

import UserManagement from '../components/Sistema/UserManagement.vue';
import ConfirmAccount from '../views/Login/ConfirmAccount.vue';
import { userHasAccessToRoute } from '../utils/modulePermissions'

import { RolePermissions } from '@/utils/rolePermissions';

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomeView
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginView
  },
  {
    path: '/reset-password-request',
    name: 'ResetPassword',
    component: ResetPasswordView
  },
  {
    path: '/reset-password/:token',
    name: 'ResetPasswordToken',
    component: () => import('../views/Login/ResetPasswordToken.vue'),
    props: true
  },
  {
    path: '/seleccionar-modulo',
    name: 'SeleccionarModulo',
    component: SeleccionarModuloView
  },
  // ✅ NUEVA RUTA PARA SESIONES ACTIVAS
  {
    path: '/sesiones-activas',
    name: 'SesionesActivas',
    component: () => import('../components/SesionesActivas.vue'), // Asegúrate de crear este archivo
    meta: { 
      requiresAuth: true,
      title: 'Sesiones Activas'
    }
  },
  {
    path: '/talento-humano',
    name: 'Talento',
    component: TalentoView,
    children: [
      // ... (rutas existentes igual)
      {
        path: 'reporte-asistencias',
        name: 'ReporteAsistencias',
        component: () => import('../components/Talento/Reportes/ReporteAsistencias.vue'),
        props: true
      },
      {
        path: 'reporte-asistencias-dep',
        name: 'ReporteAsistenciasDep',
        component: () => import('../components/Talento/Reportes/ReporteAsistenciasDep.vue'),
        props: true
      },
      {
        path: 'consolidado1',
        component: () => import('../components/Talento/Reportes/Consolidado1Comp.vue'),
      },
      {
        path: 'reporte-faltas',
        name: 'ReporteFaltas',
        component: () => import('../components/Talento/Reportes/xxx-FaltasReporte.vue'),
        props: true
      },      
      {
        path: 'atrasos',
        component: () => import('../components/Talento/Reportes/AtrasosComp.vue'),
      },
      {
        path: 'faltas',
        component: () => import('../components/Talento/Reportes/FaltasComp.vue'),
      },
      {
        path: 'planificacion',
        component: () => import('../components/Talento/Reportes/PlanificacionComp.vue'),
      },
      {
        path: 'vacaciones',
        component: () => import('../components/Talento/Reportes/VacacionesComp.vue'),
      },
      {
        path: 'horas-extras',
        component: () => import('../components/Talento/Reportes/HorasextrasComp.vue'),
      },
      {
        path: 'solicitudes',
        component: () => import('../components/Talento/Solicitudes/SolicitudesCalendario.vue'),
      },
      {
        path: 'solicitudes-tabla',
        component: () => import('../components/Talento/Solicitudes/SolicitudesTabla.vue'),
      },
      {
        path: 'asistencia',
        component: () => import('../components/Talento/Reportes/ReporteHorariosTabla.vue'),
      },
      {
        path: 'usuarios',
        component: () => import('../components/Talento/Reportes/UsuariosComp.vue'),
      },
      {
        path: 'reporte-horarios',
        name: 'ReporteHorarios',
        component: () => import('../components/Talento/Reportes/HorariosComp.vue'),
        props: true
      },
      {
        path: 'reporte-horario',
        name: 'ReporteHorario',
        component: () => import('../components/Talento/Reportes/Horario.vue'),
        props: true
      },
      {
        path: 'reporte-usuario',
        name: 'ReporteUsuario',
        component: () => import('../components/Talento/Reportes/UsuarioEmpleado.vue'),
        props: true
      },    
    ]
  },

  {
    path: '/hospital',
    name: 'Hospital',  // ✅ Este nombre debe coincidir
    component: () => import('../views/Hgdz/HgdzView.vue'),
    meta: { 
      requiresAuth: true,
      module: 'HGDZ'
    },
    children: [
      {
        path: '',
        name: 'HospitalDashboard',
        component: () => import('../views/Hgdz/HgdzView.vue')
      },
      {
        path: 'reporte-falta',
        name: 'ReporteFaltaHgdz',
        component: () => import('../components/Hgdz/Reportes/FaltasReporte.vue')
      }
      // ... más rutas
    ]
  },

  {
    path: '/sistema',
    name: 'Sistema',
    component: SistemaView,
    children: [
      {
        path: 'usuarios',
        name: 'UserManagement',
        component: UserManagement
      },
      {
        path: 'confirm-account/:token',
        name: 'ConfirmAccount',
        component: ConfirmAccount
      },
      {
        path: 'modulos',
        component: () => import('../components/Sistema/ModulosView.vue'),
      }
    ]
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

router.beforeEach((to, from, next) => {
  const publicPaths = [
    '/', 
    '/login', 
    '/reset-password-request',
    '/reset-password/:token',
    '/confirm-account/:token'
  ];  

  // Verificar si es una ruta pública
  const isPublic = publicPaths.some(path => {
    if (path.includes(':')) {
      const pathRegex = new RegExp('^' + path.replace(/:\w+/g, '\\w+') + '$');
      return pathRegex.test(to.path);
    }
    return to.path === path;
  });

  const user = localStorage.getItem('user');
  const modulo = localStorage.getItem('modulo_seleccionado');

  // 1. Si no hay usuario y no es ruta pública → login
  if (!user && !isPublic) {
    return next('/login');
  }

  // 2. ✅ PERMITIR SIEMPRE ACCESO A SELECCIÓN DE MÓDULO SI HAY USUARIO
  if (user && to.path === '/seleccionar-modulo') {
    return next();
  }

  // 3. Si hay usuario pero no módulo seleccionado → selección de módulo
  if (user && !modulo && to.path !== '/seleccionar-modulo') {
    return next('/seleccionar-modulo');
  }

  // 4. Si es ruta pública y tiene usuario+modulo, redirigir al dashboard correspondiente
  if (isPublic && user && modulo) {
    const moduloData = JSON.parse(modulo);
    const rutaDefault = obtenerRutaPorModulo(moduloData);
    if (to.name !== rutaDefault.name) {
      return next(rutaDefault);
    }
  }

  // 5. Si es ruta pública sin usuario, permitir acceso
  if (isPublic && !user) {
    return next();
  }

  // 6. ✅ VERIFICACIÓN DE PERMISOS (con fallback para partida undefined)
  if (user && modulo && !isPublic) {
    const tieneAcceso = RolePermissions.tieneAccesoARuta(to.path);
    
    if (!tieneAcceso) {
      console.warn('⛔ [ROUTER] Acceso denegado a ruta:', to.path);
      
      const moduloData = JSON.parse(modulo);
      const rutaDefault = obtenerRutaPorModulo(moduloData);
      
      // Evitar redirección infinita
      if (to.name !== rutaDefault.name) {
        return next(rutaDefault);
      }
    }
  }

  next();
});








// ✅ FUNCIÓN AUXILIAR PARA OBTENER RUTA POR MÓDULO
function obtenerRutaPorModulo(moduloData) {
  const rutasModulos = {
    'TTHH ENFERMERIA': { name: 'Talento' },
    'TALENTO HUMANO': { name: 'Talento' },
    'SISTEMA': { name: 'Sistema' },
    'GESTION DE RED': { name: 'gestion-red' },
    'PLANIFICACION': { name: 'planificacion' },
    'TTHH SUBDIRECCION': { name: 'subdireccion' },
    'TEST': { name: 'test' }
  };  
  return rutasModulos[moduloData.nombre] || { name: 'SeleccionarModulo' };
}

export default router