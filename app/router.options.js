// Défilement entre les pages : reprend la règle de l'ancien app/router.scrollBehavior.js (Nuxt 2).
// - page simple : retour en haut, sauf definePageMeta({ scrollToTop: false }) ;
// - page enfant (<nuxt-page> dans un parent, ex. onglets d'une falaise) : on garde la position
//   tant qu'on reste dans le même parent, sauf si une des pages a definePageMeta({ scrollToTop: true }).
// Le défilement par défaut de Nuxt 4 remonterait en haut à chaque changement d'onglet.
import { START_LOCATION } from 'vue-router'

function shouldScrollToTop (to, from) {
  if (to.matched.length === 1) {
    return to.matched[0].meta.scrollToTop !== false
  }
  // Parent différent de la page d'origine : on remonte en haut
  if (!from.matched.length || to.matched[0].path !== from.matched[0].path) {
    return true
  }
  return to.matched.some(record => record.meta.scrollToTop === true)
}

function hashPosition (hash) {
  try {
    if (document.querySelector(hash)) {
      return { el: hash }
    }
  } catch {
    // Sélecteur invalide : on ignore l'ancre
  }
  return null
}

export default {
  scrollBehavior (to, from, savedPosition) {
    // Premier chargement : le navigateur gère la position
    if (from === START_LOCATION && !savedPosition && !to.hash) {
      return false
    }

    // Même page, changement d'ancre seulement
    if (to.path === from.path) {
      return to.hash && to.hash !== from.hash ? hashPosition(to.hash) || false : false
    }

    if (!savedPosition && !to.hash && !shouldScrollToTop(to, from)) {
      return false
    }

    // On attend la fin du chargement de la nouvelle page (comme le défilement par défaut de Nuxt)
    const nuxtApp = useNuxtApp()
    return new Promise((resolve) => {
      nuxtApp.hooks.hookOnce('page:loading:end', () => {
        requestAnimationFrame(() => {
          if (savedPosition) {
            resolve(savedPosition)
          } else if (to.hash) {
            resolve(hashPosition(to.hash) || (shouldScrollToTop(to, from) ? { left: 0, top: 0 } : false))
          } else {
            resolve({ left: 0, top: 0 })
          }
        })
      })
    })
  }
}
