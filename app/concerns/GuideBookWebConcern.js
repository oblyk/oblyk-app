import { useApiResource } from '~/composables/useApiResource'

export function useGuideBookWebConcern () {
  const { guideBookWeb, guideBookWebPending, guideBookWebError, refreshGuideBookWeb } = useApiResource('guideBookWeb', params => `/public/guide_book_webs/${params.guideBookWebId}`, { notFoundError: true })
  return { guideBookWeb, guideBookWebPending, guideBookWebError, refreshGuideBookWeb }
}

export const GuideBookWebConcern = {}
