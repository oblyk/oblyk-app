<template>
  <v-container>
    <spinner v-if="loadingVideos && !gym" />
    <div v-if="!loadingVideos && gym">
      <v-breadcrumbs :items="breadcrumbs" />
      <div
        style="max-width: 550px"
        class="mx-auto"
      >
        <v-switch
          v-model="iMSubscribe"
          :loading="loadingUpdateSubscribe"
          :label="$t('models.gymAdministrator.subscribe_to_video_feed')"
          @update:model-value="switchSubscribe"
        />
        <v-sheet
          v-for="(video, videoIndex) in videos"
          :key="`video-index-${videoIndex}`"
          class="rounded pa-2 mb-4"
        >
          <gym-route-list-item
            v-if="video.viewable_type === 'GymRoute'"
            :gym-route="gymRouteToObject(video.viewable)"
            :click-callback="getGymRoute"
            class="mb-1 border pl-1"
          />
          <spray-wall-route-item
            v-if="video.viewable_type === 'SprayWallRoute'"
            :spray-wall="video.viewable.spray_wall"
            :spray-wall-route="video.viewable"
            :click-callback="getSprayWallRoute"
            class="mb-1 border pl-1"
          />
          <video-card
            :video="video"
            :last-read="lastReadAt()"
            moderable
          />
          <div class="d-flex">
            <v-btn
              variant="outlined"
              size="small"
              color="red"
              class="ml-auto"
              @click="deleteVideo(video)"
            >
              {{ $t('actions.delete') }}
            </v-btn>
          </div>
        </v-sheet>
        <v-sheet
          v-if="videos.length === 0"
          class="pa-5 rounded text-center"
        >
          <p class="mb-4">
            {{ $t('components.gymAdmin.noVideos') }}
          </p>
          <v-icon
            size="large"
            color="deep-purple-accent-4"
          >
            {{ mdiMovieOpen }}
          </v-icon>
        </v-sheet>
        <loading-more
          :get-function="getVideos"
          :no-more-data="noMoreDataToLoad"
          :loading-more="loadingMoreData"
        />
      </div>

      <!-- Popup for gym route -->
      <down-to-close-dialog
        ref="RouteDialog"
        v-model="routeDialog"
        padding-x="px-2"
        :close-callback="closeRouteModal"
        wait-signal
        environment="indoor"
      >
        <gym-route-info
          v-if="!loadingGymRoute && gymRoute"
          :close-callback="closeRouteModal"
          :gym-route="gymRoute"
          :gym="gym"
        />
        <spray-wall-route-info
          v-if="!loadingSprayWallRoute && sprayWallRoute"
          :spray-wall-route="sprayWallRoute"
          :gym="gym"
        />
      </down-to-close-dialog>
    </div>
  </v-container>
</template>

