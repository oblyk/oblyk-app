import { defineStore } from 'pinia'

// Pages the back arrow can return to, in the order they were visited: { path, fullPath, position }.
// `position` is the rank of the page in the browser history. Filled by plugins/10.back-stack.js.
export const useNavigationStore = defineStore('navigation', {
  state: () => ({
    pages: []
  }),

  getters: {
    // Last page other than `path`
    previousPage: state => path => state.pages.findLast(page => page.path !== path) || null
  },

  actions: {
    // The current page replaces the ones at the same rank or after: pages left by going back, and previous tab
    // when the tabs replace each other
    visit ({ path, fullPath, position }, inBackStack = true) {
      const pages = this.pages.filter(page => page.position < position)
      if (inBackStack) {
        // Page already visited: what follows it is forgotten, going back never loops between two pages
        const index = pages.findIndex(page => page.path === path)
        if (index !== -1) { pages.length = index }
        pages.push({ path, fullPath, position })
      }
      this.pages = pages
    },

    forget (pages) {
      this.pages = this.pages.filter(page => !pages.includes(page))
    }
  }
})
