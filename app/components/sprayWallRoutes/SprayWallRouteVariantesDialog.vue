<template>
  <down-to-close-dialog
    ref="dialog"
    v-model="isOpen"
    wait-signal
    environment="indoor"
  >
    <h3 class="text-headline-small">
      {{ $t('common.variants') }}
    </h3>

    <p
      v-if="isLoading"
      class="py-5 text-center mb-4"
    >
      {{ $t('common.loading') }}
    </p>
    <div
      v-else
      class="pt-4"
    >
      <spray-wall-route-item
        v-for="(route, sprayWallRouteIndex) in sprayWallRoutes"
        :key="`ascent-index-${sprayWallRouteIndex}`"
        :spray-wall-route="route"
        :spray-wall="sprayWallRoute.spray_wall"
        bordered
        class="mb-1"
      />
    </div>
    <gym-create-your-account v-if="!$auth.loggedIn" />
  </down-to-close-dialog>
</template>

<script>
import { mdiClose, mdiCircle } from '@mdi/js'
import { DateHelpers } from '~/mixins/DateHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import DownToCloseDialog from '@/components/ui/DownToCloseDialog'
import GymCreateYourAccount from '~/components/gyms/GymCreateYourAccount'
import SprayWallRouteItem from '~/components/sprayWallRoutes/SprayWallRouteItem'

export default {
  name: 'SprayWallRouteVariantesDialog',
  components: {
    SprayWallRouteItem,
    GymCreateYourAccount,
    DownToCloseDialog
  },
  mixins: [DateHelpers],

  props: {
    sprayWallRoute: {
      type: Object,
      default: null
    },
    gym: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiClose,
      mdiCircle
    }
  },

  data () {
    return {
      isOpen: false,
      sprayWallRoutes: [],
      isLoading: true
    }
  },

  methods: {
    async open () {
      this.isOpen = true
      await this.load()
      this.$refs.dialog.signal()
    },

    close () {
      this.isOpen = false
    },

    async load () {
      if (!this.$auth.loggedIn) {
        this.isLoading = false
        return false
      }
      this.isLoading = true
      this.sprayWallRoutes = []
      try {
        const resp = await new OblykApi(this.$axios, this.$auth).get(
          `/gyms/${this.gym.id}/spray_walls/${this.sprayWallRoute.spray_wall.id}/spray_wall_routes`,
          { filters: [{ type: 'spray_wall_route_variants', value: this.sprayWallRoute.id }] }
        )
        this.sprayWallRoutes = resp.data
      } finally {
        this.isLoading = false
      }
    }
  }
}
</script>
