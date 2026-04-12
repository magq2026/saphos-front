import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LoginView from '../views/Login/LoginView.vue'
import ResetPasswordView from '../views/Login/ResetPasswordView.vue'
import SeleccionarModuloView from '../views/Login/SeleccionarModulo.vue'
import TalentoView from '../views/Talento/TalentoView.vue'
import TalentoHod from '../views/Talento/TalentoHod.vue'
import SistemaView from '../views/Sistema/SistemaView.vue'
import UserManagement from '../components/Sistema/UserManagement.vue'
import ConfirmAccount from '../views/Login/ConfirmAccount.vue'
import PanelPermisos from '../views/Sistema/PanelPermisos.vue'
import TOTPConfig from '../views/Sistema/TOTPConfig.vue'

import { RolePermissions } from '@/utils/rolePermissions'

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
  {
    path: '/sesiones-activas',
    name: 'SesionesActivas',
    component: () => import('../components/SesionesActivas.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/confirmar-cuenta/:token',
    name: 'ConfirmAccount',
    component: ConfirmAccount,
    props: true
  },
  
  // ============================================================
  // MÓDULO SISTEMA
  // ============================================================
  {
    path: '/sistema',
    name: 'Sistema',
    component: SistemaView,
    meta: { requiresAuth: true, modulo: 'SISTEMA' },
    children: [
      {
        path: '',
        name: 'SistemaDashboard',
        component: () => import('../views/Sistema/Dashboard.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'usuarios',
        name: 'UserManagement',
        component: UserManagement,
        meta: { requiresAuth: true, permiso: 'USUARIOS_VER' }
      },
      {
        path: 'usuarios/crear',
        name: 'CrearUsuario',
        component: () => import('../components/Sistema/CrearUsuario.vue'),
        meta: { requiresAuth: true, permiso: 'USUARIOS_CREAR' }
      },
      {
        path: 'usuarios/editar/:id',
        name: 'EditarUsuario',
        component: () => import('../components/Sistema/EditarUsuario.vue'),
        meta: { requiresAuth: true, permiso: 'USUARIOS_EDITAR' }
      },
      {
        path: 'permisos',
        name: 'PanelPermisos',
        component: PanelPermisos,
        meta: { requiresAuth: true, permiso: 'USUARIOS_ASIGNAR_PERMISO' }
      },
      {
        path: 'totp-config',
        name: 'TOTPConfig',
        component: TOTPConfig,
        meta: { requiresAuth: true }
      },
      {
        path: 'logs',
        name: 'LogsSistema',
        component: () => import('../views/Sistema/LogsView.vue'),
        meta: { requiresAuth: true, permiso: 'SISTEMA_VER_LOGS' }
      },
      {
        path: 'configuracion',
        name: 'ConfiguracionSistema',
        component: () => import('../views/Sistema/ConfiguracionView.vue'),
        meta: { requiresAuth: true, permiso: 'SISTEMA_CONFIGURAR' }
      }
    ]
  },

  // ============================================================
  // MÓDULO TALENTO HUMANO
  // ============================================================
  {
    path: '/talento-humano',
    name: 'Talento',
    component: TalentoView,
    meta: { requiresAuth: true, modulo: 'TTHH' },
    children: [
      // {
      //   path: '',
      //   name: 'TalentoDashboard',
      //   component: () => import('../components/Talento/Dashboard.vue'),
      //   meta: { requiresAuth: true }
      // },
      // Reportes de Asistencias
      {
        path: 'asistencia-individual',
        name: 'AsistenciaIndividual',
        component: () => import('../components/Talento/Reportes/ReporteAsistencias.vue'),
        meta: { requiresAuth: true, permiso: 'REPORTES_VER' }
      },
      {
        path: 'asistencia-departamento',
        name: 'AsistenciaDepartamento',
        component: () => import('../components/Talento/Reportes/ReporteAsistenciasDep.vue'),
        meta: { requiresAuth: true, permiso: 'REPORTES_VER' }
      },
      {
        path: 'asistencia-hgdz',
        name: 'AsistenciaHGDZ',
        component: () => import('../components/Talento/Reportes/ReporteHorariosTabla.vue'),
        meta: { requiresAuth: true, permiso: 'REPORTES_VER' }
      },
      // Atrasos
      {
        path: 'atrasos',
        name: 'Atrasos',
        component: () => import('../components/Talento/Reportes/AtrasosComp.vue'),
        meta: { requiresAuth: true, permiso: 'REPORTES_VER' }
      },
      {
        path: 'atrasos-individual',
        name: 'AtrasosIndividual',
        component: () => import('../components/Talento/Reportes/AtrasosHosp.vue'),
        meta: { requiresAuth: true, permiso: 'REPORTES_VER' }
      },
      // {
      //   path: 'atrasos-departamento',
      //   name: 'AtrasosDepartamento',
      //   component: () => import('../components/Talento/Reportes/AtrasosDepartamento.vue'),
      //   meta: { requiresAuth: true, permiso: 'REPORTES_VER' }
      // },
      // Faltas
      {
        path: 'faltas',
        name: 'Faltas',
        component: () => import('../components/Talento/Main/FaltasReporte.vue'),
        meta: { requiresAuth: true, permiso: 'FALTAS_VER' }
      },
      // {
      //   path: 'faltas/justificar',
      //   name: 'JustificarFalta',
      //   component: () => import('../components/Talento/Main/JustificarFalta.vue'),
      //   meta: { requiresAuth: true, permiso: 'FALTAS_JUSTIFICAR' }
      // },
      // {
      //   path: 'faltas/aprobar/:id',
      //   name: 'AprobarFalta',
      //   component: () => import('../components/Talento/Main/AprobarFalta.vue'),
      //   meta: { requiresAuth: true, permiso: 'FALTAS_APROBAR' }
      // },
      {
        path: 'faltas-departamento',
        name: 'FaltasDepartamento',
        component: () => import('../components/Talento/Main/FaltasDepartamento.vue'),
        meta: { requiresAuth: true, permiso: 'FALTAS_VER_DEPARTAMENTO' }
      },
      {
        path: 'mis-justificaciones',
        name: 'MisJustificaciones',
        component: () => import('../components/Talento/Main/MisJustificaciones.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'todas-justificaciones',
        name: 'TodasJustificaciones',
        component: () => import('../components/Talento/Main/TodasJustificaciones.vue'),
        meta: { requiresAuth: true, permiso: 'FALTAS_VER_TODAS' }
      },
      // Horarios
      {
        path: 'planificacion',
        name: 'Planificacion',
        component: () => import('../components/Talento/Reportes/PlanificacionComp.vue'),
        meta: { requiresAuth: true, permiso: 'HORARIOS_VER' }
      },
      // {
      //   path: 'horarios/actualizar',
      //   name: 'ActualizarHorarios',
      //   component: () => import('../components/Talento/Horarios/ActualizarHorarios.vue'),
      //   meta: { requiresAuth: true, permiso: 'HORARIOS_ACTUALIZAR' }
      // },
      // {
      //   path: 'horarios/ver-todos',
      //   name: 'VerTodosHorarios',
      //   component: () => import('../components/Talento/Horarios/VerTodosHorarios.vue'),
      //   meta: { requiresAuth: true, permiso: 'HORARIOS_VER_TODOS' }
      // },
      // Horas Extras
      {
        path: 'horas-extras',
        name: 'HorasExtras',
        component: () => import('../components/Talento/Reportes/HorasextrasComp.vue'),
        meta: { requiresAuth: true, permiso: 'REPORTES_VER' }
      },
      // {
      //   path: 'horas-extras/solicitar',
      //   name: 'SolicitarHorasExtras',
      //   component: () => import('../components/Talento/HorasExtras/SolicitarHorasExtras.vue'),
      //   meta: { requiresAuth: true, permiso: 'HORAS_EXTRAS_SOLICITAR' }
      // },
      // {
      //   path: 'horas-extras/aprobar',
      //   name: 'AprobarHorasExtras',
      //   component: () => import('../components/Talento/HorasExtras/AprobarHorasExtras.vue'),
      //   meta: { requiresAuth: true, permiso: 'HORAS_EXTRAS_APROBAR' }
      // },
      // Vacaciones
      {
        path: 'vacaciones',
        name: 'Vacaciones',
        component: () => import('../components/Talento/Main/VacacionesReporte.vue'),
        meta: { requiresAuth: true, permiso: 'REPORTES_VER' }
      },
      // {
      //   path: 'vacaciones/solicitar',
      //   name: 'SolicitarVacaciones',
      //   component: () => import('../components/Talento/Vacaciones/SolicitarVacaciones.vue'),
      //   meta: { requiresAuth: true, permiso: 'VACACIONES_SOLICITAR' }
      // },
      // {
      //   path: 'vacaciones/aprobar',
      //   name: 'AprobarVacaciones',
      //   component: () => import('../components/Talento/Vacaciones/AprobarVacaciones.vue'),
      //   meta: { requiresAuth: true, permiso: 'VACACIONES_APROBAR' }
      // },
      // Solicitudes
      {
        path: 'solicitudes',
        name: 'Solicitudes',
        component: () => import('../components/Talento/Solicitudes/SolicitudesCalendario.vue'),
        meta: { requiresAuth: true, permiso: 'SOLICITUDES_VER' }
      },
      // {
      //   path: 'solicitudes/crear',
      //   name: 'CrearSolicitud',
      //   component: () => import('../components/Talento/Solicitudes/CrearSolicitud.vue'),
      //   meta: { requiresAuth: true, permiso: 'SOLICITUDES_CREAR' }
      // },
      // {
      //   path: 'solicitudes/aprobar/:id',
      //   name: 'AprobarSolicitud',
      //   component: () => import('../components/Talento/Solicitudes/AprobarSolicitud.vue'),
      //   meta: { requiresAuth: true, permiso: 'SOLICITUDES_APROBAR' }
      // },
      // Usuarios (solo para admins)
      {
        path: 'usuarios',
        name: 'UsuariosTalento',
        component: () => import('../components/Talento/Reportes/UsuariosComp.vue'),
        meta: { requiresAuth: true, permiso: 'USUARIOS_VER' }
      },
      // Reportes
      // {
      //   path: 'reportes/exportar',
      //   name: 'ExportarReportes',
      //   component: () => import('../components/Talento/Reportes/ExportarReportes.vue'),
      //   meta: { requiresAuth: true, permiso: 'REPORTES_EXPORTAR' }
      // },
      {
        path: 'reportes/consolidado',
        name: 'ReporteConsolidado',
        component: () => import('../components/Talento/Reportes/Consolidado1Comp.vue'),
        meta: { requiresAuth: true, permiso: 'REPORTES_VER' }
      }
    ]
  },

  // ============================================================
  // MÓDULO TALENTO HOD (Vista para jefes)
  // ============================================================
  {
    path: '/talento-hod',
    name: 'TalentoHod',
    component: TalentoHod,
    meta: { requiresAuth: true, modulo: 'TTHH', roles: ['HOD', 'SUPER_HOD'] },
    children: [
      // {
      //   path: '',
      //   name: 'HodDashboard',
      //   component: () => import('../components/Talento/Hod/HodDashboard.vue'),
      //   meta: { requiresAuth: true }
      // },
      // {
      //   path: 'mi-equipo',
      //   name: 'MiEquipo',
      //   component: () => import('../components/Talento/Hod/MiEquipo.vue'),
      //   meta: { requiresAuth: true }
      // },
      // {
      //   path: 'faltas-equipo',
      //   name: 'FaltasEquipo',
      //   component: () => import('../components/Talento/Hod/FaltasEquipo.vue'),
      //   meta: { requiresAuth: true, permiso: 'FALTAS_VER_DEPARTAMENTO' }
      // },
      // {
      //   path: 'solicitudes-equipo',
      //   name: 'SolicitudesEquipo',
      //   component: () => import('../components/Talento/Hod/SolicitudesEquipo.vue'),
      //   meta: { requiresAuth: true, permiso: 'SOLICITUDES_APROBAR' }
      // },
      // {
      //   path: 'horarios-equipo',
      //   name: 'HorariosEquipo',
      //   component: () => import('../components/Talento/Hod/HorariosEquipo.vue'),
      //   meta: { requiresAuth: true, permiso: 'HORARIOS_VER_DEPARTAMENTO' }
      // }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Función para verificar permisos
function tienePermiso(permisoCodigo) {
  const user = JSON.parse(localStorage.getItem('auth_user') || '{}')
  const permisosUsuario = user.permisos || []
  const rol = user.rol_sistema || 'USER'
  
  // SUPER_ADMIN tiene todos los permisos
  if (rol === 'SUPER_ADMIN') return true
  
  // Verificar si el usuario tiene el permiso específico
  return permisosUsuario.includes(permisoCodigo)
}

// Guard de rutas con verificación de permisos
router.beforeEach((to, from, next) => {
  const userStr = localStorage.getItem('auth_user')
  const token = localStorage.getItem('auth_token')
  const modulo = localStorage.getItem('modulo_seleccionado')
  
  const isAuthenticated = !!(token && userStr)
  const user = userStr ? JSON.parse(userStr) : null
  const userRol = user?.rol_sistema || 'USER'
  
  // Rutas públicas
  const publicPaths = ['/', '/login', '/reset-password-request']
  const isPublic = publicPaths.includes(to.path) || to.path.startsWith('/reset-password/')
  
  console.log('🔐 [Router]', { path: to.path, isAuthenticated, userRol })
  
  // Caso 1: Ruta pública
  if (isPublic) {
    return next()
  }
  
  // Caso 2: No autenticado
  if (!isAuthenticated) {
    console.log('   ⚠️ No autenticado, redirigiendo a /')
    return next('/')
  }
  
  // Caso 3: Sin módulo seleccionado
  if (!modulo && to.path !== '/seleccionar-modulo') {
    console.log('   📦 Sin módulo seleccionado, redirigiendo a /seleccionar-modulo')
    return next('/seleccionar-modulo')
  }
  
  // Caso 4: Verificar permiso específico de la ruta
  const permisoRequerido = to.meta?.permiso
  if (permisoRequerido && !tienePermiso(permisoRequerido) && userRol !== 'SUPER_ADMIN') {
    console.log(`   ⛔ Permiso denegado: ${permisoRequerido}`)
    return next('/sistema')
  }
  
  // Caso 5: Verificar roles específicos
  const rolesRequeridos = to.meta?.roles
  if (rolesRequeridos && !rolesRequeridos.includes(userRol) && userRol !== 'SUPER_ADMIN') {
    console.log(`   ⛔ Rol no autorizado: ${userRol} (requiere ${rolesRequeridos.join(', ')})`)
    return next('/sistema')
  }
  
  console.log('   ✅ Acceso permitido')
  next()
})

export default router
