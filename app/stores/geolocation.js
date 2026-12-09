// Port Pinia du module Vuex store/geolocation.js (mêmes noms)
import { defineStore } from 'pinia'

export const useGeolocationStore = defineStore('geolocation', {
  state: () => ({
    latitude: null,
    longitude: null,
    status: null
  }),

  getters: {
    IAmGeolocated: state => state.longitude !== null && state.latitude !== null,
    localizationActivated: state => state.status === 'activate'
  },

  actions: {
    setLocation (data) {
      this.latitude = data.latitude
      this.longitude = data.longitude
    },

    activateLocation () {
      this.status = 'activate'
    },

    deactivateLocation () {
      // Nuxt 2 remettait `latitude` à null deux fois et jamais `longitude` (faute de frappe) : corrigé
      this.latitude = null
      this.longitude = null
      this.status = 'deactivate'
    }
  }
})
