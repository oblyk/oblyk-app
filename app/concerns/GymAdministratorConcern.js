import { useApiResource } from '~/composables/useApiResource'

export function useGymAdministratorConcern () {
  const { gymAdministrator, gymAdministratorPending, gymAdministratorError, refreshGymAdministrator } = useApiResource('gymAdministrator', params => `/gyms/${params.gymId}/gym_administrators/${params.gymAdministratorId}`, { notFoundError: true })
  return { gymAdministrator, gymAdministratorPending, gymAdministratorError, refreshGymAdministrator }
}

export const GymAdministratorConcern = {}
