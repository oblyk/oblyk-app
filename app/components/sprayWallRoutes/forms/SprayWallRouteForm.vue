<template>
  <v-form
    v-if="!loadingLevels"
    @submit.prevent="submit()"
  >
    <p>
      {{ $t('models.sprayWallRoutes.boulderContents', { count: sprayWallRouteHolds.length }) }}
    </p>
    <div class="mb-6">
      <!-- START AND TOP -->
      <v-chip variant="outlined" class="mb-1">
        <v-icon start size="small">
          {{ oblykStartHold }}
        </v-icon>
        {{ $t('models.sprayWallRoutes.typeCounts.strats', { count: holdCounts.start }, holdCounts.start) }}
      </v-chip>
      <v-chip variant="outlined" class="mb-1">
        <v-icon start size="small">
          {{ oblykTopHold }}
        </v-icon>
        {{ $t('models.sprayWallRoutes.typeCounts.tops', { count: holdCounts.top }, holdCounts.top) }}
      </v-chip>
      <br>
      <!-- USAGE (HAND, HAND OR FOOT, FOOT) -->
      <v-chip
        class="mb-1"
        :style="usageChipStyle('hand')"
      >
        <v-icon start size="small">
          {{ mdiHandFrontRight }}
        </v-icon>
        {{ $t('models.sprayWallRoutes.typeCounts.hands', { count: holdCounts.hand }, holdCounts.hand) }}
      </v-chip>
      <v-chip
        class="mb-1"
        :style="usageChipStyle('hand_or_foot')"
      >
        <v-icon start size="small">
          {{ oblykHandOrFoot }}
        </v-icon>
        {{ $t('models.sprayWallRoutes.typeCounts.handOrFoots', { count: holdCounts.hand_or_foot }, holdCounts.hand_or_foot) }}
      </v-chip>
      <v-chip
        class="mb-1"
        :style="usageChipStyle('foot')"
      >
        <v-icon start size="small">
          {{ mdiFootPrint }}
        </v-icon>
        {{ $t('models.sprayWallRoutes.typeCounts.foot', { count: holdCounts.foot }, holdCounts.foot) }}
      </v-chip>
    </div>
    <v-text-field
      v-model="data.name"
      :prepend-icon="mdiAlphabetLatin"
      variant="outlined"
      required
      class="required-field"
      :label="$t('models.sprayWallRoutes.name')"
    />
    <gym-route-level-dot-input
      v-model="data.level_index"
      :levels="gymLevels.spray_wall"
      :change-callback="() => { return false }"
    />
    <gym-route-sub-level-input
      v-model="data.sub_level"
      :gym-levels="gymLevels"
      climbing-type="spray_wall"
    />
    <v-text-field
      v-if="gymLevels['spray_wall'].grade_system !== null"
      v-model="data.grade_text"
      variant="outlined"
      :prepend-icon="mdiExponent"
      class="required-field"
      :required="gymLevels['spray_wall'].grade_system !== null"
      :label="$t('models.gymRoute.grade')"
    />
    <indoor-climbing-styles-input
      v-model="data.styles"
      climbing-type="spray_wall"
      :gym="gym"
    />
    <v-checkbox
      v-model="data.authorize_little_foot_holds"
      class="mt-0"
      color="indoor"
      :label="$t('models.sprayWallRoutes.authorize_little_foot_holds')"
      hide-details
    />
    <v-checkbox
      v-model="data.authorize_volume_foot_holds"
      :label="$t('models.sprayWallRoutes.authorize_volume_foot_holds')"
      color="indoor"
      hide-details
      class="mb-4"
    />
    <v-textarea
      v-model="data.comment"
      hide-details
      :label="$t('models.sprayWallRoutes.commentaire')"
      variant="outlined"
    />
  </v-form>
</template>

<script>
import { mdiFootPrint, mdiAlphabetLatin, mdiExponent, mdiHandFrontRight } from '@mdi/js'
import { oblykStartHold, oblykHandOrFoot, oblykTopHold } from '~/assets/oblyk-icons'
import { FormHelpers } from '~/mixins/FormHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import IndoorClimbingStylesInput from '~/components/forms/IndoorClimbingStyleInput'
import GymRouteSubLevelInput from '~/components/forms/GymRouteSubLevelInput'
import GymRouteLevelDotInput from '~/components/forms/GymRouteLevelDotInput'

