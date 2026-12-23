<template>
  <down-to-close-dialog
    v-model="isOpen"
    :loading="isLoading"
    environment="indoor"
  >
    <h3 class="text-headline-small">
      {{ $t('models.gymRoute.ascents') }}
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
      <div
        v-for="(ascent, ascentIndex) in ascents"
        :key="`ascent-index-${ascentIndex}`"
        class="border pa-2 rounded mb-2"
      >
        <p class="d-flex flex-row">
          <nuxt-link
            class="text-decoration-none"
            :to="ascent.user.app_path"
            aria-haspopup="dialog"
            @click.capture="previewLinkClick($event, 'user', ascent.user.uuid)"
          >
            {{ ascent.user.full_name }}
          </nuxt-link>
          <span class="grow" />
          <time :datetime="ascent.released_at">
            {{ $t('common.at') }} {{ humanizeDate(ascent.released_at) }}
          </time>
        </p>
        <p v-if="gymRoute">
          <ascent-gym-route-icon
            :gym-route="ascent.gym_route"
            :ascent="ascent"
          />

          <ascent-gym-route-hardness-icon :ascent="ascent" />
        </p>
        <div v-if="sprayWallRoute" class="mb-0">
          <ascent-spray-wall-route-icon :spray-wall-route="sprayWallRoute" :ascent="ascent" />
          <v-chip v-if="ascent.min_grade_text">
            {{ ascent.min_grade_text }}
          </v-chip>
          <v-icon
            v-if="ascent.gym_grade_level_color"
            :color="ascent.gym_grade_level_color"
          >
            {{ mdiCircle }}
          </v-icon>
          <sub-level-scale
            v-if="ascent.gym_grade_sub_level"
            :sub-level-max="ascent.gym_grade_sub_level_max"
            :sub-level="ascent.gym_grade_sub_level"
          />
        </div>
        <p
          v-if="ascent.ascent_comment"
          class="mt-1 font-italic"
        >
          {{ ascent.ascent_comment.body }}
        </p>
      </div>
    </div>
    <gym-create-your-account v-if="!$auth.loggedIn" />
  </down-to-close-dialog>
</template>

<script>
import { mdiClose, mdiCircle } from '@mdi/js'
import { DateHelpers } from '~/mixins/DateHelpers'
import { PreviewDialogHelpers } from '~/mixins/PreviewDialogHelpers'
import AscentGymRouteHardnessIcon from '@/components/ascentGymRoutes/AscentGymRouteHardnessIcon'
import AscentGymRouteIcon from '@/components/ascentGymRoutes/AscentGymRouteIcon'
import DownToCloseDialog from '@/components/ui/DownToCloseDialog'
import GymCreateYourAccount from '~/components/gyms/GymCreateYourAccount'
import OblykApi from '~/services/oblyk-api/OblykApi'
import AscentSprayWallRouteIcon from '~/components/ascentSprayWallRoutes/AscentSprayWallRouteIcon'
import SubLevelScale from '~/components/ui/SubLevelScale'

export default {
  name: 'AscentsDialog',
  components: {
    SubLevelScale,
    AscentSprayWallRouteIcon,
    GymCreateYourAccount,
    DownToCloseDialog,
    AscentGymRouteIcon,
    AscentGymRouteHardnessIcon
  },
  mixins: [DateHelpers, PreviewDialogHelpers],

  props: {
    gymRoute: {
      type: Object,
      default: null
    },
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
      ascents: [],
      isLoading: true
    }
  },

  methods: {
    async open () {
      this.isOpen = true
      await this.load()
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
      this.ascents = []
      try {
        const url = this.gymRoute
          ? `/gyms/${this.gym.id}/gym_routes/${this.gymRoute.id}/ascents`
          : `/gyms/${this.gym.id}/spray_walls/${this.sprayWallRoute.spray_wall.id}/spray_wall_routes/${this.sprayWallRoute.id}/ascents`
        const resp = await new OblykApi(this.$axios, this.$auth).get(url)
        this.ascents = resp.data.filter(ascent => ascent.ascent_status !== 'project').reverse()
      } finally {
        this.isLoading = false
      }
    }
  }
}
</script>
