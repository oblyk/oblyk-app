<!-- Gym space -->
<template>
  <div
    class="gym-space-interface"
    :class="$vuetify.display.mobile ? '--mobile-interface sheet-background-color' : '--desktop-interface'"
  >
    <!-- Plan area -->
    <div
      class="gym-space-plan"
      :class="$vuetify.display.mobile ? '--mobile-interface' : '--desktop-interface'"
    >
      <client-only>
        <!-- 2D plan -->
        <div
          v-if="gymSpace && gymSpace.representation_type === '2d_picture'"
          class="full-height"
        >
          <gym-space-plan
            v-if="gymSpace.attachments.plan.attached"
            :gym-space="gymSpace"
          />
          <gym-space-plan-missing
            v-if="!gymSpace.attachments.plan.attached"
            :gym-space="gymSpace"
            :gym="gymSpace.gym"
          />
        </div>

        <!-- 3D plan -->
        <div
          v-if="gymSpace && gymSpace.representation_type === '3d'"
          class="full-height sheet-background-color"
        >
          <gym-space-three-d
            v-if="gymSpace && gymSpace.have_three_d"
            :gym-space="gymSpace"
            :gym="gym"
          />
          <gym-space-three-d-missing
            v-if="!gymSpace.have_three_d"
            :gym-space="gymSpace"
            :gym="gymSpace.gym"
          />
        </div>
        <p
          v-if="!gymSpace"
          class="text-center text--disabled mt-5"
        >
          {{ $t('models.gymSpace.loading') }}
        </p>
      </client-only>
    </div>

    <!-- Space information and routes -->
    <div
      class="gym-space-left-side"
      :class="leftSideClass"
    >
      <!-- Space information and routes -->
      <div class="gym-space-info-and-routes">
        <v-sheet
          v-if="!gymSpace"
          class="rounded pa-4 ma-4"
        >
          <v-skeleton-loader type="sentences, avatar" />
        </v-sheet>
        <gym-space-info-and-routes
          v-if="gymSpace"
          :gym-space="gymSpace"
          :gym="gym"
        />
      </div>
    </div>

    <!-- Open gym route in full screen on mobile -->
    <down-to-close-dialog
      ref="GymRouteDialog"
      v-model="gymRouteDialog"
      padding-x="px-2"
      :close-callback="closeGymRouteModal"
      wait-signal
      environment="indoor"
    >
      <gym-route-info
        v-if="!loadingGymRoute && gymRoute"
        :close-callback="closeGymRouteModal"
        :gym-route="gymRoute"
        :gym="gym"
      />
    </down-to-close-dialog>
  </div>
</template>

<script>
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import GymSpaceInfoAndRoutes from '~/components/gymSpaces/GymSpaceInfoAndRoutes'
import DownToCloseDialog from '~/components/ui/DownToCloseDialog'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { AppEnv } from '~/services/app-env/AppEnv'
import { mapStores } from 'pinia'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'
const GymSpaceThreeDMissing = defineAsyncComponent(() => import('~/components/gymSpaces/GymSpaceThreeDMissing'))
const GymSpaceThreeD = defineAsyncComponent(() => import('~/components/gymSpaces/GymSpaceThreeD'))
const GymRouteInfo = defineAsyncComponent(() => import('~/components/gymRoutes/GymRouteInfo'))
const GymSpacePlan = defineAsyncComponent(() => import('@/components/gymSpaces/GymSpacePlan'))
const GymSpacePlanMissing = defineAsyncComponent(() => import('@/components/gymSpaces/GymSpacePlanMissing'))

definePageMeta({ scrollToTop: true })

