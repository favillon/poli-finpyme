// dominios/cuenta/store.js

import { defineStore } from 'pinia'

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
      lineaAtencion: '01 8000 942 300',
      direccion: 'Calle 45 # 12-08, Bogotá D.C.',
      actividad: 'Comercio al por menor de ferretería',
      constitucion: '12 Mar 2019'
    },

    cupo: {
      monto: 15000000,
      tasaMes: 1.81,
      estado: 'Inmediato',
      nota: 'Vence: Sin vigencia por buen comportamiento crediticio.',
      desembolso: 'Desembolsos en menos de 24 horas hábiles'
    },

    documentos: [
      {
        id: 'rut',
        nombre: 'RUT DIAN actualizado',
        tipo: 'Tributario',
        fecha: '15 Oct 2024',
        estado: 'Aprobado'
      },
      {
        id: 'camara',
        nombre: 'Certificado de Cámara de Comercio',
        tipo: 'Legal',
        fecha: '02 Oct 2024',
        estado: 'Aprobado'
      },
      {
        id: 'eeff',
        nombre: 'Estados financieros 2025',
        tipo: 'Contable',
        fecha: '20 Sep 2025',
        estado: 'Aprobado'
      },
      {
        id: 'bancaria',
        nombre: 'Certificación bancaria',
        tipo: 'Financiero',
        fecha: '—',
        estado: 'Pendiente'
      }
    ],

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
    error: null
  }),

  getters: {
    cuotaSimulada: (state) => {
      if (!state.simulacion) return null

      const interes = state.simulacion.monto * (state.cupo.tasaMes / 100)
      return Math.round(interes + state.simulacion.monto / state.simulacion.plazo)
    }
  },

  actions: {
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

    descargarDocumento(documento) {
      if (documento.estado !== 'Aprobado') {
        this.mensaje = `${documento.nombre} aún está en revisión.`
        return
      }

      this.mensaje = `Descarga simulada · ${documento.nombre}. En producción el archivo lo entrega el backend.`
    },

    descargarExpediente() {
      this.mensaje =
        'Expediente completo generado (simulado): 3 documentos aprobados, 1 pendiente.'
    },

    eliminarMensaje() {
      this.mensaje = null
    }
  }
})
