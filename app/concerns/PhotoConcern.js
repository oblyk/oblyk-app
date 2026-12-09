import { useApiResource } from '~/composables/useApiResource'

// Chargement de `photo` (ancien fetch() du concern) : à appeler dans setup() de la page
export function usePhotoConcern () {
  return useApiResource('photo', params => `/photos/${params.photoId}`)
}

export const PhotoConcern = {
}
