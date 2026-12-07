// Port Pinia du module Vuex store/appSnackbarPusher.js
import { defineStore } from 'pinia'

export const useAppSnackbarPusherStore = defineStore('appSnackbarPusher', {
  state: () => ({
    message: '',
    color: 'success',
    to: null,
    pushKey: 0
  }),

  getters: {
    appSnackbar: state => ({
      message: state.message,
      color: state.color,
      to: state.to
    })
  },

  actions: {
    pushAppSnackbar (payload) {
      this.to = payload.to || null
      this.message = payload.message
      this.color = payload.color || 'success'
      this.pushKey += 1
    }
  }
})
