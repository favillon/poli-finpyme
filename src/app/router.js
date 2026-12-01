/*
La arquitectura propuesta en Actividad_anterior.pdf definió que solamente una empresa
verificada puede acceder al proceso de crédito.
Este control puede implementarse mediante una guardia global.
*/

// app/router.js

import { createRouter, createWebHistory } from 'vue-router'
import { useEmpresaStore } from '@/dominios/empresa/store'
import LoginView from '@/dominios/sesion/views/LoginView.vue'
import RegistroView from '@/dominios/empresa/views/RegistroView.vue'
import SolicitudView from '@/dominios/solicitud/components/EstadoSolicitud.vue'

const router = createRouter({
  history: createWebHistory(),

  routes: [
    { path: '/', name: 'login', component: LoginView },
    { path: '/login', redirect: '/' },
    {
      path: '/registro',
      name: 'registro',
      component: RegistroView
    },
    {
      path: '/solicitud',
      name: 'solicitud',
      component: SolicitudView
    },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})

router.beforeEach((to) => {
  const empresaStore = useEmpresaStore()

  if (to.path === '/solicitud' && !empresaStore.empresaVerificada) {
    return '/'
  }
})

export default router
