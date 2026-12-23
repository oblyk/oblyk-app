<template>
  <div @mouseenter="$bus.emit('activeSector', gymSector.id)">
    <div class="rounded-pill py-1 px-4 back-app-color mb-1 d-flex align-center">
      <v-icon start>
        {{ mdiTextureBox }}
      </v-icon>
      <div class="font-weight-bold mr-auto">
        {{ gymSector.name }}
      </div>
      <v-btn
        v-if="sector && sector.polygon && showPlanOptions"
        icon
        variant="text"
        :title="$t('components.gymSector.viewOnMap')"
        @click="setMapViewOnSector(gymSector.id)"
      >
        <v-icon>
          {{ mdiImageFilterCenterFocusStrong }}
        </v-icon>
      </v-btn>
      <gym-sector-admin-menu
        v-if="$auth.loggedIn && sector && currentUserIsGymAdmin() && (gymAuthCan(gym, 'manage_space') || gymAuthCan(gym, 'manage_opening'))"
        :gym-sector="sector"
        :gym="gym"
        :show-plan-options="showPlanOptions && gymSpace.representation_type === '2d_picture'"
      />
    </div>
    <div
      v-if="$auth.loggedIn && currentUserIsGymAdmin() && gymAuthCan(gym, 'manage_opening')"
      class="text-right"
    >
      <v-btn
        variant="outlined"
        size="small"
        :to="`${(sector || {}).sector_app_path}/routes/new`"
        :disabled="!sector"
      >
        <v-icon start>
          {{ mdiSourceBranchPlus }}
        </v-icon>
        {{ $t('actions.addLine') }}
      </v-btn>
    </div>
    <spray-wall-list-item
      v-for="(sprayWall, sprayWallIndex) in sprayWalls"
      :key="`spray-wall-index-${sprayWallIndex}`"
      :spray-wall="sprayWall"
      bordered
    />
  </div>
</template>

<script>
import { mdiTextureBox, mdiImageFilterCenterFocusStrong, mdiSourceBranchPlus } from '@mdi/js'
import { GymRolesHelpers } from '~/mixins/GymRolesHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import GymSectorAdminMenu from '~/components/gymSectors/GymSectorAdminMenu'
import SprayWallListItem from '~/components/sprayWalls/SprayWallListItem'

export default {
  name: 'GymSectorSeparator',
  components: { SprayWallListItem, GymSectorAdminMenu },
  mixins: [GymRolesHelpers],
  props: {
    gymSector: {
      type: Object,
      required: true
    },
    gym: {
      type: Object,
      required: true
    },
    gymSpace: {
      type: Object,
      required: true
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

  data () {
    return {
      loadingGymSector: true,
      sector: null
    }
  },

  computed: {
    sprayWalls () {
      const sprayWalls = []
      for (const sprayWall of this.gym?.active_spray_walls || []) {
        if (sprayWall.gym_sector_id === parseInt(this.gymSector.id)) {
          sprayWalls.push(sprayWall)
        }
      }
      return sprayWalls
    }
  },

  mounted () {
    if (this.showPlanOptions || this.currentUserIsGymAdmin()) {
      this.getGymSector()
    }
  },

  methods: {
    getGymSector () {
      this.loadingGymSector = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.gym.id}/gym_spaces/${this.gymSpace.id}/gym_sectors/${this.gymSector.id}`)
        .then((resp) => {
          this.sector = resp.data
        })
        .finally(() => {
          this.loadingGymSector = false
        })
    },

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
