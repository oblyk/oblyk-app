import { useApiResource } from '~/composables/useApiResource'

// Chargement de `guideBookWeb` (ancien fetch() du concern) : à appeler dans setup() de la page
export function useGuideBookWebConcern () {
  return useApiResource('guideBookWeb', params => `/public/guide_book_webs/${params.guideBookWebId}`)
}

export const GuideBookWebConcern = {
}
