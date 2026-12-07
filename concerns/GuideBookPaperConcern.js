import { useApiResource } from '~/composables/useApiResource'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { AppEnv } from '~/services/app-env/AppEnv'

// Chargement de `guideBookPaper` (ancien fetch() du concern) : à appeler dans setup() de la page
export function useGuideBookPaperConcern () {
  return useApiResource('guideBookPaper', params => `/public/guide_book_papers/${params.guideBookPaperId}`)
}

export const GuideBookPaperConcern = {
  mixins: [ImageVariantHelpers],

  computed: {
    guideBookPaperMetaTitle () {
      return this.$t('metaTitle', { name: this.guideBookPaper?.name })
    },
    guideBookPaperMetaDescription () {
      return this.$t('metaDescription', { name: this.guideBookPaper?.name })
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

  i18n: {
    messages: {
      fr: {
        metaTitle: "{name}, topo d'escalade",
        metaDescription: "Voir les informations du topo d'escalade {name}. Détail des sites, localisations, photos, carte, etc."
      },
      en: {
        metaTitle: '{name}, climbing guide book',
        metaDescription: 'See the information of {name}. Crag details, location, photos, map, etc.'
      }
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
