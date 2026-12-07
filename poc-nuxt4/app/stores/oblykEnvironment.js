// Port Pinia du module Vuex store/oblykEnvironment.js : mêmes noms d'état, getters et actions
// (les mutations deviennent le corps des actions)
import { defineStore } from 'pinia'

export const useOblykEnvironmentStore = defineStore('oblykEnvironment', {
  state: () => ({
    oblykEnvironment: null,
    hubs: []
  }),

  getters: {
    getOblykEnvironment: state => state.oblykEnvironment,

    getPreviousHubs: state => (currentPath, hubPath, likeHubPath = false) => {
      if (currentPath === hubPath || likeHubPath) {
        let hubIndex = null
        for (const index in state.hubs) {
          if (state.hubs[index].hub === hubPath) {
            hubIndex = index
            break
          }
        }
        if (hubIndex > 0) {
          return state.hubs[hubIndex - 1].page
        } else if (state.hubs.length > 1) {
          return state.hubs[state.hubs.length - 1].page
        }
      } else {
        return hubPath
      }
    }
  },

  actions: {
    changeOblykEnvironment (environment) {
      this.oblykEnvironment = environment
    },

    pushHubs (payload) {
      this.hubs ||= []

      // Delete all path after current hub path
      if (this.hubs.length > 0) {
        for (const hubIndex in this.hubs) {
          if (this.hubs[hubIndex].hub === payload.hub) {
            this.hubs[hubIndex].page = payload.page
            this.hubs.length = parseInt(hubIndex) + 1
            return
          }
        }
      }

      // Push new path in hub
      this.hubs.push(payload)
    },

    clearHubs () {
      this.hubs = []
    }
  }
})
