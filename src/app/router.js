/*
La arquitectura propuesta en Actividad_anterior.pdf definió que solamente una empresa
verificada puede acceder al proceso de crédito.
Este control puede implementarse mediante una guardia global.
*/

// app/router.js

import { createRouter, createWebHistory } from 'vue-router'
import { useEmpresaStore } from '@/dominios/empresa/store'
import { useSesionStore } from '@/dominios/sesion/store'
import PublicLayout from '@/layouts/PublicLayout.vue'
import AppLayout from '@/layouts/AppLayout.vue'
import LoginView from '@/dominios/sesion/views/LoginView.vue'
import RegistroView from '@/dominios/empresa/views/RegistroView.vue'
import InicioView from '@/dominios/cuenta/views/InicioView.vue'
import CreditosView from '@/dominios/credito/views/CreditosView.vue'
import PagosPseView from '@/dominios/pagos/views/PagosPseView.vue'
import DocumentosView from '@/dominios/cuenta/views/DocumentosView.vue'
import PerfilView from '@/dominios/cuenta/views/PerfilView.vue'
import SolicitudCreditoView from '@/dominios/solicitud/views/SolicitudCreditoView.vue'
import NegocioView from '@/dominios/solicitud/views/NegocioView.vue'
import DocumentosSolicitudView from '@/dominios/solicitud/views/DocumentosSolicitudView.vue'
import FirmaView from '@/dominios/solicitud/views/FirmaView.vue'
import SolicitudView from '@/dominios/solicitud/components/EstadoSolicitud.vue'

const router = createRouter({
  history: createWebHistory(),

  routes: [
    // Zona pública
    {
      path: '/',
      component: PublicLayout,
      children: [
        { path: '', name: 'login', component: LoginView },
        { path: 'login', redirect: '/' },
        {
          path: 'registro',
          name: 'registro',
          component: RegistroView
        }
      ]
    },

    // Zona autenticada (sidebar + topbar de cuenta)
    {
      path: '/',
      component: AppLayout,
      meta: { requiereSesion: true },
      children: [
        {
          path: 'inicio',
          name: 'inicio',
          component: InicioView
        },
        {
          path: 'creditos',
          name: 'creditos',
          component: CreditosView,
          meta: { requiereSesion: true, requiereEmpresaVerificada: true }
        },
        {
          path: 'pagos',
          name: 'pagos',
          component: PagosPseView,
          meta: { requiereSesion: true, requiereEmpresaVerificada: true }
        },
        {
          path: 'documentos',
          name: 'documentos',
          component: DocumentosView
        },
        {
          path: 'perfil',
          name: 'perfil',
          component: PerfilView
        },
        {
          path: 'solicitud',
          redirect: '/solicitud/negocio'
        },
        {
          path: 'solicitud/negocio',
          name: 'solicitud-negocio',
          component: NegocioView,
          meta: { requiereSesion: true, requiereEmpresaVerificada: true }
        },
        {
          path: 'solicitud/monto',
          name: 'solicitud-monto',
          component: SolicitudCreditoView,
          meta: { requiereSesion: true, requiereEmpresaVerificada: true }
        },
        {
          path: 'solicitud/documentos',
          name: 'solicitud-documentos',
          component: DocumentosSolicitudView,
          meta: { requiereSesion: true, requiereEmpresaVerificada: true }
        },
        {
          path: 'solicitud/firma',
          name: 'solicitud-firma',
          component: FirmaView,
          meta: { requiereSesion: true, requiereEmpresaVerificada: true }
        },
        {
          path: 'solicitud/estado',
          name: 'solicitud-estado',
          component: SolicitudView,
          meta: { requiereSesion: true, requiereEmpresaVerificada: true }
        }
      ]
    },

    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})

router.beforeEach((to) => {
  const empresaStore = useEmpresaStore()

  if (to.meta.requiereSesion) {
    const sesionStore = useSesionStore()

    if (!sesionStore.autenticada && !empresaStore.empresaVerificada) {
      return '/'
    }
  }

  // Regla de la Entrega I: solo una empresa verificada accede al crédito.
  if (to.meta.requiereEmpresaVerificada && !empresaStore.empresaVerificada) {
    return empresaStore.empresa ? '/inicio' : '/'
  }
})

export default router
