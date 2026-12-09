import { useApiResource } from '~/composables/useApiResource'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { AppEnv } from '~/services/app-env/AppEnv'

// Chargement de `cragSector` (ancien fetch() du concern) : à appeler dans setup() de la page
export function useCragSectorConcern () {
  return useApiResource('cragSector', params => params.cragSectorId ? `/public/crag_sectors/${params.cragSectorId}` : null)
}

export const CragSectorConcern = {
  mixins: [ImageVariantHelpers],

  computed: {
    cragSectorMetaTitle () {
      if (this.cragSector) {
        return this.$t('metaTitle', {
          name: this.cragSector.name,
          crag: this.cragSector.crag.name
        })
      }
    },
    cragSectorMetaDescription () {
      if (this.cragSector) {
        return this.$t('metaDescription', {
          name: this.cragSector.name,
          crag: this.cragSector.crag.name,
          region: this.cragSector.crag.region,
          city: this.cragSector.crag.city
        })
      }
    },
    cragSectorMetaImage () {
      if (this.cragSector && this.cragSector.photo.attachments.picture.attached) {
        return this.imageVariant(this.cragSector.photo.attachments.picture, { fit: 'scale-down', height: 1920, width: 1920 })
      } else {
        return `${AppEnv.appUrl}/images/oblyk-og-image.jpg`
      }
    },
    cragSectorMetaUrl () {
      if (this.cragSector) {
        return `${AppEnv.appUrl}${this.cragSector.app_path}`
      }
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: "{name}, secteur d'escalade de {crag}",
        metaDescription: "{name}, secteur d'escalade {crag} situé à {city} en {region}. Détail des voies, localisation, photos, etc."
      },
      en: {
        metaTitle: '{name}, climbing sector of {crag}',
        metaDescription: '{name}, climbing sector of {crag} located at {city} in {region}. Details of the routes, location, photos, etc.'
      }
    }
  },

  head () {
    return {
      title: this.cragSectorMetaTitle,
      meta: [
        {
          hid: 'description',
          name: 'description',
          content: this.cragSectorMetaDescription
        },
        {
          hid: 'og:title',
          property: 'og:title',
          content: this.cragSectorMetaTitle
        },
        {
          hid: 'og:description',
          property: 'og:description',
          content: this.cragSectorMetaDescription
        },
        {
          hid: 'og:image',
          property: 'og:image',
          content: this.cragSectorMetaImage
        },
        {
          hid: 'og:url',
          property: 'og:url',
          content: this.cragSectorMetaUrl
        }
      ],
      link: [
        { rel: 'preload', href: this.cragSectorMetaImage, as: 'image' }
      ]
    }
  }
}
