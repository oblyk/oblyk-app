import { useApiResource } from '~/composables/useApiResource'

export function useCragRouteConcern () {
  const { cragRoute, cragRoutePending, cragRouteError, refreshCragRoute } = useApiResource('cragRoute', params => `/public/crags/${params.cragId}/crag_routes/${params.cragRouteId}`, { notFoundError: true })
  return { cragRoute, cragRoutePending, cragRouteError, refreshCragRoute }
}

export const CragRouteConcern = {}