export default {
  name: 'SprayWallRouteForm',
  components: { GymRouteLevelDotInput, GymRouteSubLevelInput, IndoorClimbingStylesInput },
  mixins: [FormHelpers],
  props: {
    gym: {
      type: Object,
      required: true
    },
    sprayWall: {
      type: Object,
      required: true
    },
    sprayWallRoute: {
      type: Object,
      default: null
    },
    sprayWallRouteParent: {
      type: Object,
      default: null
    },
    sprayWallRouteHolds: {
      type: Array,
      default: null
    },
    savingCallback: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      mdiFootPrint,
      oblykTopHold,
      mdiHandFrontRight,
      oblykStartHold,
      oblykHandOrFoot,
      mdiAlphabetLatin,
      mdiExponent
    }
  },

  data () {
    return {
      loadingLevels: true,
      savingRoute: false,
      gymLevels: {
        sport_climbing: null,
        bouldering: null,
        pan: null,
        spray_wall: null
      },
      data: {
        id: this.sprayWallRoute?.id,
        spray_wall_route_parent_id: this.sprayWallRouteParent?.id,
        name: this.sprayWallRoute?.name || this.sprayWallRouteParent?.name,
        comment: this.sprayWallRoute?.comment || this.sprayWallRouteParent?.comment,
        level_index: this.sprayWallRoute?.level_index || this.sprayWallRouteParent?.level_index,
        sub_level: this.sprayWallRoute?.sub_level || this.sprayWallRouteParent?.sub_level,
        grade_text: this.sprayWallRoute?.grade_text || this.sprayWallRouteParent?.grade_text,
        authorize_little_foot_holds: this.sprayWallRoute?.authorize_little_foot_holds ?? this.sprayWallRouteParent?.authorize_little_foot_holds ?? false,
        authorize_volume_foot_holds: this.sprayWallRoute?.authorize_volume_foot_holds ?? this.sprayWallRouteParent?.authorize_volume_foot_holds ?? false,
        styles: this.sprayWallRoute?.styles || this.sprayWallRouteParent?.styles || [],
        spray_wall_route_holds_attributes: this.sprayWallRouteHolds.map((hold) => {
          return {
            spray_wall_hold_id: hold.id,
            hold_type: hold.hold_type,
            hold_usage: hold.hold_usage,
            number: hold.number
          }
        })
      }
    }
  },

  computed: {
    holdCounts () {
      const counts = {
        start: 0,
        top: 0,
        hand: 0,
        hand_or_foot: 0,
        foot: 0
      }
      for (const hold of this.sprayWallRouteHolds) {
        if (hold.hold_type in counts) { counts[hold.hold_type] += 1 }
        counts[hold.hold_usage || 'hand_or_foot'] += 1
      }
      return counts
    }
  },

  watch: {
    sprayWallRouteHolds: {
      handler () {
        this.data.spray_wall_route_holds_attributes = this.sprayWallRouteHolds.map((hold) => {
          return {
            spray_wall_hold_id: hold.id,
            hold_type: hold.hold_type,
            hold_usage: hold.hold_usage,
            number: hold.number
          }
        })
      },
      deep: true
    }
  },

  mounted () {
    this.getGymLevels()
  },

  methods: {
    usageChipStyle (usage) {
      const colors = {
        hand: '#82B1FF',
        hand_or_foot: this.$vuetify.theme.current.dark ? '#FFFFFF' : 'rgb(50, 50, 50)',
        foot: '#00E676'
      }
      return { borderStyle: 'solid', borderWidth: '2px', borderColor: colors[usage] }
    },

    submit () {
      this.savingRoute = true
      this.savingCallback(true)
      const baseUrl = `/gyms/${this.gym.id}/spray_walls/${this.sprayWall.id}/spray_wall_routes`
      const promise = this.isEditingForm()
        ? new OblykApi(this.$axios, this.$auth).put(`${baseUrl}/${this.sprayWallRoute.id}`, { spray_wall_route: this.data })
        : new OblykApi(this.$axios, this.$auth).post(baseUrl, { spray_wall_route: this.data })

      promise
        .then((resp) => {
          this.$backStack.leaveForm(resp.data.app_path)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'sprayWallRoute')
        })
        .finally(() => {
          this.savingRoute = false
          this.savingCallback(false)
        })
    },

    getGymLevels () {
      this.loadingLevels = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.gym.id}/gym_levels`)
        .then((resp) => {
          this.gymLevels = {
            sport_climbing: null,
            bouldering: null,
            pan: null,
            spray_wall: null
          }
          for (const level of resp.data) {
            this.gymLevels[level.climbing_type] = level
          }
        }).finally(() => {
          this.loadingLevels = false
        })
    }
  }
}
</script>
