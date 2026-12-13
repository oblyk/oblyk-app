import { useApiResource } from '~/composables/useApiResource'

export function useGuideBookPdfConcern () {
  const { guideBookPdf, guideBookPdfPending, guideBookPdfError, refreshGuideBookPdf } = useApiResource('guideBookPdf', params => `/public/guide_book_pdfs/${params.guideBookPdfId}`, { notFoundError: true })
  return { guideBookPdf, guideBookPdfPending, guideBookPdfError, refreshGuideBookPdf }
}

export const GuideBookPdfConcern = {}
