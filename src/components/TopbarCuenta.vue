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

      <div class="topbar-cuenta__usuario">
        <span class="lateral__avatar lateral__avatar--chico" aria-hidden="true">
          {{ cuentaStore.usuario.iniciales }}
        </span>
        <span class="topbar-cuenta__usuario-texto">
          <strong>{{ cuentaStore.usuario.nombre }}</strong>
          <span>Empresa: El Progreso</span>
        </span>
        <Icono nombre="chevron" :size="14" />
      </div>
    </div>
  </header>
</template>

<script setup>
import Icono from './Icono.vue'
import { useCuentaStore } from '@/dominios/cuenta/store'

const cuentaStore = useCuentaStore()
</script>
