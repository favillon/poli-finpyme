// Este Store controla todo el ciclo de vida de una solicitud de microcrédito.

// dominios/solicitud/store.js

import { defineStore } from 'pinia'

export const useSolicitudStore = defineStore('solicitud', {
  state: () => ({
    borrador: {},
    estado: 'Borrador',
    simulacion: null,
    cargando: false
  }),

  actions: {
    guardarPaso(datos) {
      this.borrador = {
        ...this.borrador,
        ...datos
      }
    },

    enviarSolicitud() {
      this.estado = 'Enviada'
    }
  }
})
