<template>
  <header class="topbar-cuenta">
    <div class="topbar-cuenta__migas">
      <strong>FinPyme</strong>
      <Icono nombre="chevron" :size="14" />
      <span>Portal Empresarial</span>
    </div>

    <div class="topbar-cuenta__acciones">
      <span class="topbar-cuenta__vigilado">
        <Icono nombre="escudo" :size="13" />
        Vigilado Superintendencia Financiera de Colombia
      </span>

      <span class="topbar-cuenta__icono" aria-hidden="true" title="Búsqueda global (no incluida en la demo)">
        <Icono nombre="buscar" :size="16" />
      </span>

      <span class="topbar-cuenta__icono" aria-hidden="true" title="Notificaciones (no incluidas en la demo)">
        <Icono nombre="campana" :size="16" />
        <span class="topbar-cuenta__punto"></span>
      </span>

      <details class="menu-usuario">
        <summary
          class="topbar-cuenta__usuario"
          aria-label="Menú de la cuenta"
        >
          <span class="lateral__avatar lateral__avatar--chico" aria-hidden="true">
            {{ cuentaStore.usuario.iniciales }}
          </span>
          <span class="topbar-cuenta__usuario-texto">
            <strong>{{ cuentaStore.usuario.nombre }}</strong>
            <span>Empresa: El Progreso</span>
          </span>
          <Icono nombre="chevron" :size="14" />
        </summary>

        <div class="menu-usuario__panel">
          <p class="menu-usuario__nombre">{{ cuentaStore.usuario.nombre }}</p>
          <p class="menu-usuario__correo">
            {{ sesionStore.email || 'sesion@finpyme.com' }}
          </p>

          <hr class="menu-usuario__separador" />

          <RouterLink to="/documentos" class="menu-usuario__item">
            <Icono nombre="carpeta" :size="14" />
            Documentos y Empresa
          </RouterLink>

          <RouterLink to="/inicio" class="menu-usuario__item">
            <Icono nombre="inicio" :size="14" />
            Resumen de la cuenta
          </RouterLink>

          <button class="menu-usuario__item menu-usuario__item--salir" type="button" @click="salir">
            <Icono nombre="flecha-izq" :size="14" />
            Cerrar sesión
          </button>
        </div>
      </details>
    </div>
  </header>
</template>

<script setup>
import { useRouter } from 'vue-router'
import Icono from './Icono.vue'
import { useCuentaStore } from '@/dominios/cuenta/store'
import { useSesionStore } from '@/dominios/sesion/store'

const router = useRouter()
const cuentaStore = useCuentaStore()
const sesionStore = useSesionStore()

const salir = () => {
  sesionStore.cerrarSesion()
  router.push('/')
}
</script>
