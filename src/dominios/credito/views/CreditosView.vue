<template>
  <div class="creditos">
    <header class="creditos__cabecera">
      <h1 class="creditos__titulo">Portafolio de Obligaciones Financieras</h1>

      <div class="tabs" role="tablist" aria-label="Vistas del portafolio">
        <button
          v-for="tab in TABS"
          :key="tab.id"
          class="tabs__tab"
          :class="{ 'tabs__tab--activo': tabActivo === tab.id }"
          type="button"
          role="tab"
          :aria-selected="tabActivo === tab.id"
          @click="tabActivo = tab.id"
        >
          {{ tab.etiqueta }}
          <span class="tabs__num">{{ tab.numero }}</span>
        </button>
      </div>
    </header>

    <div v-if="creditoStore.mensaje" class="aviso aviso--accion" role="status">
      <span>{{ creditoStore.mensaje }}</span>
      <button
        class="aviso__cerrar"
        type="button"
        aria-label="Cerrar aviso"
        @click="creditoStore.eliminarMensaje()"
      >
        ×
      </button>
    </div>

    <div v-if="tabActivo === 'activo'" class="creditos__grid">
      <div class="creditos__columna">
        <TarjetaCreditoActivo />
        <TablaAmortizacion />
      </div>

      <PanelEstudioCredito />
    </div>

    <div v-else class="card creditos__vacio">
      <Icono nombre="carpeta" :size="22" />
      <p>
        La vista <strong>{{ etiquetaActiva }}</strong> no forma parte de esta
        demo académica.
      </p>
      <button class="btn btn--contorno btn--compacto" type="button" @click="tabActivo = 'activo'">
        Volver al crédito activo
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import Icono from '@/components/Icono.vue'
import TarjetaCreditoActivo from '@/components/TarjetaCreditoActivo.vue'
import TablaAmortizacion from '@/components/TablaAmortizacion.vue'
import PanelEstudioCredito from '@/components/PanelEstudioCredito.vue'
import { useCreditoStore } from '@/dominios/credito/store'

const creditoStore = useCreditoStore()

const TABS = [
  { id: 'activo', etiqueta: 'Crédito Activo', numero: 1 },
  { id: 'estudio', etiqueta: 'En Estudio', numero: 1 },
  { id: 'historial', etiqueta: 'Historial de Obligaciones', numero: 2 }
]

const tabActivo = ref('activo')

const etiquetaActiva = computed(
  () => TABS.find((tab) => tab.id === tabActivo.value)?.etiqueta ?? ''
)
</script>
