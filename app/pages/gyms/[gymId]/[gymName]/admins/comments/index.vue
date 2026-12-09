<template>
  <v-container>
    <spinner v-if="loadingComments && !gym" />
    <div v-if="!loadingComments && gym">
      <v-breadcrumbs :items="breadcrumbs" />
      <div>
        <v-switch
          v-model="iMSubscribe"
          :loading="loadingUpdateSubscribe"
          :label="$t('models.gymAdministrator.subscribe_to_comment_feed')"
          @update:model-value="switchSubscribe"
        />
        <v-sheet
          v-for="(comment, commentIndex) in comments"
          :key="`comment-index-${commentIndex}`"
          class="rounded pa-2 mb-4"
        >
          <gym-route-list-item
            v-if="comment.commentable_type === 'GymRoute' || comment.commentable.gym_route"
            :gym-route="comment.commentable_type === 'GymRoute' ? comment.commentable : comment.commentable.gym_route"
            :click-callback="getGymRoute"
            class="mb-1 border pl-1"
          />
          <spray-wall-route-item
            v-if="comment.commentable_type === 'SprayWallRoute' || comment.commentable.spray_wall_route"
            :spray-wall="comment.commentable_type === 'SprayWallRoute' ? comment.commentable.spray_wall : comment.commentable.spray_wall_route.spray_wall"
            :spray-wall-route="comment.commentable_type === 'SprayWallRoute' ? comment.commentable : comment.commentable.spray_wall_route"
            :click-callback="getSprayWallRoute"
            class="mb-1 border pl-1"
          />
          <comment-card
            :comment="comment"
            :last-read="lastReadAt()"
            moderable
          />
        </v-sheet>
        <loading-more
          :get-function="getComments"
          :no-more-data="noMoreDataToLoad"
          :loading-more="loadingMoreData"
        />
      </div>

      <v-sheet
        v-if="comments.length === 0"
        class="pa-5 rounded text-center"
      >
        <p class="mb-4">
          {{ $t('components.gymAdmin.noComments') }}
        </p>
        <v-icon
          size="large"
          color="deep-purple-accent-4"
        >
          {{ mdiCommentMultipleOutline }}
        </v-icon>
      </v-sheet>

      <!-- Popup for gym route -->
      <down-to-close-dialog
        ref="RouteDialog"
        v-model="routeDialog"
        padding-x="px-2"
        :close-callback="closeGymRouteModal"
        wait-signal
        environment="indoor"
      >
        <gym-route-info
          v-if="!loadingGymRoute && gymRoute"
          :close-callback="closeGymRouteModal"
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
import { mdiCommentMultipleOutline } from '@mdi/js'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import { GymRolesHelpers } from '~/mixins/GymRolesHelpers'
import { LoadingMoreHelpers } from '~/mixins/LoadingMoreHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import Spinner from '~/components/layouts/Spiner'
import CommentCard from '~/components/comments/CommentCard'
import GymRouteListItem from '~/components/gymRoutes/GymRouteListItem'
import LoadingMore from '~/components/layouts/LoadingMore'
import DownToCloseDialog from '~/components/ui/DownToCloseDialog'
import GymRouteInfo from '~/components/gymRoutes/GymRouteInfo'
import SprayWallRouteItem from '~/components/sprayWallRoutes/SprayWallRouteItem'
import SprayWallRouteInfo from '~/components/sprayWallRoutes/SprayWallRouteInfo'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: {
    SprayWallRouteInfo,
    SprayWallRouteItem,
    GymRouteInfo,
    DownToCloseDialog,
    LoadingMore,
    GymRouteListItem,
    CommentCard,
    Spinner
  },
  mixins: [GymFetchConcern, GymRolesHelpers, LoadingMoreHelpers],

  setup () {
    return {
      ...useGymFetchConcern(),
      mdiCommentMultipleOutline
    }
  },

  data () {
    return {
      loadingComments: true,
      comments: [],
      routeDialog: false,
      loadingGymRoute: true,
      gymRoute: null,
      loadingSprayWallRoute: true,
      sprayWallRoute: null,
      iMSubscribe: false,
      loadingUpdateSubscribe: false
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Les commentaires'
      },
      en: {
        metaTitle: 'Comments'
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
          title: this.$t('components.gymAdmin.comments'),
          to: `${this.gym?.app_paths?.admin}/comments`,
          exact: true
        }
      ]
    }
  },

  mounted () {
    this.getComments()
    this.updateLastReadComment()
    this.iMSubscribe = this.subscribeToCommentFeed(this.$route.params.gymId)
  },

  methods: {
    getComments () {
      this.moreIsBeingLoaded()
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/comments`, { page: this.page })
        .then((resp) => {
          for (const comment of resp.data) {
            this.comments.push(comment)
          }
          this.successLoadingMore(resp)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'comment')
          this.failureToLoadingMore()
        })
        .finally(() => {
          this.loadingComments = false
          this.finallyMoreIsLoaded()
        })
    },

    closeGymRouteModal () {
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

    updateLastReadComment () {
      setTimeout(() => {
        new OblykApi(this.$axios, this.$auth)
          .put(`/gyms/${this.$route.params.gymId}/gym_administrators/update_feed_last_read`, { feed_type: 'comment' })
          .then(() => {
            this.$auth.fetchUser()
          })
      }, 2000)
    },

    lastReadAt () {
      const gymId = parseInt(this.$route.params.gymId)
      const administeredGym = this.$auth.user.gym_roles.find(administeredGym => administeredGym.gym_id === gymId)
      return administeredGym.last_comment_feed_read_at
    },

    switchSubscribe () {
      const gymId = parseInt(this.$route.params.gymId)
      const administeredGym = this.$auth.user.gym_roles.find(administeredGym => administeredGym.gym_id === gymId)
      this.loadingUpdateSubscribe = true
      new OblykApi(this.$axios, this.$auth)
        .put(
          `/gyms/${gymId}/gym_administrators/${administeredGym.id}`,
          { gym_administrator: { subscribe_to_comment_feed: this.iMSubscribe } }
        )
        .then(() => {
          this.$auth.fetchUser()
        })
        .finally(() => {
          this.loadingUpdateSubscribe = false
        })
    }
  }
}
</script>
