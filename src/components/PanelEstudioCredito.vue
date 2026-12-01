<template>
  <div class="columna-lateral">
    <!-- Solicitud en estudio -->
    <section class="card panel-estudio" aria-labelledby="titulo-estudio">
      <header class="panel-estudio__cabecera">
        <h2 id="titulo-estudio" class="panel-estudio__titulo">
          Solicitud en Estudio
        </h2>
        <span class="pastilla pastilla--alerta">{{ solicitud.estado }}</span>
      </header>

      <p class="panel-estudio__radicado">
        Radicado reciente <strong>#{{ solicitud.radicado }}</strong>
      </p>

      <dl class="panel-estudio__datos">
        <div>
          <dt>Línea</dt>
          <dd>{{ solicitud.linea }}</dd>
        </div>
        <div>
          <dt>Monto</dt>
          <dd>{{ formatearPesos(solicitud.monto) }}</dd>
        </div>
        <div>
          <dt>Cupo Solicitado</dt>
          <dd>{{ formatearPesos(solicitud.cupoSolicitado) }} COP</dd>
        </div>
      </dl>

      <p class="etiqueta-mini panel-estudio__rotulo">
        Cronograma en tiempo real
      </p>

      <ol class="panel-estudio__pasos">
        <li
          v-for="paso in solicitud.pasos"
          :key="paso.titulo"
          class="panel-estudio__paso"
          :class="`panel-estudio__paso--${paso.estado}`"
        >
          <span class="panel-estudio__circulo">
            <Icono
              v-if="paso.estado !== 'pendiente'"
              nombre="check"
              :size="9"
              :grosor="3.4"
            />
            <template v-else>·</template>
          </span>
          <div>
            <strong>{{ paso.titulo }}</strong>
            <p>{{ paso.detalle }}</p>
          </div>
        </li>
      </ol>

      <button class="btn btn--contorno btn--compacto" type="button" @click="creditoStore.verDocumentos()">
        Ver Documentos Aportados
      </button>
    </section>

    <!-- Mesa de asignación -->
    <section class="card panel-asesora" aria-labelledby="titulo-asesora">
      <h2 id="titulo-asesora" class="panel-asesora__titulo">
        Mesa de Asignación Corporativa
      </h2>

      <div class="panel-asesora__perfil">
        <span class="lateral__avatar lateral__avatar--asesor" aria-hidden="true">
          {{ asesora.iniciales }}
        </span>
        <div>
          <strong>{{ asesora.nombre }}</strong>
          <span>{{ asesora.cargo }}</span>
        </div>
      </div>

      <ul class="panel-asesora__contacto">
        <li>
          <Icono nombre="correo" :size="12" />
          {{ asesora.correo }}
        </li>
        <li>
          <Icono nombre="telefono" :size="12" />
          {{ asesora.telefono }}
        </li>
        <li>
          <Icono nombre="mensaje" :size="12" />
          {{ asesora.whatsapp }}
        </li>
      </ul>

      <div class="panel-asesora__acciones">
        <button class="btn btn--contorno btn--compacto" type="button" @click="escribir">
          <Icono nombre="correo" :size="12" />
          Mensaje
        </button>
        <button class="btn btn--exito btn--compacto" type="button" @click="contactar">
          <Icono nombre="telefono" :size="12" />
          Contactar
        </button>
      </div>
    </section>

    <!-- Certificado -->
    <section class="card panel-certificado" aria-labelledby="titulo-certificado">
      <span class="panel-certificado__icono" aria-hidden="true">
        <Icono nombre="certificado" :size="18" />
      </span>

      <h2 id="titulo-certificado" class="panel-certificado__titulo">
        Certificado de Saldo e Intereses
      </h2>

      <p class="panel-certificado__texto">
        Acreditación oficial del certificado de retención y deuda tributaria con
        firma digital certificada en línea.
      </p>

      <p v-if="certificado.expedido" class="panel-certificado__estado">
        Expedido el {{ certificado.fecha }}
      </p>

      <button
        class="btn btn--primario btn--compacto"
        type="button"
        @click="creditoStore.generarCertificado()"
      >
        <Icono nombre="descarga" :size="13" />
        Expedir Certificado Fiscal
      </button>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import Icono from './Icono.vue'
import { useCreditoStore } from '@/dominios/credito/store'
import { formatearPesos } from '@/utils/formato'

const creditoStore = useCreditoStore()

const solicitud = computed(() => creditoStore.solicitud)
const asesora = computed(() => creditoStore.asesora)
const certificado = computed(() => creditoStore.certificado)

const escribir = () => {
  creditoStore.mensaje = `Redactando mensaje para ${asesora.value.nombre}...`
}

const contactar = () => {
  creditoStore.mensaje = `Llamada programada con ${asesora.value.nombre}.`
}
</script>
