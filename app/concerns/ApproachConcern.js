import { useApiResource } from '~/composables/useApiResource'

export function useApproachConcern () {
  const { approach, approachPending, approachError, refreshApproach } = useApiResource('approach', params => `/public/crags/${params.cragId}/approaches/${params.approachId}`, { notFoundError: true })
  return { approach, approachPending, approachError, refreshApproach }
}

export const ApproachConcern = {}
