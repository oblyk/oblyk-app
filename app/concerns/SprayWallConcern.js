import { useApiResource } from '~/composables/useApiResource'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { AppEnv } from '~/services/app-env/AppEnv'

export function useSprayWallConcern () {
  const { sprayWall, sprayWallPending, sprayWallError, refreshSprayWall } = useApiResource('sprayWall', params => `/gyms/${params.gymId}/spray_walls/${params.sprayWallId}`)
  return { sprayWall, sprayWallPending, sprayWallError, refreshSprayWall }
}

export const SprayWallConcern = {
  mixins: [ImageVariantHelpers],

  computed: {
    sprayWallMetaTitle () {
      return this.$t('meta.concerns.sprayWall.title', { name: this.sprayWall?.name })
    },
    sprayWallMetaDescription () {
      return this.$t(
        'meta.concerns.sprayWall.description',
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
