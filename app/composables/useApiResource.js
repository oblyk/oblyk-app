// Loads the resource of a concern or a page.
//
// A `setup` option is not merged from a mixin: loading goes through this composable, called in the page's
// setup(). The rest of the concern (computed, head()) stays a mixin.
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
// The returned keys are computed from `name`: the IDE cannot guess them. Always destructure them and return
// them under their own name (as above), never `return useApiResource(…)` or `...useApiResource(…)` in a
// setup(), otherwise `crag`, `cragPending`… are reported as "unresolved" in the page.
//
// Returned values: `crag` (ref, readable and writable through this.crag), `cragPending`, `cragError`,
// `refreshCrag()`.
//
// `lazy: true`: client-side navigation does not wait for the API (skeleton displayed), server rendering
// does (full page for SEO).
// The key contains the URL: two components loading the same resource share the data and the request
// (e.g. the crag page and its edit page), and a parameter change runs the request again.
import OblykApi from '~/services/oblyk-api/OblykApi'

/**
 * @param {string} name name of the exposed property (e.g. 'crag')
 * @param {(params: object) => string|null} path API URL (relative to /api/v1) built from the route
 *   parameters; `null`: no request, the data is null
 * @param {object} [options]
 * @param {object} [options.query] query parameters (passed to OblykApi.get)
 * @param {() => any} [options.initial] value before loading (null by default, e.g. `() => []`)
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
