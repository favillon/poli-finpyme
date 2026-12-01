// Este Store controla todo el ciclo de vida de una solicitud de microcrédito.

// dominios/solicitud/store.js

import { defineStore } from 'pinia'

const DESTINOS = [
  {
    id: 'inventario',
    titulo: 'Compra de Inventario',
    detalle: 'Insumos de alta rotación para temporada',
    icono: 'caja'
  },
  {
    id: 'maquinaria',
    titulo: 'Maquinaria o Equipos',
    detalle: 'Herramientas y tecnología operativa',
    icono: 'maquinaria'
  },
  {
    id: 'nomina',
    titulo: 'Capital Nómina / Operativo',
    detalle: 'Salarios, prestaciones y proveedores',
    icono: 'personas'
  },
  {
    id: 'local',
    titulo: 'Adecuación de Local',
    detalle: 'Remodelación, vitrinas y bodegaje',
    icono: 'tienda'
  }
]

export const useSolicitudStore = defineStore('solicitud', {
  state: () => ({
    pasoActual: 2,

    borrador: {
      monto: 15000000,
      plazo: 12,
      destino: 'inventario'
    },

    estado: 'Borrador',
    simulacion: null,
    cargando: false,
    guardado: 'hace 1 min',

    tasaMensual: 1.8,
    montoMin: 2000000,
    montoMax: 25000000,
    montosSugeridos: [5000000, 8000000, 12000000, 15000000],
    plazos: [6, 12, 18, 24],
    destinos: DESTINOS,

    pasos: [
      { titulo: 'Negocio', estado: 'hecho' },
      { titulo: 'Monto y Plazo', estado: 'activo' },
      { titulo: 'Documentación', estado: 'pendiente' },
      { titulo: 'Confirmación y Firma', estado: 'pendiente' }
    ]
  }),

  getters: {
    montoValido: (state) =>
      state.borrador.monto >= state.montoMin &&
      state.borrador.monto <= state.montoMax,

    destinoActual: (state) =>
      state.destinos.find((destino) => destino.id === state.borrador.destino) ??
      state.destinos[0],

    // Proyección de la cuota con sistema francés + FODAGPY.
    proyeccion: (state) => {
      const monto = Number(state.borrador.monto) || 0
      const plazo = Number(state.borrador.plazo) || 12
      const i = state.tasaMensual / 100

      if (monto <= 0) return null

      const cuotaBase = (monto * i) / (1 - Math.pow(1 + i, -plazo))
      const interes = Math.round(monto * i)
      const fodagpy = Math.round(monto * 0.0015)
      const cuota = Math.round(cuotaBase) + fodagpy
      const capital = Math.round(cuotaBase) - interes

      const porcentaje = (valor) => Math.round((valor / cuota) * 1000) / 10

      return {
        monto,
        plazo,
        cuota,
        abonoCapital: capital,
        interes,
        fodagpy,
        estudio: 0,
        total: cuota * plazo,
        segmentos: [
          { etiqueta: 'Capital', valor: capital, porcentaje: porcentaje(capital) },
          { etiqueta: 'Interés', valor: interes, porcentaje: porcentaje(interes) },
          { etiqueta: 'FODAGPY', valor: fodagpy, porcentaje: porcentaje(fodagpy) }
        ]
      }
    }
  },

  actions: {
    guardarPaso(datos) {
      this.borrador = {
        ...this.borrador,
        ...datos
      }
      this.guardado = 'hace unos segundos'
    },

    setMonto(monto) {
      this.borrador.monto = Math.round(Number(monto) || 0)
      this.guardado = 'hace unos segundos'
    },

    setPlazo(plazo) {
      this.borrador.plazo = Number(plazo)
      this.guardado = 'hace unos segundos'
    },

    setDestino(destino) {
      this.borrador.destino = destino
      this.guardado = 'hace unos segundos'
    },

    enviarSolicitud() {
      this.estado = 'Enviada'
      this.pasoActual = 3
    }
  }
})
