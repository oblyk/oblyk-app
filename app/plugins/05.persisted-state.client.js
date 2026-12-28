// Persists Pinia stores in localStorage, under the "vuex" key (one object per store id): the key is kept so
// that preferences saved by earlier versions of the app (theme, environment…) are restored.
//
// The saved state is only applied after hydration: applying it before would give the client a rendering
// different from the server one (hydration errors).
const STORAGE_KEY = 'vuex'
// Event stores: their state (message, pushKey) triggers a toast on every change. Restoring them on startup
// would replay the last toast ("… added to your publication"). They are not persisted.
// Navigation store: specific to each browser tab, plugins/10.back-stack.js keeps it in sessionStorage.
const NOT_PERSISTED = ['appSnackbarPusher', 'navigation']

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
      // Only the keys known by the store (the storage may hold old keys)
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
