// Port Pinia du module Vuex store/ascentsPusher.js : mêmes noms d'état, getters et actions
import { defineStore } from 'pinia'

export const useAscentsPusherStore = defineStore('ascentsPusher', {
  state: () => ({
    gymRoutesAscents: {},
    cragRoutesAscents: {},
    sprayWallRoutesAscents: {}
  }),

  // Getters Vuex homonymes de l'état (gymRoutesAscents…) : en Pinia, un getter ne peut pas porter le nom
  // d'une clé d'état. On lit directement l'état (store.gymRoutesAscents), ce qui revient au même.

  actions: {
    updateGymAscents (payload) {
      this.gymRoutesAscents = {}
      for (const gymRouteId in payload) {
        this.gymRoutesAscents[gymRouteId] = payload[gymRouteId]
      }
    },

    updateSprayWallRouteAscents (payload) {
      this.sprayWallRoutesAscents = {}
      for (const sprayWallRouteId in payload) {
        this.sprayWallRoutesAscents[sprayWallRouteId] = payload[sprayWallRouteId]
      }
    }
  }
})
