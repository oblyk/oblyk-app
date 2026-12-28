import { defineStore } from 'pinia'

export const useOblykEnvironmentStore = defineStore('oblykEnvironment', {
  state: () => ({
    oblykEnvironment: null
  }),

  getters: {
    getOblykEnvironment: state => state.oblykEnvironment
  },

  actions: {
    changeOblykEnvironment (environment) {
      this.oblykEnvironment = environment
    }
  }
})
