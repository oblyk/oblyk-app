<template>
  <div class="rounded-sm px-2 pb-2 pt-1 back-app-color">
    <div>
      {{ $t('components.ascentSprayWallRoute.ascentMadeOn', { date: humanizeDate(ascentSprayWallRoute.released_at) }) }}
      <v-btn
        size="small"
        icon
        variant="text"
        @click="deleteAscent"
      >
        <v-icon size="small">
          {{ mdiDelete }}
        </v-icon>
      </v-btn>
      <edit-spray-wall-route-ascent-btn
        :spray-wall-route="sprayWallRoute"
        :ascent-spray-wall-route="ascentSprayWallRoute"
      />
    </div>

    <!-- Ascent status, Roping status & difficulty appreciation -->
    <ascent-spray-wall-route-icon :spray-wall-route="sprayWallRoute" :ascent="ascentSprayWallRoute" />
    <v-chip v-if="ascentSprayWallRoute.min_grade_text">
      {{ ascentSprayWallRoute.min_grade_text }}
    </v-chip>
    <v-icon
      v-if="ascentSprayWallRoute.gym_grade_level_color"
      :color="ascentSprayWallRoute.gym_grade_level_color"
    >
      {{ mdiCircle }}
    </v-icon>
    <sub-level-scale
      v-if="ascentSprayWallRoute.gym_grade_sub_level"
      :sub-level-max="ascentSprayWallRoute.gym_grade_sub_level_max"
      :sub-level="ascentSprayWallRoute.gym_grade_sub_level"
    />
    <div
      v-if="ascentSprayWallRoute.comment"
      class="mb-0"
    >
      <p class="text-decoration-underline">
        {{ $t('models.ascentSprayWallRoute.private_comment') }}
      </p>
      <div class="font-italic">
        {{ ascentSprayWallRoute.comment }}
      </div>
    </div>

    <div
      v-if="ascentSprayWallRoute.ascent_comment && ascentSprayWallRoute.ascent_comment.body"
      class="mb-0"
    >
      <p class="text-decoration-underline">
        {{ $t('models.ascentSprayWallRoute.comment') }}
      </p>
      <div class="font-italic">
        {{ ascentSprayWallRoute.ascent_comment.body }}
      </div>
    </div>
  </div>
</template>

<script>
import { mdiDelete, mdiLock, mdiLockOpen, mdiCircle } from '@mdi/js'
import { DateHelpers } from '@/mixins/DateHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import EditSprayWallRouteAscentBtn from '~/components/ascentSprayWallRoutes/EditSprayWallRouteAscentBtn'
import AscentSprayWallRouteIcon from '~/components/ascentSprayWallRoutes/AscentSprayWallRouteIcon'
import SubLevelScale from '~/components/ui/SubLevelScale'
import { mapStores } from 'pinia'
import { useAscentsPusherStore } from '~/stores/ascentsPusher'

export default {
  name: 'AscentSprayWallRouteSmallCard',
  components: { SubLevelScale, AscentSprayWallRouteIcon, EditSprayWallRouteAscentBtn },
  mixins: [DateHelpers],
  props: {
    ascentSprayWallRoute: {
      type: Object,
      required: true
    },
    sprayWallRoute: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiDelete,
      mdiLock,
      mdiLockOpen,
      mdiCircle
    }
  },

  data () {
    return {
      ascentUserDialog: false,
      subscribes: [],
      loadingSubscribes: true
    }
  },

  computed: {
    ...mapStores(useAscentsPusherStore)
  },

  methods: {
    deleteAscent () {
      if (confirm(this.$t('actions.areYouSur'))) {
        new OblykApi(this.$axios, this.$auth)
          .delete(`/ascent_spray_wall_routes/${this.ascentSprayWallRoute.id}`)
          .then((resp) => {
            this.ascentsPusherStore.updateSprayWallRouteAscents(resp.data)
          })
          .catch((err) => {
            this.$bus.emit('alertFromApiError', err, 'ascentSprayWallRoute')
          })
      }
    }
  }
}
</script>
