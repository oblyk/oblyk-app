import { useApiResource } from '~/composables/useApiResource'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { AppEnv } from '~/services/app-env/AppEnv'

export function useGuideBookPaperConcern () {
  const { guideBookPaper, guideBookPaperPending, guideBookPaperError, refreshGuideBookPaper } = useApiResource('guideBookPaper', params => `/public/guide_book_papers/${params.guideBookPaperId}`)
  return { guideBookPaper, guideBookPaperPending, guideBookPaperError, refreshGuideBookPaper }
}

export const GuideBookPaperConcern = {
  mixins: [ImageVariantHelpers],

  computed: {
    guideBookPaperMetaTitle () {
      return this.$t('meta.concerns.guideBookPaper.title', { name: this.guideBookPaper?.name })
    },
    guideBookPaperMetaDescription () {
      return this.$t('meta.concerns.guideBookPaper.description', { name: this.guideBookPaper?.name })
    },
    guideBookPaperMetaImage () {
      if (this.guideBookPaper && this.guideBookPaper.attachments.cover.attached) {
        return this.imageVariant(this.guideBookPaper.attachments.cover, { fit: 'scale-down', height: 1980, width: 1980 })
      } else {
        return `${AppEnv.appUrl}/images/oblyk-og-image.jpg`
      }
    },
    guideBookPaperMetaUrl () {
      return `${AppEnv.appUrl}${this.guideBookPaper?.app_path}`
    }
  },

  head () {
    return {
      title: this.guideBookPaperMetaTitle,
      meta: [
        {
          hid: 'description',
          name: 'description',
          content: this.guideBookPaperMetaDescription
        },
        {
          hid: 'og:title',
          property: 'og:title',
          content: this.guideBookPaperMetaTitle
        },
        {
          hid: 'og:description',
          property: 'og:description',
          content: this.guideBookPaperMetaDescription
        },
        {
          hid: 'og:image',
          property: 'og:image',
          content: this.guideBookPaperMetaImage
        },
        {
          hid: 'og:url',
          property: 'og:url',
          content: this.guideBookPaperMetaUrl
        }
      ],
      link: [
        { rel: 'preload', href: this.guideBookPaperMetaImage, as: 'image' }
      ]
    }
  }
}
