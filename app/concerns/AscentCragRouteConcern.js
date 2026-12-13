import { useApiResource } from '~/composables/useApiResource'

export function useAscentCragRouteConcern () {
  const { ascentCragRoute, ascentCragRoutePending, ascentCragRouteError, refreshAscentCragRoute } = useApiResource('ascentCragRoute', params => `/ascent_crag_routes/${params.ascentCragRouteId}`, { notFoundError: true })
  return { ascentCragRoute, ascentCragRoutePending, ascentCragRouteError, refreshAscentCragRoute }
}

export const AscentCragRouteConcern = {}