<script>
import { mdiMovieOpen } from '@mdi/js'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import { GymRolesHelpers } from '~/mixins/GymRolesHelpers'
import { LoadingMoreHelpers } from '~/mixins/LoadingMoreHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import Spinner from '~/components/layouts/Spiner'
import GymRouteListItem from '~/components/gymRoutes/GymRouteListItem'
import LoadingMore from '~/components/layouts/LoadingMore'
import DownToCloseDialog from '~/components/ui/DownToCloseDialog'
import GymRouteInfo from '~/components/gymRoutes/GymRouteInfo'
import VideoCard from '~/components/videos/VideoCard'
import SprayWallRouteItem from '~/components/sprayWallRoutes/SprayWallRouteItem'
import SprayWallRouteInfo from '~/components/sprayWallRoutes/SprayWallRouteInfo'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: {
    SprayWallRouteInfo,
    SprayWallRouteItem,
    VideoCard,
    GymRouteInfo,
    DownToCloseDialog,
    LoadingMore,
    GymRouteListItem,
    Spinner
  },
  mixins: [GymFetchConcern, GymRolesHelpers, LoadingMoreHelpers],

  setup () {
    return {
      ...useGymFetchConcern(),
      mdiMovieOpen
    }
  },

  data () {
    return {
      loadingVideos: true,
      videos: [],
      routeDialog: false,
      loadingGymRoute: true,
      gymRoute: null,
      loadingSprayWallRoute: false,
      sprayWallRoute: null,
      iMSubscribe: false,
      loadingUpdateSubscribe: false
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Les vidéos'
      },
      en: {
        metaTitle: 'Videos'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  },

  computed: {
    breadcrumbs () {
      return [
        {
          title: this.gym?.name,
          disabled: true
        },
        {
          title: this.$t('components.gymAdmin.home'),
          to: `${this.gym?.app_paths?.admin}`,
          exact: true
        },
        {
          title: this.$t('components.gymAdmin.videos'),
          to: `${this.gym?.app_paths?.admin}/videos`,
          exact: true
        }
      ]
    }
  },

  mounted () {
    this.getVideos()
    this.updateLastReadVideo()
    this.iMSubscribe = this.subscribeToVideoFeed(this.$route.params.gymId)
  },

  methods: {
    getVideos () {
      this.moreIsBeingLoaded()
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/videos`, { page: this.page })
        .then((resp) => {
          this.videos = resp.data
          this.successLoadingMore(resp)
        })
        .catch(() => {
          this.failureToLoadingMore()
        })
        .finally(() => {
          this.loadingVideos = false
          this.finallyMoreIsLoaded()
        })
    },

    gymRouteToObject (route) {
      return route
    },

    closeRouteModal () {
      this.routeDialog = false
      this.loadingGymRoute = true
      this.gymRoute = null
      this.loadingSprayWallRoute = true
      this.sprayWallRoute = null
    },

    getGymRoute (route) {
      this.loadingGymRoute = true
      this.routeDialog = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.gym.id}/gym_spaces/${route.gym_space.id}/gym_routes/${route.id}`)
        .then((resp) => {
          this.gymRoute = resp.data
          this.$refs.RouteDialog?.signal()
        })
        .finally(() => {
          this.loadingGymRoute = false
        })
    },

    getSprayWallRoute (route) {
      this.loadingSprayWallRoute = true
      this.routeDialog = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.gym.id}/spray_walls/${route.spray_wall.id}/spray_wall_routes/${route.id}`)
        .then((resp) => {
          this.sprayWallRoute = resp.data
          this.$refs.RouteDialog?.signal()
        })
        .finally(() => {
          this.loadingSprayWallRoute = false
        })
    },

    updateLastReadVideo () {
      setTimeout(() => {
        new OblykApi(this.$axios, this.$auth)
          .put(`/gyms/${this.$route.params.gymId}/gym_administrators/update_feed_last_read`, { feed_type: 'video' })
          .then(() => {
            this.$auth.fetchUser()
          })
      }, 2000)
    },

    lastReadAt () {
      const gymId = parseInt(this.$route.params.gymId)
      const administeredGym = this.$auth.user.gym_roles.find(administeredGym => administeredGym.gym_id === gymId)
      return administeredGym.last_video_feed_read_at
    },

    switchSubscribe () {
      const gymId = parseInt(this.$route.params.gymId)
      const administeredGym = this.$auth.user.gym_roles.find(administeredGym => administeredGym.gym_id === gymId)
      this.loadingUpdateSubscribe = true
      new OblykApi(this.$axios, this.$auth)
        .put(
          `/gyms/${gymId}/gym_administrators/${administeredGym.id}`,
          { gym_administrator: { subscribe_to_video_feed: this.iMSubscribe } }
        )
        .then(() => {
          this.$auth.fetchUser()
        })
        .finally(() => {
          this.loadingUpdateSubscribe = false
        })
    },

    deleteVideo (video) {
      this.loadingVideos = true
      if (confirm(this.$t('common.areYouSurDeleteVideo'))) {
        new OblykApi(this.$axios, this.$auth)
          .delete(`/videos/${video.id}/moderate_by_gym_administrator`)
          .then(() => {
            this.page = 1
            this.getVideos()
          })
      }
    }
  }
}
</script>
