import { useApiResource } from '~/composables/useApiResource'

// Chargement de `park` (ancien fetch() du concern) : à appeler dans setup() de la page
export function useParkConcern () {
  return useApiResource('park', params => `/public/crags/${params.cragId}/parks/${params.parkId}`)
}

export const ParkConcern = {
}
