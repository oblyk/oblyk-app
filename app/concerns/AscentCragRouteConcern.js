import { useApiResource } from '~/composables/useApiResource'

// Chargement de `ascentCragRoute` (ancien fetch() du concern) : à appeler dans setup() de la page
export function useAscentCragRouteConcern () {
  return useApiResource('ascentCragRoute', params => `/ascent_crag_routes/${params.ascentCragRouteId}`)
}

export const AscentCragRouteConcern = {
}
