// dominios/credito/store.js

import { defineStore } from 'pinia'

const MESES = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic'
]

const formatearFecha = (fecha) =>
  `${fecha.getDate()} ${MESES[fecha.getMonth()]} ${fecha.getFullYear()}`

/**
 * Genera la tabla de amortización con capital fijo por tramo:
 * cuotas 1-4 amortizan $800.000 y las 8 restantes $850.000, de modo que
 * el total sea exactamente el monto original ($10.000.000).
 */
const generarTabla = ({ montoOriginal, cuotasPagadas, tasaMensual, totalCuotas }) => {
  const filas = []
  let saldo = montoOriginal

  for (let numero = 1; numero <= totalCuotas; numero++) {
    const capital = numero <= 4 ? 800000 : 850000
    const interes = Math.round(saldo * (tasaMensual / 100))
    const fodagpy = Math.round(saldo * 0.0015)

    filas.push({
      numero,
      fecha: formatearFecha(new Date(2025, 5 + numero - 1, 28)),
      capital,
      interes,
      fodagpy,
      total: capital + interes + fodagpy,
      saldo,
      estado:
        numero <= cuotasPagadas
          ? 'pagada'
          : numero === cuotasPagadas + 1
            ? 'pendiente'
            : 'proyectada'
    })

    saldo -= capital
  }

  return filas
}

export const useCreditoStore = defineStore('credito', {
  state: () => ({
    credito: {
      codigo: 'CR-7829',
      linea: 'Capital de Trabajo',
      estado: 'Al Día',
      montoOriginal: 10000000,
      cuotasPagadas: 4,
      totalCuotas: 12,
      tasaMensual: 1.8,
      desembolso: '28 May 2025',
      vencimiento: '28 May 2026',
      declaracionAlDia: true,
      diasRestantes: 5
    },

    solicitud: {
      radicado: 'FP-2024-892',
      estado: 'En Curso',
      linea: 'Expansión Local',
      monto: 15000000,
      cupoSolicitado: 25000000,
      pasos: [
        {
          titulo: 'Radicación y Validación DIAN',
          detalle: 'RUT y Extractos financieros validados · 23 Oct 2024',
          estado: 'hecho'
        },
        {
          titulo: 'Pre-aprobación Scoring Motor',
          detalle: 'Validado en el Buró de crédito · 23 Oct 2024',
          estado: 'hecho'
        },
        {
          titulo: 'Comité de Crédito & Cupo FODAGPY',
          detalle:
            'Asignación de cupo mensual con base en facturación proyectada · Oct 2024',
          estado: 'activo'
        },
        {
          titulo: 'Firma Pagaré Digital & Desembolso',
          detalle:
            'Giro directo vía ACH a cuenta de Ferretería El Progreso S.A.S.',
          estado: 'pendiente'
        }
      ]
    },

    asesora: {
      nombre: 'Valentina Ospina R.',
      cargo: 'Especialista Senior de Crédito PyME',
      iniciales: 'VR',
      correo: 'valentina.ospina@finpyme.com',
      telefono: 'PBX: 601 745 9800 Ext. 4120',
      whatsapp: 'Línea WhatsApp FinPyme: +57 320 445 1120'
    },

    certificado: {
      expedido: false,
      fecha: null
    },

    historial: [
      {
        codigo: 'CR-6512',
        linea: 'Capital de Trabajo',
        monto: 8000000,
        plazo: 12,
        desembolso: '12 Ene 2024',
        vencimiento: '12 Ene 2025',
        estado: 'Pagado',
        tasaMensual: 1.9
      },
      {
        codigo: 'CR-4890',
        linea: 'Compra de Inventario',
        monto: 5000000,
        plazo: 6,
        desembolso: '03 Jun 2023',
        vencimiento: '03 Dic 2023',
        estado: 'Pagado',
        tasaMensual: 2
      }
    ],

    mensaje: null
  }),

  getters: {
    tabla: (state) =>
      generarTabla({
        montoOriginal: state.credito.montoOriginal,
        cuotasPagadas: state.credito.cuotasPagadas,
        tasaMensual: state.credito.tasaMensual,
        totalCuotas: state.credito.totalCuotas
      }),

    proximaCuota() {
      return this.tabla.find((fila) => fila.estado === 'pendiente') ?? null
    },

    saldoCapital() {
      return this.tabla
        .filter((fila) => fila.estado !== 'pagada')
        .reduce((total, fila) => total + fila.capital, 0)
    },

    amortizadoTotal() {
      return this.tabla
        .filter((fila) => fila.estado === 'pagada')
        .reduce((total, fila) => total + fila.capital, 0)
    },

    porcentajeAvance() {
      return Math.round((this.amortizadoTotal / this.credito.montoOriginal) * 100)
    },

    cuotasRestantes() {
      return this.credito.totalCuotas - this.credito.cuotasPagadas
    },

    // Tasa efectiva anual equivalente a la tasa mensual vencida.
    tea() {
      return (Math.pow(1 + this.credito.tasaMensual / 100, 12) - 1) * 100
    }
  },

  actions: {
    pagarCuota() {
      const cuota = this.proximaCuota

      if (!cuota) {
        this.mensaje = 'No hay cuotas pendientes de pago.'
        return false
      }

      this.credito.cuotasPagadas += 1
      this.mensaje = `Cuota ${cuota.numero} pagada por $${cuota.total.toLocaleString('es-CO')}.`

      if (this.credito.cuotasPagadas === this.credito.totalCuotas) {
        this.credito.estado = 'Pagada'
        this.mensaje = 'Crédito pagado en su totalidad. ¡Felicitaciones!'
      }

      return true
    },

    exportar(formato) {
      this.mensaje = `Exportación ${formato} simulada: el archivo lo genera el backend.`
    },

    generarCertificado() {
      this.certificado.expedido = true
      this.certificado.fecha = '30 Nov 2026'
      this.mensaje = 'Certificado de saldo e intereses expedido con firma digital.'
    },

    verDocumentos() {
      this.mensaje =
        'Los documentos aportados (RUT, estados de cuenta) no se listan en esta demo.'
    },

    eliminarMensaje() {
      this.mensaje = null
    }
  }
})
