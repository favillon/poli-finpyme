<template>
  <section class="card recaudo" aria-labelledby="titulo-recaudo">
    <header class="recaudo__cabecera">
      <h2 id="titulo-recaudo" class="recaudo__titulo">
        Selección de Mecanismo de Recaudo
      </h2>
      <span class="recaudo__canal">
        <Icono nombre="candado" :size="12" />
        Canal Seguro ACH Colombia
      </span>
    </header>

    <div class="recaudo__canales" role="radiogroup" aria-label="Mecanismo de recaudo">
      <button
        v-for="canal in CANALES"
        :key="canal.id"
        type="button"
        class="canal-opcion"
        :class="{ 'canal-opcion--activo': pagoStore.canal === canal.id }"
        role="radio"
        :aria-checked="pagoStore.canal === canal.id"
        :disabled="pagoStore.procesando"
        @click="pagoStore.setCanal(canal.id)"
      >
        <span class="canal-opcion__icono" aria-hidden="true">
          <Icono :nombre="canal.icono" :size="16" />
        </span>
        <strong>{{ canal.titulo }}</strong>
        <span class="canal-opcion__detalle">{{ canal.detalle }}</span>
      </button>
    </div>

    <p class="recaudo__nota">
      <Icono nombre="candado" :size="12" />
      Conexión directa y encriptada con ACH Colombia (Red PSE). Se debitará
      <strong>{{ formatearPesos(total) }} COP</strong> en tiempo real.
    </p>

    <!-- Comprobante -->
    <div v-if="pagoStore.comprobante" class="comprobante">
      <span class="comprobante__icono">
        <Icono nombre="check-circulo" :size="22" />
      </span>

      <h3 class="comprobante__titulo">Débito aplicado correctamente</h3>

      <dl class="comprobante__datos">
        <div>
          <dt>Referencia</dt>
          <dd>{{ pagoStore.comprobante.referencia }}</dd>
        </div>
        <div>
          <dt>Cuota</dt>
          <dd>{{ pagoStore.comprobante.cuota }}</dd>
        </div>
        <div>
          <dt>Valor debitado</dt>
          <dd>{{ formatearPesos(pagoStore.comprobante.monto) }} COP</dd>
        </div>
        <div>
          <dt>Entidad</dt>
          <dd>{{ pagoStore.comprobante.banco }}</dd>
        </div>
        <div>
          <dt>Fecha</dt>
          <dd>{{ pagoStore.comprobante.fecha }}</dd>
        </div>
      </dl>

      <div class="comprobante__acciones">
        <button class="btn btn--contorno btn--compacto" type="button" @click="pagoStore.descargarComprobante('PDF')">
          <Icono nombre="descarga" :size="12" />
          Comprobante PDF
        </button>
        <button class="btn btn--contorno btn--compacto" type="button" @click="pagoStore.descargarComprobante('XML')">
          <Icono nombre="archivo" :size="12" />
          XML DIAN
        </button>
        <button class="btn btn--fantasma btn--compacto" type="button" @click="pagoStore.nuevoPago()">
          Realizar otro pago
        </button>
      </div>
    </div>

    <!-- Formulario -->
    <form v-else class="recaudo__form" @submit.prevent="pagar">
      <div class="campo">
        <div class="campo__cabecera">
          <label class="campo__label" for="banco">
            Seleccione su Entidad Bancaria *
          </label>
          <span class="recaudo__habilitadas">
            {{ pagoStore.bancos.length }} entidades habilitadas
          </span>
        </div>

        <div class="campo__control">
          <Icono class="campo__icono" nombre="banco" :size="15" />
          <select id="banco" v-model="pagoStore.banco">
            <option value="" disabled>Haga clic para elegir su banco...</option>
            <option v-for="banco in pagoStore.bancos" :key="banco" :value="banco">
              {{ banco }}
            </option>
          </select>
          <Icono class="campo__icono" nombre="chevron" :size="14" />
        </div>
      </div>

      <fieldset class="recaudo__titular">
        <legend class="campo__label">
          Tipo de Titular registrado en el Banco
        </legend>

        <label
          class="titular"
          :class="{ 'titular--activo': pagoStore.tipoTitular === 'juridica' }"
        >
          <input v-model="pagoStore.tipoTitular" type="radio" value="juridica" />
          <span class="titular__marca" aria-hidden="true"></span>
          <span class="titular__texto">
            <strong>Persona Jurídica (NIT)</strong>
            <small>Representante Legal · NIT 901.458.210</small>
          </span>
        </label>

        <label
          class="titular"
          :class="{ 'titular--activo': pagoStore.tipoTitular === 'natural' }"
        >
          <input v-model="pagoStore.tipoTitular" type="radio" value="natural" />
          <span class="titular__marca" aria-hidden="true"></span>
          <span class="titular__texto">
            <strong>Persona Natural (C.C.)</strong>
            <small>Cédula de ciudadanía</small>
          </span>
        </label>
      </fieldset>

      <div class="campo">
        <div class="campo__cabecera">
          <label class="campo__label" for="correo-pago">
            Correo de Facturación Electrónica y Notificación
          </label>
          <span class="recaudo__habilitadas">Comprobante Tributario</span>
        </div>

        <div class="campo__control">
          <Icono class="campo__icono" nombre="correo" :size="15" />
          <input
            id="correo-pago"
            v-model.trim="pagoStore.correo"
            class="campo__input"
            type="email"
            autocomplete="email"
            :aria-invalid="!pagoStore.correoValido"
          />
        </div>
      </div>

      <p class="recaudo__nota recaudo__nota--suave">
        El archivo XML con validación previa DIAN y PDF firmado se emitirá
        inmediatamente después del débito.
      </p>

      <p v-if="pagoStore.error" class="campo__error" role="alert">
        <Icono nombre="alerta" :size="13" :grosor="2" />
        {{ pagoStore.error }}
      </p>

      <button
        class="btn btn--primario"
        type="submit"
        :disabled="pagoStore.procesando"
      >
        <template v-if="pagoStore.procesando">
          Procesando débito con PSE...
        </template>
        <template v-else>
          <Icono nombre="candado" :size="14" />
          Pagar {{ formatearPesos(total) }} COP con PSE
        </template>
      </button>

      <div class="recaudo__sellos">
        <span>
          <Icono nombre="candado" :size="11" />
          Cifrado Bancario SSL 256-bit
        </span>
        <span>
          <Icono nombre="escudo" :size="11" />
          Regulado por ACH Colombia S.A.
        </span>
        <span>
          <Icono nombre="escudo" :size="11" />
          Superintendencia Financiera
        </span>
      </div>
    </form>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import Icono from './Icono.vue'
import { CANALES, usePagoStore } from '@/dominios/pagos/store'
import { formatearPesos } from '@/utils/formato'

const pagoStore = usePagoStore()

const total = computed(() => (pagoStore.cuota ? pagoStore.cuota.total : 0))

const pagar = async () => {
  await pagoStore.pagar()
}
</script>
