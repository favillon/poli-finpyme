// dominios/cuenta/store.js

import { defineStore } from 'pinia'

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export const useCuentaStore = defineStore('cuenta', {
  state: () => ({
    usuario: {
      nombre: 'Carlos Mendoza',
      cargo: 'Representante Legal',
      iniciales: 'CM'
    },

    empresa: {
      nombre: 'Ferretería El Progreso S.A.S',
      nit: '901.458.210-4',
      verificada: true,
      decreto: 'Decreto 957 de 2019',
      lineaAtencion: '01 8000 942 300'
    },

    proximoVencimiento: {
      monto: 850000,
      cuota: 5,
      dias: 12,
      fecha: 'Oct 2024',
      estado: 'Al día',
      pagada: false
    },

    credito: {
      codigo: 'MCR-7781',
      saldoCapital: 6800000,
      amortizado: 3200000,
      total: 10000000,
      tea: 24.8,
      plazoMeses: 7
    },

    cupo: {
      monto: 15000000,
      tasaMes: 1.81,
      estado: 'Inmediato',
      nota: 'Vence: Sin vigencia por buen comportamiento crediticio.',
      desembolso: 'Desembolsos en menos de 24 horas hábiles'
    },

    solicitud: {
      id: 'FT-2024-892',
      estado: 'En trámite',
      monto: 15000000,
      plazo: '24 Meses',
      destino: 'Capital de Trabajo (Inventario)',
      radicado: '23 Oct 2024, 10:30 AM',
      pasoActual: 3,
      pasos: [
        { titulo: 'Radicación', detalle: 'Completado · 2 Oct', estado: 'hecho' },
        {
          titulo: 'Validación Fiscal',
          detalle: 'RUT & CC Verificadas',
          estado: 'hecho'
        },
        {
          titulo: 'Análisis de Riesgo',
          detalle: 'En curso · Et. 4-6 hrs',
          estado: 'activo'
        },
        {
          titulo: 'Firma Digital',
          detalle: 'Pagaré Documento',
          estado: 'pendiente'
        },
        { titulo: 'Desembolso', detalle: '5 Días Hábiles', estado: 'pendiente' }
      ],
      nota: 'El comité de crédito está leyendo la declaración de renta y extractos bancarios de los últimos 3 meses. No requerirá levantamiento de conformación.'
    },

    asesor: {
      nombre: 'Andrés Ramírez Gómez',
      cargo: 'Director de Negocios Nacionales'
    },

    certificados: [
      {
        id: 'extracto-sep',
        documento: 'Extracto Mensual · Septiembre 2024',
        tipo: 'Extracto de Cuenta',
        fecha: '30 Sep 2024',
        formato: 'PDF'
      },
      {
        id: 'amortizacion',
        documento: 'Plan de Amortización',
        tipo: 'Amortización',
        fecha: 'Vigente',
        formato: 'XLSX'
      },
      {
        id: 'retencion-2023',
        documento: 'Certificado Tributario · Retención en la Fuente',
        tipo: 'Fiscal / Impuestos',
        fecha: '31 Dic 2023',
        formato: 'PDF'
      },
      {
        id: 'saldo-dia',
        documento: 'Certificado de Saldo al Día',
        tipo: 'Comercial',
        fecha: 'Hoy (Automático)',
        formato: 'Generar',
        generado: false
      }
    ],

    canales: [
      {
        id: 'pse',
        nombre: 'Botón PSE Empresarial',
        detalle: 'Acreditación Inmediata',
        icono: 'banco'
      },
      {
        id: 'bancolombia',
        nombre: 'Convenio Corresponsal Bancolombia',
        detalle: 'Convenio No. 89201',
        icono: 'credito'
      },
      {
        id: 'ach',
        nombre: 'Transferencia ACH / PSE Interbancario',
        detalle: 'Certificar desde',
        icono: 'transferir'
      }
    ],

    simulacion: null,
    mensaje: null,
    cargando: false,
    error: null
  }),

  getters: {
    saldoPendiente: (state) =>
      state.credito.total - state.credito.amortizado,

    cuotaSimulada: (state) => {
      if (!state.simulacion) return null

      const interes = state.simulacion.monto * (state.cupo.tasaMes / 100)
      return Math.round(interes + state.simulacion.monto / state.simulacion.plazo)
    }
  },

  actions: {
    async pagarCuota() {
      try {
        this.cargando = true
        this.error = null
        await esperar(800)

        this.proximoVencimiento.pagada = true
        this.proximoVencimiento.estado = 'Pagada'
        this.credito.amortizado += this.proximoVencimiento.monto
        this.credito.saldoCapital = Math.max(
          0,
          this.credito.saldoCapital - this.proximoVencimiento.monto
        )
        this.mensaje = 'Pago aplicado por PSE. La cuota quedó acreditada.'

        return true
      } catch (error) {
        this.error = error.message
        return false
      } finally {
        this.cargando = false
      }
    },

    simularDesembolso(monto = this.cupo.monto, plazo = 24) {
      this.simulacion = { monto, plazo }
      this.mensaje = `Simulación lista para ${plazo} meses.`
    },

    cerrarSimulacion() {
      this.simulacion = null
    },

    descargarCertificado(certificado) {
      this.mensaje = `Descarga simulada · ${certificado.documento} (${certificado.formato}). En producción el archivo lo entrega el backend.`
    },

    eliminarMensaje() {
      this.mensaje = null
    }
  }
})
