import { useApiResource } from '~/composables/useApiResource'

// Chargement de `cragRoute` (ancien fetch() du concern) : à appeler dans setup() de la page
export function useCragRouteConcern () {
  return useApiResource('cragRoute', params => `/public/crags/${params.cragId}/crag_routes/${params.cragRouteId}`)
}

export const CragRouteConcern = {
}
