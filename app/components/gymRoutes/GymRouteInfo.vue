<template>
  <div>
    <!-- Gym route picture -->
    <gym-route-picture
      v-if="route.gym_route_cover.attachments.picture.attached"
      :gym-route="route"
      class="mb-2"
    />

    <!-- Title -->
    <div class="d-flex align-center">
      <gym-route-tag-and-hold-v2
        :size="40"
        :gym-route="route"
      />
      <div class="pl-2">
        <div v-if="route.name || route.anchor_number">
          <h1 class="text-headline-small" style="line-height: 1em">
            {{ route.name }}
          </h1>
          <small
            v-if="route.anchor_number"
            class="text-disabled d-block mt-n1 font-weight-regular"
          >
            {{ $t('models.gymRoute.anchor_number') }}{{ route.anchor_number }}
          </small>
        </div>
        <gym-route-grade-and-point
          :gym-route="route"
          inline
          class="mr-1"
        />
      </div>
      <v-btn
        icon
        variant="text"
        size="large"
        class="ml-auto"
        @click="closeGymRouteCard()"
      >
        <v-icon size="large">
          {{ mdiClose }}
        </v-icon>
      </v-btn>
    </div>

    <!-- Dismount alert -->
    <v-alert
      v-if="route.dismounted_at"
      variant="tonal"
      type="error"
      class="mx-1 mt-3"
    >
      {{ $t('components.gymRoute.dismountedAt', { date: humanizeDate(route.dismounted_at) }) }}
    </v-alert>

    <!-- TABS -->
    <v-tabs
      v-model="tab"
      color="indoor"
      class="border-bottom"
    >
      <v-tab>
        Info
      </v-tab>
      <v-tab>
        {{ $t('common.comments') }}
        <template v-if="route.all_comments_count > 0" #append>
          <v-badge
            :content="route.all_comments_count"
            color="indoor"
            inline
          />
        </template>
      </v-tab>
      <v-tab>
        {{ $t('common.videos') }}
        <template v-if="route.videos_count > 0" #append>
          <v-badge
            :content="route.videos_count"
            color="indoor"
            inline
          />
        </template>
      </v-tab>
    </v-tabs>
    <v-tabs-window v-model="tab">
      <!-- Information, ascents, etc. -->
      <v-tabs-window-item class="pb-3" style="min-height: 500px">

        <!-- USER ASCENTS -->
        <client-only>
          <div
            v-if="$auth.loggedIn"
            class="border rounded pa-2 mt-2"
          >
            <gym-route-ascent :gym-route="route" />

            <!-- Edit and add to logbook -->
            <div
              v-if="!hideAscentBtn"
              class="text-right"
            >
              <like-btn
                class="vertical-align-bottom"
                :likeable-id="route.id"
                likeable-type="GymRoute"
                :small="false"
              />
              <add-gym-ascent-btn :gym-route="route" />
            </div>
          </div>
          <gym-create-your-account v-else />
        </client-only>

        <!-- ROUTE INFORMATIONS -->
        <div class="rounded pa-2 my-3 border">
          <p class="font-weight-bold mb-1">
            <v-icon size="small" color="indoor" class="mr-1 vertical-align-text-top">
              {{ mdiInformation }}
            </v-icon>
            {{ $t('common.informations') }}
          </p>

          <!-- Route description -->
          <div
            v-if="route.description"
            class="pa-2 font-italic back-app-color rounded-sm"
          >
            <markdown-text :text="route.description" />
          </div>

          <v-row
            v-if="(route.likes_count && route.likes_count > 0) || (route.ascents_count || 0 > 0)"
            class="my-1"
            no-gutters
          >
            <!-- Route real favorite -->
            <v-col
              v-if="route.likes_count && route.likes_count > 0"
              cols="6"
            >
              <v-icon size="small" start color="red" class="vertical-align-text-top">
                {{ mdiHeart }}
              </v-icon>
              {{ $t('common.realFavoriteCount', { count: route.likes_count }, route.likes_count) }}
            </v-col>
            <v-col
              v-if="route.ascents_count || 0 > 0"
              cols="6"
            >
              <v-btn size="small" variant="outlined" @click="openGymRouteAscents()">
                <v-icon size="small" start>
                  {{ mdiCheckAll }}
                </v-icon>
                {{ $t('components.gymRoute.ascents', { count: route.ascents_count }, route.ascents_count) }}
              </v-btn>
            </v-col>
          </v-row>

          <!-- Global information -->
          <v-row
            class="mb-2"
            no-gutters
          >
            <!-- Route opened_at -->
            <v-col
              v-if="route.opened_at"
              cols="6"
              class="my-1"
            >
              <description-line
                :icon="mdiCalendar"
                :item-title="$t('models.gymRoute.opened_at')"
                :item-value="humanizeDate(route.opened_at, 'DATE_MED')"
                class="rounded-sm py-1"
              />
            </v-col>

            <!-- Sector -->
            <v-col
              cols="6"
              class="my-1"
            >
              <description-line
                :icon="mdiTextureBox"
                :item-title="$t('models.gymRoute.gym_sector_id')"
                class="rounded-sm py-1"
              >
                <template #content>
                  <a
                    v-if="!showSpace"
                    class="text-truncate d-block"
                    @click="showSector"
                  >
                    {{ route.gym_sector.name }}
                  </a>
                  <strong
                    v-if="showSpace"
                    class="text-truncate d-block"
                  >
                    {{ route.gym_sector.name }}
                  </strong>
                </template>
              </description-line>
            </v-col>

            <!-- Space -->
            <v-col
              v-if="showSpace"
              cols="6"
              class="my-1"
            >
              <description-line
                :icon="mdiMap"
                :item-title="$t('models.gymRoute.gym_space_id')"
                class="rounded-sm py-1"
              >
                <template #content>
                  <nuxt-link :to="route.gym_space.app_path">
                    {{ route.gym_space.name }}
                  </nuxt-link>
                </template>
              </description-line>
            </v-col>

            <!-- Route opener -->
            <v-col
              v-if="route.openers.length > 0"
              cols="6"
              class="my-1"
            >
              <description-line
                :icon="mdiBolt"
                :item-title="$t('models.gymRoute.openers')"
                :item-value="route.openers.map(opener => opener.name).join(', ')"
                class="rounded-sm py-1"
              />
            </v-col>

            <!-- Route sub level -->
            <v-col
              v-if="route.sub_level > 0"
              cols="6"
              class="my-1"
            >
              <description-line
                :icon="mdiChiliMild"
                :item-title="$t('models.gymRoute.intensity')"
                class="rounded-sm py-1"
              >
                <template #content>
                  <gym-route-sub-level-scale :gym-route="gymRoute" />
                </template>
              </description-line>
            </v-col>
          </v-row>

          <!-- Difficulty appreciation -->
          <description-line
            v-if="route.votes && route.votes.difficulty_appreciations"
            :icon="mdiGauge"
            :item-title="$t('models.gymRoute.difficulty_appreciation')"
            class="rounded-sm py-1"
          >
            <template #content>
              <v-chip
                v-if="route.votes.difficulty_appreciations.easy_for_the_grade"
                variant="outlined"
                :title="$t('models.hardnessStatus.easy_for_the_grade')"
              >
                😎 {{ route.votes.difficulty_appreciations.easy_for_the_grade.count }}
              </v-chip>
              <v-chip
                v-if="route.votes.difficulty_appreciations.this_grade_is_accurate"
                variant="outlined"
                :title="$t('models.hardnessStatus.this_grade_is_accurate')"
              >
                👌 {{ route.votes.difficulty_appreciations.this_grade_is_accurate.count }}
              </v-chip>
              <v-chip
                v-if="route.votes.difficulty_appreciations.sandbagged"
                variant="outlined"
                :title="$t('models.hardnessStatus.sandbagged')"
              >
                🥵 {{ route.votes.difficulty_appreciations.sandbagged.count }}
              </v-chip>
              <v-icon
                class="vertical-align-sub"
                start
                end
                size="small"
              >
                {{ mdiArrowRight }}
              </v-icon>
              {{ $t(`components.difficulty.${difficultyAppreciationStatus}`) }}
            </template>
          </description-line>

          <!-- Route tags -->
          <description-line
            v-if="gym && route.has_styles"
            :icon="mdiPound"
            :item-title="$t('models.gymRoute.styles')"
            class="rounded-sm pb-2 pt-1"
          >
            <template #content>
              <gym-route-climbing-styles
                class="mt-2"
                :gym-route="route"
                :gym="gym"
              />
            </template>
          </description-line>
        </div>

        <!-- Administration -->
        <client-only>
          <div
            v-if="$auth.loggedIn && currentUserIsGymAdmin() && gymAuthCan(route.gym, 'manage_opening')"
            class="border pa-2 mb-2 admin-background rounded"
          >
            <p class="font-weight-bold mb-1">
              <v-icon size="small" color="indoor" class="mr-1 vertical-align-text-top">
                {{ mdiShield }}
              </v-icon>
              {{ $t('components.gymAdmin.administration') }}
            </p>
            <gym-route-action-btn
              :gym-route="route"
              :reload-route-callback="reloadGymRoute"
            />
          </div>
        </client-only>
      </v-tabs-window-item>

      <!-- Comments -->
      <v-tabs-window-item class="pb-3" style="min-height: calc(100vh - 65px)">
        <div v-intersect="loadCommentsList">
          <comment-list
            v-if="commentList"
            commentable-type="GymRoute"
            :commentable-id="route.id"
            :gym-route-options="{ gymId: gym.id, gymRouteId: route.id }"
            :comments-count="route.all_comments_count"
          />
          <p
            v-else
            class="text-center text-disabled my-5"
          >
            {{ $t('common.loadingCommentModule') }}
          </p>
        </div>
      </v-tabs-window-item>

      <!-- Videos -->
      <v-tabs-window-item class="pb-3" style="min-height: calc(100vh - 65px)">
        <div v-intersect="loadVideosList">
          <gym-routes-video-list
            v-if="videoList"
            :gym="gym"
            :viewable-id="route.id"
            viewable-type="GymRoute"
          />
          <p
            v-else
            class="text-center text-disabled my-5"
          >
            {{ $t('common.loadingVideoModule') }}
          </p>
        </div>
      </v-tabs-window-item>
    </v-tabs-window>

    <!-- Gym Route Ascents-->
    <ascents-dialog
      ref="gymRouteAscents"
      :gym-route="route"
      :gym="gym"
    />
  </div>
