<template>
  <div>
    <div v-if="climbingSession.for_current_user">
      <div
        v-if="sessionDetail.description"
        class="mt-2 mb-5"
      >
        <p class="mb-1 text-title-small">
          <v-icon start size="small" color="primary" class="vertical-align-text-top">
            {{ mdiText }}
          </v-icon>
          {{ $t('components.ascentCragRoute.myCommentaire') }}
        </p>
        <markdown-text
          :text="sessionDetail.description"
          class="px-3 pt-2 pb-1 rounded-sm back-app-color"
        />
        <div class="text-right pt-1">
          <edit-climbing-session-btn
            :climbing-session="sessionDetail"
            :callback="getClimbingSession"
          />
        </div>
      </div>
      <edit-climbing-session-btn
        v-if="!sessionDetail.description"
        :climbing-session="climbingSession"
        :callback="getClimbingSession"
      />
    </div>

    <!-- Ascents -->
    <div class="mt-4">
      <p
        v-if="climbingSession.for_current_user"
        class="pb-1 mb-1 text-title-small"
      >
        <v-icon start size="small" color="primary" class="vertical-align-text-top">
          {{ mdiCheckAll }}
        </v-icon>
        {{ $t('components.climbingSession.ascentsAt', { date: humanizeDate(sessionDetail.session_date) }) }}
      </p>

      <!-- Crag Ascents -->
      <v-sheet
        v-for="(ascent, routeIndex) in cragAscents"
        :key="`route-index-${routeIndex}`"
        rounded
        class="mb-1"
        :class="ascent.comment ? 'px-2 pt-2 border' : 'pa-2 border'"
      >
        <crag-route-small-line
          :route="ascent.crag_route"
        />
        <markdown-text
          v-if="ascent.comment"
          :text="ascent.comment"
          class="px-2 pb-0 mb-0"
        />
      </v-sheet>

      <!-- Gym ascents -->
      <div
        v-for="(ascent, gymAscentIndex) in gymAscents"
        :key="`gym-ascent-route-index-${gymAscentIndex}`"
        class="mb-1"
      >
        <v-sheet
          v-if="ascent.gym_route"
          rounded
          class="border"
        >
          <gym-route-list-item
            :gym-route="ascent.gym_route"
            :relative-path="false"
          />
          <markdown-text
            v-if="ascent.comment"
            :text="ascent.comment"
            class="px-3 mt-2"
          />
        </v-sheet>
        <ascent-gym-route-line
          v-if="!ascent.gym_route"
          :ascent-gym-route="ascent"
          :delete-callback="getClimbingSession"
          :edit-callback="getClimbingSession"
        />
      </div>

      <!-- Spray Wall route ascents -->
      <div
        v-for="(ascent, sprayWallAscentIndex) in sessionDetail.spray_wall_route_ascents"
        :key="`spray-wall-ascent-route-index-${sprayWallAscentIndex}`"
        class="mb-1"
      >
        <v-sheet
          rounded
          class="border"
        >
          <spray-wall-route-item
            :spray-wall="ascent.spray_wall_route.spray_wall"
            :spray-wall-route="ascent.spray_wall_route"
            absolute-path
          />
          <markdown-text
            v-if="ascent.comment"
            :text="ascent.comment"
            class="px-3 mt-2"
          />
        </v-sheet>
      </div>
    </div>

    <!-- Crags and Gyms -->
    <div class="mt-10">
      <p class="pb-1 mb-1 text-title-small">
        <v-icon start size="small" color="primary" class="vertical-align-text-top">
          {{ mdiMapMarker }}
        </v-icon>
        {{ $t(`components.climbingSession.${climbingSession.for_current_user ? 'climbingPlaces' : 'climbingPlacesGuest'}`) }}
      </p>
      <crag-small-card
        v-for="(crag, cragIndex) in crags"
        :key="`crag-index-${cragIndex}`"
        :crag="crag"
        small
        bordered
        class="mb-1"
      />

      <gym-small-card
        v-for="(gym, gymIndex) in gyms"
        :key="`gym-index-${gymIndex}`"
        :gym="gym"
        small
        bordered
        class="mb-1"
      />
    </div>

    <!-- User ascents -->
    <div
      v-if="users.length > 0"
      class="mt-9"
    >
      <p class="pb-1 text-title-small">
        <v-icon start size="small" color="primary" class="vertical-align-text-top">
          {{ mdiAccountMultiple }}
        </v-icon>
        {{ $t('components.climbingSession.climbingPartners') }}
      </p>
      <v-row>
        <v-col
          v-for="(user, userIndex) in users"
          :key="`user-index-${userIndex}`"
          cols="12"
          md="6"
          lg="4"
        >
          <user-small-card
            :user="user"
            :subscribable="false"
            small
            bordered
          />
        </v-col>
      </v-row>
    </div>
    <crag-route-drawer v-if="cragAscents.length > 0" />
  </div>
</template>

<script>
import { mdiAccountMultiple, mdiMapMarker, mdiCheckAll, mdiText } from '@mdi/js'
import { DateHelpers } from '~/mixins/DateHelpers'
import GymSmallCard from '~/components/gyms/GymSmallCard'
import UserSmallCard from '~/components/users/UserSmallCard'
import GymRouteListItem from '~/components/gymRoutes/GymRouteListItem'
import CragSmallCard from '~/components/crags/CragSmallCard'
import MarkdownText from '~/components/ui/MarkdownText'
import AscentGymRouteLine from '~/components/ascentGymRoutes/AscentGymRouteLine'
import EditClimbingSessionBtn from '~/components/climbingSessions/EditClimbingSessionBtn'
import CragRouteSmallLine from '~/components/cragRoutes/CragRouteSmallLine'
import OblykApi from '~/services/oblyk-api/OblykApi'
import SprayWallRouteItem from '~/components/sprayWallRoutes/SprayWallRouteItem'
const CragRouteDrawer = defineAsyncComponent(() => import('~/components/cragRoutes/CragRouteDrawer.vue'))

export default {
  name: 'ClimbingSessionDetail',
  components: {
    SprayWallRouteItem,
    CragRouteDrawer,
    CragRouteSmallLine,
    EditClimbingSessionBtn,
    AscentGymRouteLine,
    MarkdownText,
    CragSmallCard,
    GymRouteListItem,
    UserSmallCard,
    GymSmallCard
  },
  mixins: [DateHelpers],

  props: {
    climbingSession: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiAccountMultiple,
      mdiMapMarker,
      mdiCheckAll,
      mdiText
    }
  },

  data () {
    return {
      sessionDetail: this.climbingSession
    }
  },

  computed: {
    crags () {
      return this.sessionDetail.crags
    },

    gyms () {
      const gyms = []
      for (const gym of this.sessionDetail.gyms) {
        gyms.push(gym)
      }
      return gyms
    },

    users () {
      return this.sessionDetail.users
    },

    cragAscents () {
      return this.sessionDetail.crag_ascents
    },

    gymAscents () {
      const ascents = []
      for (const ascent of this.sessionDetail.gym_ascents) {
        ascents.push(ascent)
      }
      return ascents
    }
  },

  methods: {
    getClimbingSession () {
      const sessionDate = this.sessionDetail.session_date
      new OblykApi(this.$axios, this.$auth)
        .get(`/current_users/climbing_sessions/${sessionDate}`)
        .then((resp) => {
          this.sessionDetail = resp.data
        })
    }
  }
}
</script>
