import OblykApi from '~/services/oblyk-api/OblykApi'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { AppEnv } from '~/services/app-env/AppEnv'

export const GymChainConcern = {
  mixins: [ImageVariantHelpers],

  data () {
    return {
      gymChain: null
    }
  },

  computed: {
    gymChainMetaTitle () {
      return this.$t('metaTitle', { name: this.gymChain?.name })
    },
    gymChainMetaDescription () {
      return this.gymChain?.description
    },
    gymChainMetaImage () {
      if (this.gymChain && this.gymChain.attachments.banner.attached) {
        return this.imageVariant(this.gymChain.attachments.banner, { fit: 'scale-down', width: 1920, height: 1920 })
      } else {
        return `${AppEnv.appUrl}/images/oblyk-og-image.jpg`
      }
    },
    gymChainMetaUrl () {
      return `${AppEnv.appUrl}${this.gymChain?.app_path}`
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: "{name}, réseaux de salles d'escalades"
      },
      en: {
        metaTitle: '{name}, climbing gyms chains'
      }
    }
  },

  head () {
    return {
      title: this.gymChainMetaTitle,
      meta: [
        { hid: 'description', name: 'description', content: this.gymChainMetaDescription },
        { hid: 'og:title', property: 'og:title', content: this.gymChainMetaTitle },
        { hid: 'og:description', property: 'og:description', content: this.gymChainMetaDescription },
        { hid: 'og:image', property: 'og:image', content: this.gymChainMetaImage },
        { hid: 'og:url', property: 'og:url', content: this.gymChainMetaUrl }
      ],
      link: [
        { rel: 'preload', href: this.gymChainMetaImage, as: 'image' }
      ]
    }
  },

  async fetch () {
    this.gymChain = await new OblykApi(this.$axios, this.$auth)
      .get(`/gym_chains/${this.$route.params.gymChainId}`)
      .then((resp) => { return resp.data })
  }
}
