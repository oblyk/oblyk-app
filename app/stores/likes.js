import { defineStore } from 'pinia'

export const useLikesStore = defineStore('likes', {
  state: () => ({
    likes: {}
  }),

  getters: {
    storedLikes: state => state.likes
  },

  actions: {
    storeLikes (likes) {
      this.likes = likes
    }
  }
})
