<template>
  <div class="tarjetas-resumen">
    <!-- Próximo vencimiento -->
    <article class="tarjeta-resumen">
      <header class="tarjeta-resumen__cabecera">
        <span class="etiqueta-mini">Próximo vencimiento</span>
        <span class="pastilla" :class="vencida ? 'pastilla--neutra' : 'pastilla--ok'">
          {{ proximo.estado }}
        </span>
      </header>

      <p class="tarjeta-resumen__monto">
        COP {{ formatearPesos(proximo.monto) }}
      </p>

      <p class="tarjeta-resumen__detalle">
        Cuota {{ proximo.cuota }} · Vence en
        <strong>{{ proximo.dias }} días</strong>
        <span class="tarjeta-resumen__fecha">{{ proximo.fecha }}</span>
      </p>

      <div class="tarjeta-resumen__pie tarjeta-resumen__pie--columna">
        <button
          class="btn btn--primario"
          type="button"
          :disabled="cuentaStore.cargando || vencida"
          @click="cuentaStore.pagarCuota()"
        >
          <Icono nombre="banco" :size="14" />
          {{ vencida ? 'Cuota pagada' : cuentaStore.cargando ? 'Procesando pago...' : 'Pagar cuota con PSE' }}
        </button>
        <small>Sin cobros por transacción bancaria ACH</small>
      </div>
    </article>

    <!-- Saldo capital -->
    <article class="tarjeta-resumen">
      <header class="tarjeta-resumen__cabecera">
        <span class="etiqueta-mini">Saldo capital activo</span>
        <span class="pastilla pastilla--neutra">
          Crédito {{ credito.codigo }}
        </span>
      </header>

      <p class="tarjeta-resumen__monto">
        COP {{ formatearPesos(credito.saldoCapital) }}
      </p>

      <dl class="tarjeta-resumen__mini">
        <div>
          <dt>Amortizado</dt>
          <dd>{{ formatearPesos(credito.amortizado) }}</dd>
        </div>
        <div>
          <dt>Total</dt>
          <dd>{{ formatearPesos(credito.total) }}</dd>
        </div>
      </dl>

      <div class="tarjeta-resumen__progreso" aria-hidden="true">
        <span :style="{ width: `${porcentajeAmortizado}%` }"></span>
      </div>

      <div class="tarjeta-resumen__pie">
        <div>
          <span class="tarjeta-resumen__rotulo">Tasa Efectiva Anual</span>
          <strong>{{ formatearPorcentaje(credito.tea, 1) }} E.A.</strong>
        </div>
        <div>
          <span class="tarjeta-resumen__rotulo">Plazo restante</span>
          <strong>{{ credito.plazoMeses }} Meses</strong>
        </div>
      </div>
    </article>

    <!-- Cupo pre-aprobado -->
    <article class="tarjeta-resumen tarjeta-resumen--cupo">
      <header class="tarjeta-resumen__cabecera">
        <span class="etiqueta-mini">Cupo pre-aprobado</span>
        <span class="pastilla pastilla--ok">
          <Icono nombre="flecha-arriba" :size="11" :grosor="2.4" />
          {{ cupo.estado }}
        </span>
      </header>

      <p class="tarjeta-resumen__monto">
        COP {{ formatearPesos(cupo.monto) }}
      </p>

      <p class="tarjeta-resumen__detalle">
        Tasa preferencial <strong>{{ formatearPorcentaje(cupo.tasaMes, 2) }} Mes</strong>
      </p>

      <p class="tarjeta-resumen__nota">{{ cupo.nota }}</p>

      <div class="tarjeta-resumen__pie tarjeta-resumen__pie--columna">
        <button
          class="btn btn--contorno"
          type="button"
          @click="cuentaStore.simularDesembolso()"
        >
          <Icono nombre="calendario" :size="14" />
          Simular nuevo desembolso
        </button>
        <small>{{ cupo.desembolso }}</small>
      </div>
    </article>
  </div>

  <!-- Resultado de la simulación -->
  <div v-if="cuentaStore.simulacion" class="simulacion">
    <div>
      <p class="etiqueta-mini">Simulación de desembolso</p>
      <p class="simulacion__texto">
        Monto <strong>COP {{ formatearPesos(cuentaStore.simulacion.monto) }}</strong>
        a <strong>{{ cuentaStore.simulacion.plazo }} meses</strong> ·
        Tasa {{ formatearPorcentaje(cuentaStore.cupo.tasaMes, 2) }} mes
      </p>
    </div>

    <div class="simulacion__cuota">
      <span>Cuota estimada</span>
      <strong>COP {{ formatearPesos(cuentaStore.cuotaSimulada) }}</strong>
    </div>

    <button
      class="btn btn--fantasma btn--compacto"
      type="button"
      @click="cuentaStore.cerrarSimulacion()"
    >
      Cerrar
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import Icono from './Icono.vue'
import { useCuentaStore } from '@/dominios/cuenta/store'
import { formatearPesos, formatearPorcentaje } from '@/utils/formato'

const cuentaStore = useCuentaStore()

const proximo = computed(() => cuentaStore.proximoVencimiento)
const credito = computed(() => cuentaStore.credito)
const cupo = computed(() => cuentaStore.cupo)
const vencida = computed(() => proximo.value.pagada)

const porcentajeAmortizado = computed(() =>
  Math.min(100, Math.round((credito.value.amortizado / credito.value.total) * 100))
)
</script>