export default {
  components: {
    GymSpaceThreeDMissing,
    GymSpaceThreeD,
    DownToCloseDialog,
    GymSpaceInfoAndRoutes,
    GymRouteInfo,
    GymSpacePlanMissing,
    GymSpacePlan
  },
  mixins: [ImageVariantHelpers],

  props: {
    gym: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      loadingGymSpace: true,
      gymSpace: null,
      gymRoute: null,
      gymRouteDialog: false,
      loadingGymRoute: false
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

  computed: {
    ...mapStores(useOblykEnvironmentStore),

    activeGymRouteId () {
      return this.$route.query.route
    },

    leftSideClass () {
      const leftClass = []
      if (this.$vuetify.display.mobile) {
        leftClass.push('--mobile-interface')
      } else {
        leftClass.push('--desktop-interface')
      }
      return leftClass.join(' ')
    },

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

  watch: {
    activeGymRouteId () {
      if (this.activeGymRouteId) {
        this.getGymRoute()
      } else if (this.$refs.GymRouteDialog) {
        this.$refs.GymRouteDialog.close()
      } else {
        this.gymRoute = null
      }
    },

    '$route.params.gymSpaceId' () {
      this.getGymSpace()
    }
  },

  created () {
    this.oblykEnvironmentStore.pushHubs({ hub: this.gym.app_path, page: this.$route.path })
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    const route = urlParams.get('route')
    if (route) {
      this.getGymRoute(route)
    }
    this.$bus.on('ReFetchGymSpace', this.onReFetchGymSpace)
    this.getGymSpace()
  },

  beforeUnmount () {
    this.$bus.off('ReFetchGymSpace', this.onReFetchGymSpace)
  },

  methods: {
    onReFetchGymSpace (gymSpace) {
      if (gymSpace) {
        this.gymSpace = gymSpace
      } else {
        this.getGymSpace()
      }
    },

    getGymSpace () {
      this.loadingGymSpace = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/gym_spaces/${this.$route.params.gymSpaceId}`)
        .then((resp) => {
          this.gymSpace = resp.data
        })
        .finally(() => {
          this.loadingGymSpace = false
        })
    },

    async getGymRoute (forceRoute = null) {
      const routeId = forceRoute || this.activeGymRouteId
      this.loadingGymRoute = true
      this.gymRoute = null
      this.gymRouteDialog = true

      // Get route in indexDb first and get in API if it does not exist
      const localRoute = await this.$localforage.gymRoutes.getItem(routeId)
      if (localRoute) {
        this.gymRoute = localRoute
        this.$refs.GymRouteDialog?.signal()
        this.loadingGymRoute = false
      } else {
        new OblykApi(this.$axios, this.$auth)
          .get(`/gyms/${this.$route.params.gymId}/gym_spaces/${this.$route.params.gymSpaceId}/gym_routes/${routeId}`)
          .then((resp) => {
            this.gymRoute = resp.data
            this.$refs.GymRouteDialog?.signal()
          }).finally(() => {
            this.loadingGymRoute = false
          })
      }
    },

    closeGymRouteModal () {
      this.gymRoute = null
      this.gymRouteDialog = false
      const query = { ...this.$route.query } || {}
      delete query.route
      this.$router.push({ path: this.$route.path, query })
    }
  }
}
</script>

<style lang="scss">
.gym-space-interface {
  position: relative;
  width: 100%;
  &.--desktop-interface { height: calc(100vh - 128px); }

  .gym-space-left-side {
    position: relative;
    &.--desktop-interface {
      width: 450px;
      height: calc(100vh - 128px);
      overflow-y: auto;
      margin-top: 0;
      .gym-space-info-and-routes {
        width: 450px;
      }
    }
    &.--mobile-interface {
      width: 100%;
      margin-top: calc(100vh - 322px);
    }

    .gym-route-on-desktop-container {
      position: absolute;
      top: 0;
      right: 0;
      height: 100%;
      width: 450px;
      overflow: hidden;
      z-index: 5;
      .gym-route-on-desktop-card {
        position: fixed;
        height: 100%;
        width: 450px;
        overflow-y: auto;
        overflow-x: hidden;
        .gym-route-card {
          min-height: 100%;
        }
      }
    }
  }

  .gym-space-plan {
    width: 100%;
    &.--desktop-interface {
      height: 100%;
      position: absolute;
      padding-left: 450px;
    }
    &.--mobile-interface {
      height: calc(100vh - 321px);
      position: fixed;
      top: 63px;
      right: 0;
    }
  }
}

.gym-route-dialog {
  width: 100%;
  height: 100%;
  max-height: 100% !important;
  margin: 0;
  overflow-x: hidden;
  .v-card {
    min-height: 100%;
  }
}
</style>