</template>

<script>
import {
  mdiClose,
  mdiHeart,
  mdiCheckAll,
  mdiCalendar,
  mdiTextureBox,
  mdiBolt,
  mdiChiliMild,
  mdiPound,
  mdiMap,
  mdiGauge,
  mdiArrowRight,
  mdiShield,
  mdiInformation
} from '@mdi/js'
import { DateHelpers } from '@/mixins/DateHelpers'
import { GymRolesHelpers } from '@/mixins/GymRolesHelpers'
import GymRouteGradeAndPoint from '@/components/gymRoutes/partial/GymRouteGradeAndPoint'
import GymRouteAscent from '@/components/gymRoutes/GymRouteAscent'
import DescriptionLine from '@/components/ui/DescriptionLine'
import GymRouteActionBtn from '@/components/gymRoutes/partial/GymRouteActionBtn'
import AddGymAscentBtn from '@/components/ascentGymRoutes/AddGymAscentBtn'
import GymRouteClimbingStyles from '@/components/gymRoutes/partial/GymRouteClimbingStyles'
import LikeBtn from '@/components/forms/LikeBtn'
import GymRoutePicture from '@/components/gymRoutes/GymRoutePicture'
import GymCreateYourAccount from '~/components/gyms/GymCreateYourAccount'
import OblykApi from '~/services/oblyk-api/OblykApi'
import GymRouteTagAndHoldV2 from '~/components/gymRoutes/partial/GymRouteTagAndHoldV2'
import GymRouteSubLevelScale from '~/components/gymRoutes/GymRouteSubLevelScale'
import AscentsDialog from '~/components/gyms/AscentsDialog'

