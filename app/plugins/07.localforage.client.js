// localforage: IndexedDB cache of gym routes (this.$localforage.gymRoutes.getItem / setItem / removeItem / clear).
// Client-only plugin: IndexedDB does not exist server side, and every use is in methods called after mounting.
import localforage from 'localforage'

export default defineNuxtPlugin(() => {
  const gymRoutes = localforage.createInstance({
    name: 'OblykDatabase',
    storeName: 'gymRoutes'
  })

  return { provide: { localforage: { gymRoutes } } }
})
