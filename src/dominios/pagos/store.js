// dominios/pagos/store.js

import { defineStore } from 'pinia'
import { useCreditoStore } from '@/dominios/credito/store'

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export const BANCOS = [
  'Bancolombia',
  'Banco de Bogotá',
  'Davivienda',
  'BBVA Colombia',
  'Banco Popular',
  'Scotiabank Colpatria',
  'Banco de Occidente',
  'Banco Caja Social',
  'Banco Agrario',
  'Banco AV Villas',
  'Itaú',
  'Banco Falabella',
  'Nu Colombia',
  'Lulo Bank'
]

export const CANALES = [
  {
    id: 'pse',
    titulo: '1. PSE Débito',
    detalle: 'Débito automático desde tu cuenta bancaria',
    icono: 'banco'
  },
  {
    id: 'transferencia',
    titulo: '2. Transferencia',
    detalle: 'SPEI / SWIFT · Redes de Pagos · ACH',
    icono: 'transferir'
  },
  {
    id: 'corresponsal',
    titulo: '3. Corresponsal',
    detalle: 'Efectivo en corresponsal Bancolombia',
    icono: 'tienda'
  }
]

export const usePagoStore = defineStore('pago', {
  state: () => ({
    canal: 'pse',
    banco: '',
    tipoTitular: 'juridica',
    correo: 'contactabilidad@ferreteriaelprogreso.co',
    certificadoAnual: { descargado: false },
    comprobante: null,
    procesando: false,
    error: null,
    mensaje: null
  }),

  getters: {
    bancos: () => BANCOS,

    cuota() {
      return useCreditoStore().proximaCuota
    },

    totalPagadas() {
      return useCreditoStore().tabla.filter((fila) => fila.estado === 'pagada')
        .length
    },

    historial() {
      return useCreditoStore()
        .tabla.filter((fila) => fila.estado === 'pagada')
        .slice(-3)
        .reverse()
        .map((fila) => ({
          numero: fila.numero,
          monto: fila.total,
          fecha: fila.fecha,
          referencia: `PSE-8642${fila.numero}`,
          estado: 'Aprobado'
        }))
    },

    correoValido: (state) =>
      /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(state.correo.trim()),

    puedePagar() {
      return Boolean(this.cuota) && Boolean(this.banco) && this.correoValido
    }
  },

  actions: {
    setCanal(canal) {
      this.canal = canal
      this.error = null
    },

    async pagar() {
      if (!this.cuota) {
        this.error = 'No hay cuotas pendientes de pago.'
        return false
      }

      if (!this.banco) {
        this.error = 'Selecciona la entidad bancaria para continuar.'
        return false
      }

      if (!this.correoValido) {
        this.error = 'El correo de facturación no es válido.'
        return false
      }

      const credito = useCreditoStore()
      const cuota = credito.proximaCuota

      try {
        this.procesando = true
        this.error = null
        await esperar(1200)

        credito.pagarCuota()

        this.comprobante = {
          referencia: `PSE-${Date.now().toString().slice(-6)}`,
          monto: cuota.total,
          cuota: cuota.numero,
          banco: this.banco,
          fecha: '30 Nov 2026 · 10:42 AM'
        }

        return true
      } catch (error) {
        this.error = error.message
        return false
      } finally {
        this.procesando = false
      }
    },

    descargarCertificadoAnual() {
      this.certificadoAnual.descargado = true
      this.mensaje =
        'Extracto consolidado anual generado (simulado). Incluye intereses y retenciones del año gravable.'
    },

    descargarComprobante(formato) {
      this.mensaje = `Comprobante ${formato} generado con firma digital (simulado).`
    },

    nuevoPago() {
      this.comprobante = null
      this.error = null
    },

    eliminarMensaje() {
      this.mensaje = null
    }
  }
})
