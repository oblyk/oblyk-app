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
import { RESOURCE_UNAVAILABLE } from '~/services/oblyk-api/resourceUnavailable'

const resourceError = status => createError(status === 404
  ? { statusCode: 404 }
  : { statusCode: 503, message: RESOURCE_UNAVAILABLE })

/**
 * @param {string} name name of the exposed property (e.g. 'crag')
 * @param {(params: object) => string|null} path API URL (relative to /api/v1) built from the route
 *   parameters; `null`: no request, the data is null
 * @param {object} [options]
 * @param {object} [options.query] query parameters (passed to OblykApi.get)
 * @param {() => any} [options.initial] value before loading (null by default, e.g. `() => []`)
 * @param {boolean} [options.notFoundError] the page cannot be displayed without this resource: when it cannot be
 *   loaded, show the error page instead (404, or 503 for any other failure; same HTTP status on server-side rendering)
 */
export function useApiResource (name, path, { query = undefined, initial = () => null, notFoundError = false } = {}) {
  const route = useRoute()
  const nuxtApp = useNuxtApp()
  const { $axios, $auth } = nuxtApp
  const url = () => path(route.params)
  const capitalizedName = name.charAt(0).toUpperCase() + name.slice(1)

  const key = () => `${name}:${url() || 'none'}${query ? `?${JSON.stringify(query)}` : ''}`

  const { data, pending, error, refresh } = useAsyncData(
    key,
    () => {
      const resourceUrl = url()
      if (!resourceUrl) { return Promise.resolve(null) }
      return new OblykApi($axios, $auth)
        .get(resourceUrl, query)
        .then(resp => resp.data)
        .catch((err) => {
          const status = err?.response?.status
          // Failed refresh: keep what is displayed, useAsyncData would replace it with the initial value
          if (import.meta.client && status !== 404 && nuxtApp.payload.data[key()]) {
            nuxtApp.$bus.emit('alertFromApiError', err, name)
            return data.value
          }
          if (import.meta.server && notFoundError && status !== 401) {
            const pageError = resourceError(status)
            // The Nuxt context is lost after an await: showError needs it to reach the payload
            nuxtApp.runWithContext(() => showError(pageError))
            throw pageError
          }
          throw err
        })
    },
    { lazy: true, default: initial }
  )

  // Client side, by a watcher and not when the request fails: the page may have been left in the meantime.
  // 401: the axios plugin leads to the sign-in page.
  if (import.meta.client && notFoundError) {
    watch(error, (err) => {
      if (err && err.statusCode !== 401) { showError(resourceError(err.statusCode)) }
    })
  }

  // The error page is loaded asynchronously and the current page stays rendered meanwhile: it must keep its skeleton,
  // its template crashes without the resource
  const pagePending = notFoundError ? computed(() => pending.value || !!error.value) : pending

  return {
    [name]: data,
    [`${name}Pending`]: pagePending,
    [`${name}Error`]: error,
    [`refresh${capitalizedName}`]: refresh
  }
}
