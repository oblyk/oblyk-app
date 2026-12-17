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
      this.latitude = null
      this.longitude = null
      this.status = 'deactivate'
    }
  }
})
