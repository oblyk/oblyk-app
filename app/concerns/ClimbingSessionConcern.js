import { useApiResource } from '~/composables/useApiResource'

export function useClimbingSessionConcern () {
  const { climbingSession, climbingSessionPending, climbingSessionError, refreshClimbingSession } = useApiResource('climbingSession', params => `/current_users/climbing_sessions/${params.sessionDate}`, { notFoundError: true })
  return { climbingSession, climbingSessionPending, climbingSessionError, refreshClimbingSession }
}

export const ClimbingSessionConcern = {}
