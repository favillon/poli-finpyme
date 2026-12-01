// dominios/sesion/store.js

import { defineStore } from 'pinia'
import { sesionApi } from './api'
import { useEmpresaStore } from '@/dominios/empresa/store'

export const useSesionStore = defineStore('sesion', {
  state: () => ({
    email: '',
    autenticada: false,
    codigoSolicitado: false,
    codigoDemo: '',
    enviando: false,
    error: null
  }),

  actions: {
    async solicitarCodigo(email) {
      try {
        this.enviando = true
        this.error = null

        const { data } = await sesionApi.solicitarCodigo(email)

        this.email = email
        this.codigoSolicitado = true
        this.codigoDemo = data.codigoDemo

        return true
      } catch (error) {
        this.error = error.message
        return false
      } finally {
        this.enviando = false
      }
    },

    async verificarCodigo(email, password, codigo) {
      try {
        this.enviando = true
        this.error = null

        const { data } = await sesionApi.verificarCodigo({
          email,
          password,
          codigo
        })

        this.autenticada = true
        this.email = data.email

        // Atajo de la demo: una empresa que ya inició sesión entra verificada.
        useEmpresaStore().iniciarSesionDemo(data.email)

        return true
      } catch (error) {
        this.error = error.message
        return false
      } finally {
        this.enviando = false
      }
    },

    cerrarSesion() {
      this.autenticada = false
      this.codigoSolicitado = false
      this.codigoDemo = ''
      this.error = null
      useEmpresaStore().reiniciar()
    }
  }
})
