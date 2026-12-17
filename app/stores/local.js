import { defineStore } from 'pinia'

export const useLocalStore = defineStore('local', {
  state: () => ({
    lang: 'fr'
  }),

  getters: {
    getLang: state => state.lang
  },

  actions: {
    changeLang (lang) {
      this.lang = lang
    }
  }
})
