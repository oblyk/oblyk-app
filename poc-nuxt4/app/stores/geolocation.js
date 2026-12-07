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
      // Anomalie reprise telle quelle de Nuxt 2 : `latitude` est remise à null deux fois, `longitude` jamais
      this.latitude = null
      this.latitude = null
      this.status = 'deactivate'
    }
  }
})
