<template>
  <div>
    <!-- SPRAY WALL ROUTE VIEWER -->
    <div style="height: 400px">
      <spray-wall-route-viewer
        class="rounded"
        :gym="gym"
        :spray-wall="sprayWallRoute.spray_wall"
        :spray-wall-route="sprayWallRoute"
      />
    </div>

    <!-- TITLE -->
    <div class="d-flex mt-2 align-center">
      <v-avatar
        rounded="pill"
        size="65"
        class="mt-0 mb-0"
        :class="$vuetify.theme.current.dark ? 'v-theme--dark' : 'v-theme--light'"
        :style="itemStyle"
      >
        <spray-wall-route-avatar
          :spray-wall-route="sprayWallRoute"
          :spray-wall="sprayWallRoute.spray_wall"
        />
      </v-avatar>
      <div class="ml-2">
        <div class="text-truncate font-weight-medium">
          {{ sprayWallRoute.name }}
        </div>
        <div class="text-disabled mt-n1">
          Proposé par
          <v-chip
            pill
            size="small"
            @click="pushSprayWallRoutesClimberFilter"
          >
            <v-avatar size="24" start>
              <v-img max-height="24" max-width="24" :src="imageVariant(sprayWallRoute.user.attachments.avatar, { fit: 'crop', height: 100, width: 100 })" cover />
            </v-avatar>
            {{ sprayWallRoute.user.first_name }}
          </v-chip>
        </div>
      </div>
      <div class="pt-1 text-no-wrap ml-auto">
        <gym-route-grade-and-point
          :gym-route="sprayWallRoute"
          inline
        />
        <gym-route-sub-level
          v-if="sprayWallRoute.sub_level"
          class="ml-1"
          :gym-route="sprayWallRoute"
        />
      </div>
    </div>

    <v-alert
      v-if="sprayWallRoute.inactive_holds_count > 0"
      color="red"
      variant="tonal"
      :icon="mdiCancel"
      class="mt-2 mb-0"
    >
      {{ $t('components.sprayWallRoute.deactiveHolds') }}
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
        <template v-if="sprayWallRoute.all_comments_count > 0" #append>
          <v-badge
            :content="sprayWallRoute.all_comments_count"
            color="indoor"
            inline
          />
        </template>
      </v-tab>
      <v-tab>
        {{ $t('common.videos') }}
        <template v-if="sprayWallRoute.videos_count > 0" #append>
          <v-badge
            :content="sprayWallRoute.videos_count"
            color="indoor"
            inline
          />
        </template>
      </v-tab>
    </v-tabs>

    <v-tabs-window v-model="tab">
      <!-- Information, ascents, etc. -->
      <v-tabs-window-item class="pb-3" style="min-height: 500px">
        <!-- Route description -->
        <div
          v-if="sprayWallRoute.comment"
          class="pa-2 font-italic back-app-color rounded-sm mt-2"
        >
          <markdown-text :text="sprayWallRoute.comment" />
        </div>

        <!-- ADD TO MY LOGBOOK / IN MY LOGBOOK -->
        <client-only>
          <div
            v-if="$auth.loggedIn"
            class="border rounded pa-2 mt-2"
          >
            <spray-wall-route-ascent :spray-wall-route="sprayWallRoute" />
            <div class="text-right">
              <like-btn
                class="vertical-align-bottom"
                :likeable-id="sprayWallRoute.id"
                likeable-type="SprayWallRoute"
                :small="false"
              />
              <add-spray-wall-route-ascent-btn
                :spray-wall-route="sprayWallRoute"
              />
            </div>
          </div>
          <gym-create-your-account v-else />
        </client-only>

        <v-row
          v-if="(sprayWallRoute.likes_count && sprayWallRoute.likes_count > 0) || (sprayWallRoute.ascents_count || 0 > 0)"
          class="my-1"
          no-gutters
        >
          <!-- Route real favorite -->
          <v-col
            v-if="sprayWallRoute.likes_count && sprayWallRoute.likes_count > 0"
            cols="6"
          >
            <v-icon size="small" start color="red" class="vertical-align-text-top">
              {{ mdiHeart }}
            </v-icon>
            {{ $t('common.realFavoriteCount', { count: sprayWallRoute.likes_count }, sprayWallRoute.likes_count) }}
          </v-col>
          <v-col
            v-if="sprayWallRoute.ascents_count || 0 > 0"
            cols="6"
          >
            <v-btn size="small" variant="outlined" @click="openSprayWallRouteAscents()">
              <v-icon size="small" start>
                {{ mdiCheckAll }}
              </v-icon>
              {{ $t('components.gymRoute.ascents', { count: sprayWallRoute.ascents_count }, sprayWallRoute.ascents_count) }}
            </v-btn>
          </v-col>
        </v-row>

        <!-- Global information -->
        <v-row
          class="mb-2"
          no-gutters
        >
          <!-- Foot rules -->
          <v-col
            v-if="sprayWallRoute.authorize_little_foot_holds || sprayWallRoute.authorize_volume_foot_holds"
            cols="12"
            class="my-1"
          >
            <description-line
              :icon="mdiFootPrint"
              :item-title="$t('models.sprayWallRoute.footRules')"
            >
              <template #content>
                <div>
                  <p v-if="sprayWallRoute.authorize_little_foot_holds">
                    <v-icon start color="green">
                      {{ mdiCheck }}
                    </v-icon>
                    {{ $t('models.sprayWallRoute.authorize_little_foot_holds') }}
                  </p>
                  <p v-if="sprayWallRoute.authorize_volume_foot_holds">
                    <v-icon start color="green">
                      {{ mdiCheck }}
                    </v-icon>
                    {{ $t('models.sprayWallRoute.authorize_volume_foot_holds') }}
                  </p>
                </div>
              </template>
            </description-line>
          </v-col>

          <v-col
            cols="6"
            class="my-1"
          >
            <description-line
              :icon="mdiCalendar"
              :item-title="$t('models.gymRoute.opened_at')"
              :item-value="humanizeDate(sprayWallRoute.created_at, 'DATE_MED')"
              class="rounded-sm py-1"
            />
          </v-col>

          <!-- Route sub level -->
          <v-col
            v-if="sprayWallRoute.sub_level > 0"
            cols="6"
            class="my-1"
          >
            <description-line
              :icon="mdiChiliMild"
              :item-title="$t('models.gymRoute.intensity')"
              class="rounded-sm py-1"
            >
              <template #content>
                <sub-level-scale :sub-level-max="sprayWallRoute.sub_level_max" :sub-level="sprayWallRoute.sub_level" />
              </template>
            </description-line>
          </v-col>

          <!-- Variantes count -->
          <v-col
            v-if="sprayWallRoute.spray_wall_route_variants_count > 0"
            cols="6"
            class="my-1"
          >
            <description-line
              :icon="mdiArrowRightTopBold"
              :item-title="$t('common.variants')"
              class="rounded-sm pb-2 pt-1"
            >
              <template #content>
                <v-chip @click="openSprayWallRouteVariantes">
                  <v-avatar
                    color="indoor"
                    class="font-weight-medium"
                    start
                  >
                    {{ sprayWallRoute.spray_wall_route_variants_count }}
                  </v-avatar>
                  {{ $t('common.variants') }}
                </v-chip>
              </template>
            </description-line>
          </v-col>
        </v-row>

        <!-- Route tags -->
        <description-line
          v-if="gym && sprayWallRoute.styles.length > 0"
          :icon="mdiPound"
          :item-title="$t('models.gymRoute.styles')"
          class="rounded-sm pb-2 pt-1"
        >
          <template #content>
            <spray-wall-route-climbing-styles
              class="mt-2"
              :spray-wall-route="sprayWallRoute"
              :gym="gym"
              :push-style-filter-callback="pushStyleFilter"
            />
          </template>
        </description-line>

        <!-- Legend -->
        <description-line
          :icon="mdiMapLegend"
          :item-title="$t('components.sprayWallRoute.legend.title')"
        >
          <template #content>
            <div class="d-flex flex-wrap">
              <v-chip
                v-for="legendItem in legendItems"
                :key="legendItem.key"
                class="d-flex align-center mr-4 my-1"
              >
                <v-icon :color="legendItem.color" start>
                  {{ legendItem.icon }}
                </v-icon>
                {{ $t(`components.sprayWallRoute.legend.${legendItem.key}`) }}
              </v-chip>
            </div>
          </template>
        </description-line>

        <description-line
          v-if="sprayWallRoute.spray_wall_route_parent_id"
          :icon="mdiArrowRightTopBold"
          item-title="Variante de"
          class="rounded-sm pb-2 pt-1"
        >
          <template #content>
            <v-skeleton-loader
              v-if="loadingSprayWallRouteParent"
              type="list-item-avatar"
            />
            <spray-wall-route-item
              v-else
              :spray-wall-route="sprayWallRouteParent"
              :spray-wall="sprayWallRoute.spray_wall"
              bordered
            />
          </template>
        </description-line>

        <!-- ACTION -->
        <div
          v-if="$auth.loggedIn"
          class="mt-3"
        >
          <div class="text-center">
            <v-btn
              :to="`${sprayWallRoute.spray_wall.app_path}/spray-wall-routes/new?spray_wall_route_parent_id=${sprayWallRoute.id}`"
              elevation="0"
              variant="outlined"
              color="indoor"
            >
              <v-icon start>
                {{ mdiArrowRightTopBold }}
              </v-icon>
              {{ $t('actions.suggestAVariant') }}
            </v-btn>
          </div>
          <div
            v-if="sprayWallRoute.current_user.can_be_destroy || sprayWallRoute.current_user.can_be_edit || sprayWallRoute.current_user.can_edit_details"
            class="text-right border-top mt-4 pt-4"
          >
            <v-btn
              v-if="sprayWallRoute.current_user.can_be_destroy"
              elevation="0"
              variant="text"
              color="red"
              :loading="loadingDelete"
              @click="deleteSprayWallRoute()"
            >
              {{ $t('actions.delete') }}
            </v-btn>
            <v-btn
              v-if="sprayWallRoute.current_user.can_be_edit || sprayWallRoute.current_user.can_edit_details"
              :to="`${sprayWallRoute.spray_wall.app_path}/spray-wall-routes/${sprayWallRoute.id}/edit`"
              elevation="0"
              variant="outlined"
              color="indoor"
            >
              {{ $t('actions.edit') }}
            </v-btn>
          </div>
        </div>
      </v-tabs-window-item>

      <!-- Comments -->
      <v-tabs-window-item class="pb-3" style="min-height: 500px">
        <div v-intersect="loadCommentsList">
          <comment-list
            v-if="commentList"
            commentable-type="SprayWallRoute"
            :commentable-id="sprayWallRoute.id"
            :spray-wall-route-options="{ gymId: gym.id, sprayWallId: sprayWallRoute.spray_wall.id, sprayWallRouteId: sprayWallRoute.id }"
            :comments-count="sprayWallRoute.all_comments_count"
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
      <v-tabs-window-item class="pb-3" style="min-height: 500px">
        <div v-intersect="loadVideosList">
          <gym-routes-video-list
            v-if="videoList"
            :gym="gym"
            viewable-type="SprayWallRoute"
            :viewable-id="sprayWallRoute.id"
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
      ref="sprayWallRouteAscents"
      :spray-wall-route="sprayWallRoute"
      :gym="gym"
    />

    <spray-wall-route-variantes-dialog
      ref="sprayWallRouteVariantes"
      :spray-wall-route="sprayWallRoute"
      :gym="gym"
    />
  </div>
