<template>
  <div>
    <v-skeleton-loader
      v-if="loadingComments"
      class="mx-auto"
      type="list-item-three-line"
    />

    <!-- Comment list -->
    <div v-else>
      <div
        v-for="(comment, commentIndex) in comments"
        :key="`comment-index-${commentIndex}`"
        class="mt-4"
      >
        <comment-card
          :get-comments="getComments"
          :comment="comment"
        />
      </div>

      <!-- No comment -->
      <p
        v-if="comments.length === 0"
        class="text-disabled text-center mb-4"
        :class="mTopNoComment"
      >
        {{ $t('components.comment.noComment') }}
      </p>
    </div>

    <!-- Add comment-->
    <client-only>
      <div
        v-if="$auth.loggedIn"
        class="text-center mt-4"
      >
        <v-dialog
          v-model="commentFormDialog"
          width="600"
        >
          <template #activator="{ props }">
            <v-btn
              variant="tonal"
              :color="environment"
              v-bind="props"
            >
              <v-icon start size="small">
                {{ mdiCommentPlus }}
              </v-icon>
              {{ $t(addCommentTranslateKey) }}
            </v-btn>
          </template>

          <v-card>
            <v-card-title>
              {{ $t(addCommentTranslateKey) }}
            </v-card-title>

            <v-card-text>
              <comment-form
                :commentable-id="commentableId"
                :commentable-type="commentableType"
                :callback="getComments"
                class="mt-4"
                submit-methode="post"
              />
            </v-card-text>
          </v-card>
        </v-dialog>
      </div>
    </client-only>
  </div>
</template>

<script>
import { mdiCommentPlus } from '@mdi/js'
import CommentCard from '@/components/comments/CommentCard'
import OblykApi from '~/services/oblyk-api/OblykApi'
const CommentForm = defineAsyncComponent(() => import('@/components/comments/forms/CommentForm'))

export default {
  name: 'CommentList',
  components: { CommentForm, CommentCard },
  props: {
    commentableId: {
      type: [String, Number],
      required: true
    },
    commentableType: {
      type: String,
      required: true
    },
    mTopNoComment: {
      type: String,
      default: 'mt-10'
    },
    addCommentTranslateKey: {
      type: String,
      default: 'actions.addComment'
    },
    gymRouteOptions: {
      type: Object,
      default: null
    },
    sprayWallRouteOptions: {
      type: Object,
      default: null
    },
    commentsCount: {
      type: Number,
      default: null
    }
  },

  setup () {
    return {
      mdiCommentPlus
    }
  },

  data () {
    return {
      comments: [],
      loadingComments: true,
      redirectTo: this.$route.fullPath,
      commentFormDialog: false
    }
  },

  computed: {
    environment () {
      if (['GymRoute', 'SprayWallRoute'].includes(this.commentableType)) {
        return 'indoor'
      } else if (['Crag', 'CragSector', 'CragRoute', 'GuideBookPaper', 'Area', 'Gym', 'GymRoute'].includes(this.commentableType)) {
        return 'outdoor'
      } else {
        return 'primary'
      }
    }
  },

  mounted () {
    if (this.commentsCount === null || this.commentsCount > 0) {
      this.getComments()
    } else {
      this.loadingComments = false
    }
  },

  methods: {
    getComments () {
      this.loadingComments = true
      this.commentFormDialog = false
      let promise = null
      if (this.gymRouteOptions) {
        promise = new OblykApi(this.$axios, this.$auth).get(`/gyms/${this.gymRouteOptions.gymId}/gym_routes/${this.gymRouteOptions.gymRouteId}/comments`)
      } else if (this.sprayWallRouteOptions) {
        promise = new OblykApi(this.$axios, this.$auth).get(`/gyms/${this.sprayWallRouteOptions.gymId}/spray_walls/${this.sprayWallRouteOptions.sprayWallId}/spray_wall_routes/${this.sprayWallRouteOptions.sprayWallRouteId}/comments`)
      } else {
        promise = new OblykApi(this.$axios, this.$auth).get('/comments', { commentable_type: this.commentableType, commentable_id: this.commentableId })
      }

      promise
        .then((resp) => {
          this.comments = []
          for (const comment of resp.data) {
            this.comments.push(comment)
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'comment')
        })
        .then(() => {
          this.loadingComments = false
        })
    }
  }
}
</script>
