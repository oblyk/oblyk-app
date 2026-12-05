import GymSpace from '@/models/GymSpace'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'

export const GymSpaceConcern = {
  mixins: [ImageVariantHelpers],

  data () {
    return {
      gymSpace: null
    }
  },

  mounted () {
    this.$root.$on('ReFetchGymSpace', (gymSpace) => {
      this.reFetchGymSpace(gymSpace)
    })
  },

  beforeDestroy () {
    this.$root.$off('ReFetchGymSpace')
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
        return `${process.env.VUE_APP_OBLYK_APP_URL}/images/oblyk-og-image.jpg`
      }
    },
    gymSpaceMetaUrl () {
      return `${process.env.VUE_APP_OBLYK_APP_URL}${this.gymSpace?.path}`
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: "%{name} topo indoor de la salle d'escalade %{gym}",
        metaDescription: "Consulter le détail des voies d'escalade de %{gym}, ajoutez vos croix pour suivre votre progression"
      },
      en: {
        metaTitle: '%{name} indoor guide book of climbing gym %{gym}',
        metaDescription: 'Consult the details of the climbing routes of %{gym}, add your ascents to track your progress'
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

  async fetch () {
    this.gymSpace = await new GymSpace({
      axios: this.$axios,
      auth: this.$auth
    })._find(
      this.$route.params.gymId,
      this.$route.params.gymSpaceId
    )
  },

  methods: {
    reFetchGymSpace (gymSpace) {
      if (gymSpace) {
        this.gymSpace = gymSpace
      } else {
        new OblykApi(this.$axios, this.$auth)
          .get(`/gyms/${this.gymSpace.gym.id}/gym_spaces/${this.gymSpace.id}`)
          .then((resp) => {
            this.gymSpace = new GymSpace({ attributes: resp.data })
          })
      }
    }
  }
}
