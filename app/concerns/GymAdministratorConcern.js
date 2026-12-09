import { useApiResource } from '~/composables/useApiResource'

// Chargement de `gymAdministrator` (ancien fetch() du concern) : à appeler dans setup() de la page
export function useGymAdministratorConcern () {
  return useApiResource('gymAdministrator', params => `/gyms/${params.gymId}/gym_administrators/${params.gymAdministratorId}`)
}

export const GymAdministratorConcern = {
}
