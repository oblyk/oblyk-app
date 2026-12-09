// localforage : cache IndexedDB des voies de salle (remplace @nuxtjs/localforage).
// Même interface qu'en Nuxt 2 : this.$localforage.gymRoutes.getItem / setItem / removeItem / clear.
// Plugin client uniquement : IndexedDB n'existe pas côté serveur, et tous les usages sont dans des méthodes
// appelées après le montage.
import localforage from 'localforage'

export default defineNuxtPlugin(() => {
  const gymRoutes = localforage.createInstance({
    name: 'OblykDatabase',
    storeName: 'gymRoutes'
  })

  return { provide: { localforage: { gymRoutes } } }
})
