// Port Pinia du module Vuex store/contestToken.js
import { defineStore } from 'pinia'

export const useContestTokenStore = defineStore('contestToken', {
  state: () => ({
    contestTokens: {}
  }),

  getters: {
    getContestToken: state => contestId => state.contestTokens[contestId]
  },

  actions: {
    setContestToken (params) {
      this.contestTokens[params.contestId] = params.token
    },

    resetToken (contestId) {
      this.contestTokens[contestId] = null
    }
  }
})
