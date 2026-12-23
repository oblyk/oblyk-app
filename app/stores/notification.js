import { defineStore } from 'pinia'

export const useNotificationStore = defineStore('notification', {
  state: () => ({
    newNotification: false
  }),

  getters: {
    haveNewNotification: state => state.newNotification
  },

  actions: {
    changeNotificationStatus (newNotification) {
      this.newNotification = newNotification
    }
  }
})
