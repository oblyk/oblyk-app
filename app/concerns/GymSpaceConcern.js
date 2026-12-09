import { useApiResource } from '~/composables/useApiResource'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { AppEnv } from '~/services/app-env/AppEnv'

// Chargement de `gymSpace` (ancien fetch() du concern) : à appeler dans setup() de la page
export function useGymSpaceConcern () {
  return useApiResource('gymSpace', params => `/gyms/${params.gymId}/gym_spaces/${params.gymSpaceId}`)
}

export const GymSpaceConcern = {
  mixins: [ImageVariantHelpers],

  mounted () {
    this.$bus.on('ReFetchGymSpace', this.reFetchGymSpace)
  },

  beforeUnmount () {
    this.$bus.off('ReFetchGymSpace', this.reFetchGymSpace)
  },

  computed: {
    gymSpaceMetaTitle () {
      return this.$t('metaTitle', { name: this.gymSpace?.name, gym: this.gymSpace?.gym?.name })
    },
    gymSpaceMetaDescription () {
      return this.$t('metaDescription', { gym: this.gymSpace?.gym?.name })
    },
    gymSpaceMetaImage () {
      if (this.gymSpace && this.gymSpace.gym.attachments.banner.attached) {
        return this.imageVariant(this.gymSpace.gym.attachments.banner, { fit: 'scale-down', height: 1920, width: 1290 })
      } else {
        return `${AppEnv.appUrl}/images/oblyk-og-image.jpg`
      }
    },
    gymSpaceMetaUrl () {
      return `${AppEnv.appUrl}${this.gymSpace?.app_path}`
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: "{name} topo indoor de la salle d'escalade {gym}",
        metaDescription: "Consulter le détail des voies d'escalade de {gym}, ajoutez vos croix pour suivre votre progression"
      },
      en: {
        metaTitle: '{name} indoor guide book of climbing gym {gym}',
        metaDescription: 'Consult the details of the climbing routes of {gym}, add your ascents to track your progress'
      }
    }
  },

  head () {
    return {
      title: this.gymSpaceMetaTitle,
      meta: [
        { hid: 'description', name: 'description', content: this.gymSpaceMetaDescription },
        { hid: 'og:title', property: 'og:title', content: this.gymSpaceMetaTitle },
        { hid: 'og:description', property: 'og:description', content: this.gymSpaceMetaDescription },
        { hid: 'og:image', property: 'og:image', content: this.gymSpaceMetaImage },
        { hid: 'og:url', property: 'og:url', content: this.gymSpaceMetaUrl }
      ],
      link: [
        { rel: 'preload', href: this.gymSpaceMetaImage, as: 'image' }
      ]
    }
  },

  methods: {
    reFetchGymSpace (gymSpace) {
      if (gymSpace) {
        this.gymSpace = gymSpace
      } else {
        new OblykApi(this.$axios, this.$auth)
          .get(`/gyms/${this.gymSpace.gym.id}/gym_spaces/${this.gymSpace.id}`)
          .then((resp) => {
            this.gymSpace = resp.data
          })
      }
    }
  }
}