</template>

<script>
import {
  mdiHeart,
  mdiCheckAll,
  mdiCalendar,
  mdiChiliMild,
  mdiPound,
  mdiArrowLeft,
  mdiArrowRight,
  mdiGauge,
  mdiFootPrint,
  mdiCancel,
  mdiCheck,
  mdiArrowRightTopBold,
  mdiMapLegend
} from '@mdi/js'
import { oblykHold, oblykTopHold, oblykStartHold } from '~/assets/oblyk-icons'
import { DateHelpers } from '~/mixins/DateHelpers'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import SprayWallRouteViewer from '~/components/sprayWallRoutes/SprayWallRouteViewer'
import SprayWallRouteAvatar from '~/components/sprayWallRoutes/SprayWallRouteAvatar'
import GymRouteGradeAndPoint from '~/components/gymRoutes/partial/GymRouteGradeAndPoint'
import GymRouteSubLevel from '~/components/gymRoutes/GymRouteSubLevel'
import MarkdownText from '~/components/ui/MarkdownText'
import DescriptionLine from '~/components/ui/DescriptionLine'
import SprayWallRouteClimbingStyles from '~/components/sprayWallRoutes/SprayWallRouteClimbingStyles'
import AddSprayWallRouteAscentBtn from '~/components/ascentSprayWallRoutes/AddSprayWallRouteAscentBtn'
import SprayWallRouteAscent from '~/components/sprayWallRoutes/SprayWallRouteAscents'
import LikeBtn from '~/components/forms/LikeBtn'
import GymCreateYourAccount from '~/components/gyms/GymCreateYourAccount'
import SubLevelScale from '~/components/ui/SubLevelScale'
import AscentsDialog from '~/components/gyms/AscentsDialog'
import OblykApi from '~/services/oblyk-api/OblykApi'
import SprayWallRouteVariantesDialog from '~/components/sprayWallRoutes/SprayWallRouteVariantesDialog'
import SprayWallRouteItem from '~/components/sprayWallRoutes/SprayWallRouteItem'

