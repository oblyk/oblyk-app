import { useApiResource } from '~/composables/useApiResource'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { AppEnv } from '~/services/app-env/AppEnv'

export function useUserConcern () {
  const { user, userPending, userError, refreshUser } = useApiResource('user', params => `/users/${params.userName}`)
  return { user, userPending, userError, refreshUser }
}

export const UserConcern = {
  mixins: [ImageVariantHelpers],

  computed: {
    userMetaTitle () {
      return this.$t('meta.concerns.user.title', { name: this.user?.first_name })
    },
    userMetaDescription () {
      return this.$t('meta.concerns.user.description', { name: this.user?.first_name })
    },
    userMetaImage () {
      if (this.user && this.user.attachments.banner) {
        return this.imageVariant(this.user.attachments.banner, { fit: 'scale-down', height: 1920, width: 1920 })
      } else {
        return `${AppEnv.appUrl}/images/oblyk-og-image.jpg`
      }
    },
    userMetaUrl () {
      if (this.user) {
        return `${AppEnv.appUrl}${this.user?.app_path}`
      }
    }
  },

  head () {
    return {
      title: this.userMetaTitle,
      meta: [
        { hid: 'description', name: 'description', content: this.userMetaDescription },
        { hid: 'og:title', property: 'og:title', content: this.userMetaTitle },
        { hid: 'og:description', property: 'og:description', content: this.userMetaDescription },
        { hid: 'og:image', property: 'og:image', content: this.userMetaImage },
        { hid: 'og:url', property: 'og:url', content: this.userMetaUrl }
      ],
      link: [
        { rel: 'preload', href: this.userMetaImage, as: 'image' }
      ]
    }
  }
}
