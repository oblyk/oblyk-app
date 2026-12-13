import { useApiResource } from '~/composables/useApiResource'

export function useParkConcern () {
  const { park, parkPending, parkError, refreshPark } = useApiResource('park', params => `/public/crags/${params.cragId}/parks/${params.parkId}`)
  return { park, parkPending, parkError, refreshPark }
}

export const ParkConcern = {}
