import { useApiResource } from '~/composables/useApiResource'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { AppEnv } from '~/services/app-env/AppEnv'

export function useGymConcern () {
  const { gym, gymPending, gymError, refreshGym } = useApiResource('gym', params => `/gyms/${params.gymId}`, { notFoundError: true })
  return { gym, gymPending, gymError, refreshGym }
}

export const GymConcern = {
  mixins: [ImageVariantHelpers],

  computed: {
    gymMetaTitle () {
      return this.$t('meta.concerns.gym.title', { name: this.gym?.name, city: this.gym?.city })
    },
    gymMetaDescription () {
      return this.$t(
        'meta.concerns.gym.description',
        {
          name: this.gym?.name,
          city: this.gym?.city,
          big_city: this.gym?.big_city,
          region: this.gym?.region
        }
      )
    },
    gymMetaImage () {
      if (this.gym && this.gym.attachments.banner.attached) {
        return this.imageVariant(this.gym.attachments.banner, { fit: 'scale-down', height: 1920, width: 1920 })
      } else {
        return `${AppEnv.appUrl}/images/oblyk-og-image.jpg`
      }
    },
    gymMetaUrl () {
      return `${AppEnv.appUrl}${this.gym?.app_path}`
    }
  },

  head () {
    return {
      title: this.gymMetaTitle,
      meta: [
        { name: 'description', content: this.gymMetaDescription },
        { property: 'og:title', content: this.gymMetaTitle },
        { property: 'og:description', content: this.gymMetaDescription },
        { property: 'og:image', content: this.gymMetaImage },
        { property: 'og:url', content: this.gymMetaUrl }
      ],
      link: [
        { rel: 'preload', href: this.gymMetaImage, as: 'image' }
      ]
    }
  }
}
