import { useApiResource } from '~/composables/useApiResource'

export function useGymFetchConcern () {
  const { gym, gymPending, gymError, refreshGym } = useApiResource('gym', params => `/gyms/${params.gymId}`, { notFoundError: true })
  return { gym, gymPending, gymError, refreshGym }
}

export const GymFetchConcern = {}
