import { useApiResource } from '~/composables/useApiResource'

// Chargement de `approach` (ancien fetch() du concern) : à appeler dans setup() de la page
export function useApproachConcern () {
  return useApiResource('approach', params => `/public/crags/${params.cragId}/approaches/${params.approachId}`)
}

export const ApproachConcern = {
}
