import OblykApi from '~/services/oblyk-api/OblykApi'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { AppEnv } from '~/services/app-env/AppEnv'

export const GuideBookPaperConcern = {
  mixins: [ImageVariantHelpers],

  data () {
    return {
      guideBookPaper: null
    }
  },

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
  },

  async fetch () {
    this.guideBookPaper = await new OblykApi(this.$axios, this.$auth)
      .get(`/public/guide_book_papers/${this.$route.params.guideBookPaperId}`)
      .then((resp) => { return resp.data })
  }
}
