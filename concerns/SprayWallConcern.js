import { useApiResource } from '~/composables/useApiResource'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { AppEnv } from '~/services/app-env/AppEnv'

// Chargement de `sprayWall` (ancien fetch() du concern) : à appeler dans setup() de la page
export function useSprayWallConcern () {
  return useApiResource('sprayWall', params => `/gyms/${params.gymId}/spray_walls/${params.sprayWallId}`)
}

export const SprayWallConcern = {
  mixins: [ImageVariantHelpers],

  computed: {
    sprayWallMetaTitle () {
      return this.$t('metaTitle', { name: this.sprayWall?.name })
    },
    sprayWallMetaDescription () {
      return this.$t(
        'metaDescription',
        { name: this.sprayWall?.name }
      )
    },
    sprayWallMetaImage () {
      if (this.sprayWall && this.sprayWall.attachments.picture.attached) {
        return this.imageVariant(this.sprayWall.attachments.picture, { fit: 'scale-down', height: 1920, width: 1920 })
      } else {
        return `${AppEnv.appUrl}/images/oblyk-og-image.jpg`
      }
    },
    sprayWallMetaUrl () {
      return `${AppEnv.appUrl}${this.gym?.app_path}`
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: '{name}',
        metaDescription: 'Consulte les blocs de la communauté et crée les tiens sur le {name}'
      },
      en: {
        metaTitle: '{name}',
        metaDescription: 'Check out the community problem and create your own on {name}'
      }
    }
  },

  head () {
    return {
      title: this.sprayWallMetaTitle,
      meta: [
        { hid: 'description', name: 'description', content: this.sprayWallMetaDescription },
        { hid: 'og:title', property: 'og:title', content: this.sprayWallMetaTitle },
        { hid: 'og:description', property: 'og:description', content: this.sprayWallMetaDescription },
        { hid: 'og:image', property: 'og:image', content: this.sprayWallMetaImage },
        { hid: 'og:url', property: 'og:url', content: this.sprayWallMetaUrl }
      ],
      link: [
        { rel: 'preload', href: this.sprayWallMetaImage, as: 'image' }
      ]
    }
  }
}