const GymRoutesVideoList = defineAsyncComponent(() => import('@/components/gyms/GymRoutesVideoList'))
const CommentList = defineAsyncComponent(() => import('@/components/comments/CommentList'))
const MarkdownText = defineAsyncComponent(() => import('@/components/ui/MarkdownText'))

export default {
  name: 'GymRouteInfo',
  components: {
    AscentsDialog,
    GymRoutesVideoList,
    GymRouteSubLevelScale,
    GymRouteTagAndHoldV2,
    GymCreateYourAccount,
    CommentList,
    GymRoutePicture,
    LikeBtn,
    GymRouteClimbingStyles,
    AddGymAscentBtn,
    GymRouteActionBtn,
    DescriptionLine,
    MarkdownText,
    GymRouteAscent,
    GymRouteGradeAndPoint
  },
  mixins: [DateHelpers, GymRolesHelpers],
  props: {
    gymRoute: {
      type: Object,
      required: true
    },
    showSpace: {
      type: Boolean,
      default: false
    },
    hideAscentBtn: {
      type: Boolean,
      default: false
    },
    gym: {
      type: Object,
      default: null
    },
    closeCallback: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      mdiClose,
      mdiHeart,
      mdiCheckAll,
      mdiCalendar,
      mdiTextureBox,
      mdiBolt,
      mdiPound,
      mdiMap,
      mdiGauge,
      mdiArrowRight,
      mdiShield,
      mdiInformation,
      mdiChiliMild
    }
  },

  data () {
    return {
      commentList: false,
      videoList: false,
      route: this.gymRoute,
      tab: 0
    }
  },

  computed: {
    difficultyAppreciationStatus () {
      const appreciation = this.route.difficulty_appreciation
      if (appreciation >= 0.6) {
        return 'hard'
      } else if (appreciation >= 0.2) {
        return 'pretty_hard'
      } else if (appreciation >= -0.2) {
        return 'just'
      } else if (appreciation >= -0.6) {
        return 'pretty_soft'
      } else {
        return 'soft'
      }
    }
  },

  methods: {
    closeGymRouteCard () {
      if (this.closeCallback) {
        this.closeCallback()
      } else {
        this.$backStack.closeQuery('route')
      }
    },

    showSector () {
      const { route, ...query } = this.$route.query
      query.sector = this.route.gym_sector_id
      // Route opened by the URL: a single navigation closes it and selects the sector
      if (!route) { this.closeGymRouteCard() }
      this.$bus.emit('setMapViewOnSector', this.route.gym_sector_id)
      this.$router.push({ path: this.$route.path, query, replace: !!route })
      this.activeSector(this.route.gym_sector_id)
    },

    loadCommentsList (isIntersecting) {
      if (isIntersecting) {
        this.commentList = true
      }
    },

    loadVideosList (isIntersecting) {
      if (isIntersecting) {
        this.videoList = true
      }
    },

    openGymRouteAscents () {
      this.$refs.gymRouteAscents.open()
    },

    reloadGymRoute () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.route.gym.id}/gym_spaces/${this.route.gym_space.id}/gym_routes/${this.route.id}`)
        .then((resp) => {
          this.$localforage.gymRoutes.setItem(resp.data.id, resp.data)
          this.route = resp.data
        })
    }
  }
}
</script>
