import { useApiResource } from '~/composables/useApiResource'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { AppEnv } from '~/services/app-env/AppEnv'

// Chargement de `crag` (ancien fetch() du concern) : à appeler dans setup() de la page
export function useCragConcern () {
  return useApiResource('crag', params => `/public/crags/${params.cragId}`)
}

export const CragConcern = {
  mixins: [ImageVariantHelpers],

  data () {
    return {
      dataCrag: null
    }
  },

  computed: {
    cragMetaTitle () {
      return this.$t('metaTitle', { name: this.crag?.name, region: this.crag?.region })
    },
    cragMetaDescription () {
      return this.$t('metaDescription', { name: this.crag?.name, region: this.crag?.region, city: this.crag?.city })
    },
    cragMetaImage () {
      if (this.crag && this.crag.attachments.cover.attached) {
        return this.imageVariant(this.crag.attachments.cover, { fit: 'scale-down', width: 1920, height: 1920 })
      } else {
        return `${AppEnv.appUrl}/images/oblyk-og-image.jpg`
      }
    },
    cragMetaUrl () {
      return `${AppEnv.appUrl}${this.crag?.app_path}`
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: '{name}, escalade en {region}',
        metaDescription: "{name} : site d'escalade à {city} en {region}. Détail des voies, localisation, topos, photos, etc."
      },
      en: {
        metaTitle: '{name}, climb in {region}',
        metaDescription: '{name} : climbing crag in {city} in {region}. Details of the routes, location, guide books, photos, etc.'
      }
    }
  },

  head () {
    return {
      title: this.cragMetaTitle,
      meta: [
        { hid: 'description', name: 'description', content: this.cragMetaDescription },
        { hid: 'og:title', property: 'og:title', content: this.cragMetaTitle },
        { hid: 'og:description', property: 'og:description', content: this.cragMetaDescription },
        { hid: 'og:image', property: 'og:image', content: this.cragMetaImage },
        { hid: 'og:url', property: 'og:url', content: this.cragMetaUrl }
      ],
      link: [
        { rel: 'preload', href: this.cragMetaImage, as: 'image' }
      ]
    }
  }
}