const GymRoutesVideoList = defineAsyncComponent(() => import('@/components/gyms/GymRoutesVideoList'))
const CommentList = defineAsyncComponent(() => import('@/components/comments/CommentList'))

export default {
  name: 'SprayWallRouteInfo',
  components: {
    SprayWallRouteItem,
    SprayWallRouteVariantesDialog,
    AscentsDialog,
    GymRoutesVideoList,
    CommentList,
    SubLevelScale,
    GymCreateYourAccount,
    LikeBtn,
    SprayWallRouteAscent,
    AddSprayWallRouteAscentBtn,
    SprayWallRouteClimbingStyles,
    DescriptionLine,
    MarkdownText,
    GymRouteSubLevel,
    GymRouteGradeAndPoint,
    SprayWallRouteAvatar,
    SprayWallRouteViewer
  },
  mixins: [DateHelpers, ImageVariantHelpers],
  props: {
    gym: {
      type: Object,
      required: true
    },
    sprayWallRoute: {
      type: Object,
      required: true
    },
    pushFilterCallback: {
      type: Function,
      default: null
    },
    reloadRoutesCallback: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      mdiHeart,
      mdiCheckAll,
      mdiCheck,
      mdiCalendar,
      mdiChiliMild,
      mdiPound,
      mdiArrowLeft,
      mdiArrowRight,
      mdiGauge,
      mdiFootPrint,
      mdiCancel,
      mdiArrowRightTopBold,
      mdiMapLegend
    }
  },

  data () {
    return {
      tab: 0,
      commentList: false,
      videoList: false,
      loadingDelete: false,
      loadingSprayWallRouteParent: true,
      sprayWallRouteParent: null,

      legendItems: [
        { key: 'hand', color: '#00E5FF', icon: oblykHold },
        { key: 'foot', color: '#00E676', icon: oblykHold },
        { key: 'handOrFoot', color: '#FFFFFF', icon: oblykHold },
        { key: 'start', color: '#FF1744', icon: oblykStartHold },
        { key: 'top', color: '#FF1744', icon: oblykTopHold }
      ]
    }
  },

  computed: {
    itemStyle () {
      const color = this.sprayWallRoute.level_index ? this.sprayWallRoute.level_color : this.sprayWallRoute.grade_color
      return `border-style: solid; border-width: 5px; border-color: ${color}`
    }
  },

  mounted () {
    this.getSprayWallRouteParent()
  },

  methods: {
    openSprayWallRouteAscents () {
      this.$refs.sprayWallRouteAscents.open()
    },

    openSprayWallRouteVariantes () {
      this.$refs.sprayWallRouteVariantes.open()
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

    pushStyleFilter (filter) {
      this.pushFilterCallback(filter)
      this.$backStack.closeQuery('spray_wall_route')
    },

    pushSprayWallRoutesClimberFilter () {
      this.pushFilterCallback(
        {
          type: 'user',
          value: this.sprayWallRoute.user.id,
          text: this.sprayWallRoute.user.full_name,
          icon: this.imageVariant(this.sprayWallRoute.user.attachments.avatar, { fit: 'crop', height: 100, width: 100 })
        }
      )
      this.$backStack.closeQuery('spray_wall_route')
    },

    deleteSprayWallRoute () {
      if (confirm(this.$t('actions.areYouSur'))) {
        this.loadingDelete = true
        new OblykApi(this.$axios, this.$auth)
          .delete(`/gyms/${this.gym.id}/spray_walls/${this.sprayWallRoute.spray_wall.id}/spray_wall_routes/${this.sprayWallRoute.id}`)
          .then(() => {
            this.$backStack.closeQuery('spray_wall_route')
            if (this.reloadRoutesCallback) {
              this.reloadRoutesCallback()
            }
          })
          .finally(() => {
            this.loadingDelete = true
          })
      }
    },

    getSprayWallRouteParent () {
      if (this.sprayWallRoute.spray_wall_route_parent_id === null) {
        return
      }

      this.loadingSprayWallRouteParent = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.gym.id}/spray_walls/${this.sprayWallRoute.spray_wall.id}/spray_wall_routes/${this.sprayWallRoute.spray_wall_route_parent_id}`)
        .then((resp) => {
          this.sprayWallRouteParent = resp.data
        })
        .finally(() => {
          this.loadingSprayWallRouteParent = false
        })
    }
  }
}
</script>
