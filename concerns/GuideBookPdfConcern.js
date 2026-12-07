import { useApiResource } from '~/composables/useApiResource'

// Chargement de `guideBookPdf` (ancien fetch() du concern) : à appeler dans setup() de la page
export function useGuideBookPdfConcern () {
  return useApiResource('guideBookPdf', params => `/public/guide_book_pdfs/${params.guideBookPdfId}`)
}

export const GuideBookPdfConcern = {
}
