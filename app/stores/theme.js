// Port Pinia du module Vuex store/theme.js
import { defineStore } from 'pinia'

export const useThemeStore = defineStore('theme', {
  state: () => ({
    theme: 'light'
  }),

  getters: {
    getTheme: state => state.theme
  },

  actions: {
    changeTheme (theme) {
      this.theme = theme
    }
  }
})
