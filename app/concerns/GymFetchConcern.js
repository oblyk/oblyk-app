import { useApiResource } from '~/composables/useApiResource'

// Chargement de `gym` (ancien fetch() du concern) : à appeler dans setup() de la page
export function useGymFetchConcern () {
  return useApiResource('gym', params => `/gyms/${params.gymId}`)
}

export const GymFetchConcern = {
}
