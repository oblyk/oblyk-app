import { useApiResource } from '~/composables/useApiResource'

export function usePhotoConcern () {
  const { photo, photoPending, photoError, refreshPhoto } = useApiResource('photo', params => `/photos/${params.photoId}`, { notFoundError: true })
  return { photo, photoPending, photoError, refreshPhoto }
}

export const PhotoConcern = {}
