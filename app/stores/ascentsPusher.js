import { defineStore } from 'pinia'

export const useAscentsPusherStore = defineStore('ascentsPusher', {
  state: () => ({
    gymRoutesAscents: {},
    cragRoutesAscents: {},
    sprayWallRoutesAscents: {}
  }),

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
