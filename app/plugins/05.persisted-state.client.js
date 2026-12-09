// Remplace plugins/persisted-state.client.js (vuex-persistedstate) sans nouvelle dépendance.
// Même stockage : localStorage, clé « vuex », un objet par module (= id du store Pinia). Les préférences
// enregistrées par Nuxt 2 (thème, hubs…) sont donc reprises, et inversement.
//
// L'état sauvegardé n'est appliqué qu'après l'hydratation : l'appliquer avant donnerait au client un rendu
// différent de celui du serveur (erreurs d'hydratation). En Nuxt 2, le layout réappliquait déjà le thème
// après le montage.
const STORAGE_KEY = 'vuex'
// Stores d'événements : leur état (message, pushKey) déclenche un toast à chaque changement. Les restaurer
// au démarrage rejouait le dernier toast (« … ajouté à votre publication »). Ils ne sont pas persistés.
const NOT_PERSISTED = ['appSnackbarPusher']

function readStorage () {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}
  } catch {
    return {}
  }
}

export default defineNuxtPlugin((nuxtApp) => {
  const restore = (store) => {
    if (NOT_PERSISTED.includes(store.$id)) { return }
    const saved = readStorage()[store.$id]
    if (saved && typeof saved === 'object') {
      // Seulement les clés connues du store (le stockage peut contenir d'anciennes clés)
      const patch = {}
      for (const key of Object.keys(store.$state)) {
        if (key in saved) { patch[key] = saved[key] }
      }
      store.$patch(patch)
    }
    store.$subscribe((_mutation, state) => {
      const all = readStorage()
      all[store.$id] = JSON.parse(JSON.stringify(state))
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
    }, { detached: true })
  }

  nuxtApp.$pinia.use(({ store }) => {
    if (nuxtApp.isHydrating) {
      nuxtApp.hooks.hookOnce('app:suspense:resolve', () => restore(store))
    } else {
      restore(store)
    }
  })
})
