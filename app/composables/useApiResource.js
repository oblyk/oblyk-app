// Remplace le hook fetch() de Nuxt 2 des concerns et des pages (lot 2.4 de la migration Nuxt 4).
//
// Une option `setup` n'est pas fusionnée depuis un mixin (Vue 3) : le chargement passe donc par ce composable,
// appelé dans le setup() de la page. Le reste du concern (computed, head(), messages i18n) reste un mixin.
//
//   export function useCragConcern () {
//     const { crag, cragPending, cragError, refreshCrag } = useApiResource('crag', params => `/public/crags/${params.cragId}`)
//     return { crag, cragPending, cragError, refreshCrag }
//   }
//
//   export default {
//     mixins: [CragConcern],
//     setup () { return useCragConcern() }
//   }
//
// Les clés renvoyées sont calculées à partir de `name` : l'IDE ne peut pas les deviner. Toujours les lire par
// décomposition puis les renvoyer sous leur nom (comme ci-dessus), jamais `return useApiResource(…)` ni
// `...useApiResource(…)` dans un setup(), sinon `crag`, `cragPending`… sont signalés « unresolved » dans la page.
//
// Correspondances avec Nuxt 2 :
//   - this.crag              → `crag` (ref renvoyée par setup, lue et modifiable via this.crag comme avant) ;
//   - $fetchState.pending    → `cragPending` (un nom commençant par $ n'est pas exposé par setup) ;
//   - $fetchState.error      → `cragError` ;
//   - this.$fetch()          → `refreshCrag()`.
//
// `lazy: true` garde le comportement de Nuxt 2 : la navigation côté client n'attend pas l'API (squelette
// affiché), le rendu serveur l'attend (page complète pour le SEO).
// La clé contient l'URL : deux composants qui chargent la même ressource partagent la donnée et la requête
// (ex. la page falaise et sa page d'édition), et un changement de paramètre relance la requête.
import OblykApi from '~/services/oblyk-api/OblykApi'

/**
 * @param {string} name nom de la propriété exposée (ex. 'crag')
 * @param {(params: object) => string|null} path URL de l'API (relative à /api/v1) à partir des paramètres de
 *   la route ; `null` : pas de requête, la donnée vaut null
 * @param {object} [options]
 * @param {object} [options.query] paramètres de requête (passés à OblykApi.get)
 * @param {() => any} [options.initial] valeur avant chargement (null par défaut), comme la valeur initiale
 *   que la page donnait dans data() en Nuxt 2 (ex. `() => []`)
 * @param {boolean} [options.notFoundError] when the API answers 404, show the 404 error page (HTTP status 404
 *   on server-side rendering) instead of rendering the page without its resource
 */
export function useApiResource (name, path, { query = undefined, initial = () => null, notFoundError = false } = {}) {
  const route = useRoute()
  const nuxtApp = useNuxtApp()
  const { $axios, $auth } = nuxtApp
  const url = () => path(route.params)
  const capitalizedName = name.charAt(0).toUpperCase() + name.slice(1)

  const { data, pending, error, refresh } = useAsyncData(
    () => `${name}:${url() || 'none'}${query ? `?${JSON.stringify(query)}` : ''}`,
    () => {
      const resourceUrl = url()
      if (!resourceUrl) { return Promise.resolve(null) }
      return new OblykApi($axios, $auth)
        .get(resourceUrl, query)
        .then(resp => resp.data)
        .catch(async (err) => {
          if (notFoundError && err?.response?.status === 404) {
            // The Nuxt context is lost after an await: showError needs it to reach the payload
            nuxtApp.runWithContext(() => showError({ statusCode: 404 }))
            // Client side, the error page is loaded asynchronously and the current page stays rendered
            // meanwhile: keep the resource pending until the error is cleared, otherwise the page template
            // renders with a null resource and crashes
            if (import.meta.client) {
              await new Promise(resolve => nuxtApp.hooks.hookOnce('app:error:cleared', resolve))
            }
          }
          throw err
        })
    },
    { lazy: true, default: initial }
  )

  return {
    [name]: data,
    [`${name}Pending`]: pending,
    [`${name}Error`]: error,
    [`refresh${capitalizedName}`]: refresh
  }
}
