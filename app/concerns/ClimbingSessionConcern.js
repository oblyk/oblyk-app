import { useApiResource } from '~/composables/useApiResource'

// Chargement de `climbingSession` (ancien fetch() du concern) : à appeler dans setup() de la page
export function useClimbingSessionConcern () {
  return useApiResource('climbingSession', params => `/current_users/climbing_sessions/${params.sessionDate}`)
}

export const ClimbingSessionConcern = {
}
