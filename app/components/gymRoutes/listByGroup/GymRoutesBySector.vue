<template>
  <div>
    <div
      v-for="(item, index) in sectors"
      :id="`gym-route-sector-${item.sector.id}`"
      :key="`sector-${index}`"
      class="mb-5"
      @mouseenter="$bus.emit('activeSector', item.sector.id)"
    >
      <!-- Route List by sector -->
      <v-list
        color="rgba(0, 0, 0, 0)"
        lines="two"
      >
        <v-list-subheader class="font-weight-bold mb-1 px-0 border-bottom">
          <v-icon start size="small" class="mb-1">
            {{ mdiTextureBox }}
          </v-icon>
          {{ item.sector.name }}
          <v-spacer />
          <v-btn
            v-if="item.sector.polygon && showPlanOptions"
            icon
            variant="text"
            :title="$t('components.gymSector.viewOnMap')"
            @click="setMapViewOnSector(item.sector.id)"
          >
            <v-icon>
              {{ mdiImageFilterCenterFocusStrong }}
            </v-icon>
          </v-btn>
          <gym-sector-admin-menu
            v-if="currentUserIsGymAdmin() && (gymAuthCan(gym, 'manage_space') || gymAuthCan(gym, 'manage_opening'))"
            :gym-sector="item.sector"
            :gym-routes="item.routes"
            :gym="gym"
            :show-plan-options="showPlanOptions"
          />
        </v-list-subheader>

        <template
          v-for="(route, routeIndex) in item.routes"
          :key="`gym-route-card-${routeIndex}`"
        >
          <gym-route-list-item
            :gym-route="route"
            class="mb-1"
          />
        </template>
      </v-list>

      <p v-if="item.routes.length === 0" class="text-center text-disabled mb-4">
        {{ $t('components.gymRoute.noRouteInSector') }}
      </p>

      <!-- Add route in sector -->
      <div
        v-if="currentUserIsGymAdmin() && gymAuthCan(gym, 'manage_opening')"
        class="text-right"
      >
        <v-btn
          variant="text"
          color="primary"
          size="small"
          :to="`${item.sector.sector_app_path}/routes/new`"
        >
          <v-icon start>
            {{ mdiSourceBranchPlus }}
          </v-icon>
          {{ $t('actions.addLine') }}
        </v-btn>
      </div>
    </div>
  </div>
</template>

<script>
import { mdiTextureBox, mdiImageFilterCenterFocusStrong, mdiSourceBranchPlus } from '@mdi/js'
import { GymRolesHelpers } from '~/mixins/GymRolesHelpers'
import GymRouteListItem from '~/components/gymRoutes/GymRouteListItem'
import GymSectorAdminMenu from '~/components/gymSectors/GymSectorAdminMenu'

export default {
  name: 'GymRoutesBySector',
  components: {
    GymSectorAdminMenu,
    GymRouteListItem
  },
  mixins: [GymRolesHelpers],

  props: {
    sectors: {
      type: Array,
      required: true
    },
    gym: {
      type: Object,
      required: true
    },
    getRoutes: {
      type: Function,
      default: null
    },
    showPlanOptions: {
      type: Boolean,
      default: true
    }
  },

  setup () {
    return {
      mdiTextureBox,
      mdiImageFilterCenterFocusStrong,
      mdiSourceBranchPlus
    }
  },

  methods: {
    setMapViewOnSector (sectorId) {
      this.$bus.emit('setMapViewOnSector', sectorId)
      if (this.$vuetify.display.mobile) {
        window.scrollTo({
          top: 0,
          behavior: 'smooth'
        })
      }
    }
  }
}
</script>
