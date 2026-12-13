import { useApiResource } from '~/composables/useApiResource'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { AppEnv } from '~/services/app-env/AppEnv'

export function useAreaConcern () {
  const { area, areaPending, areaError, refreshArea } = useApiResource('area', params => `/public/areas/${params.areaId}`)
  return { area, areaPending, areaError, refreshArea }
}

export const AreaConcern = {
  mixins: [ImageVariantHelpers],

  computed: {
    areaMetaTitle () {
      return this.$t('meta.concerns.area.title', { name: this.area?.name })
    },
    areaMetaDescription () {
      return this.$t('meta.concerns.area.description', { name: this.area?.name })
    },
    areaMetaImage () {
      if (this.area && this.area.photo.attachments.picture.attached) {
        return this.imageVariant(this.area.photo.attachments.picture, { fit: 'scale-down', width: 1920, height: 1920 })
      } else {
        return `${AppEnv.appUrl}/images/oblyk-og-image.jpg`
      }
    },
    areaMetaUrl () {
      return `${AppEnv.appUrl}${this.area?.app_path}`
    }
  },

  head () {
    return {
      title: this.areaMetaTitle,
      meta: [
        {
          hid: 'description',
          name: 'description',
          content: this.areaMetaDescription
        },
        {
          hid: 'og:title',
          property: 'og:title',
          content: this.areaMetaTitle
        },
        {
          hid: 'og-description',
          property: 'og:description',
          content: this.areaMetaDescription
        },
        {
          hid: 'og:image',
          property: 'og:image',
          content: this.areaMetaImage
        },
        {
          hid: 'og:url',
          property: 'og:url',
          content: this.areaMetaUrl
        }
      ],
      link: [
        { rel: 'preload', href: this.areaMetaImage, as: 'image' }
      ]
    }
  }
}
