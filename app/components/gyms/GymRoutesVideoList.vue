<template>
  <div>
    <p
      v-if="loadingVideos"
      class="text-center my-5 text-disabled"
    >
      {{ $t('common.loading') }}
    </p>
    <div v-else>
      <v-sheet
        v-for="(video, videoIndex) in videos"
        :key="`video-index-${videoIndex}`"
        rounded
        class="pa-2 rounded-sm border mb-2"
      >
        <video-card
          :video="video"
          :get-videos="getVideos"
        />
      </v-sheet>
      <p
        v-if="videos.length === 0"
        class="text-disabled text-center my-4"
      >
        {{ $t('components.video.noVideo') }}
      </p>
      <div class="text-center">
        <v-dialog
          v-model="addDialogVideo"
          width="500"
        >
          <template #activator="{ props }">
            <v-btn
              v-if="$auth.loggedIn"
              variant="tonal"
              color="indoor"
              v-bind="props"
            >
              <v-icon start>
                {{ mdiPlus }}
              </v-icon>
              {{ $t('actions.addVideo') }}
            </v-btn>
          </template>
          <v-card>
            <v-card-title class="d-flex align-center">
              {{ $t('actions.addVideo') }}
              <v-spacer />
              <v-btn
                icon
                variant="text"
                :title="$t('actions.close')"
                @click="addDialogVideo = false"
              >
                <v-icon>
                  {{ mdiClose }}
                </v-icon>
              </v-btn>
            </v-card-title>
            <div class="px-4 pb-4">
              <indoor-subscription-lock-alert
                v-if="currentUserIsGymAdmin() && gym.plan === 'free'"
                feature="video"
                :gym="gym"
              />
              <video-form
                :video="{ viewable_type: viewableType, viewable_id: viewableId }"
                :show-description="currentUserIsGymAdmin()"
                :enable-oblyk-video="currentUserIsGymAdmin() && gym.plan !== 'free'"
                :callback="getVideos"
              />
            </div>
          </v-card>
        </v-dialog>
      </div>
    </div>
  </div>
</template>

<script>
import { mdiPlus, mdiClose } from '@mdi/js'
import { GymRolesHelpers } from '~/mixins/GymRolesHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import VideoCard from '~/components/videos/VideoCard'
import VideoForm from '~/components/videos/forms/VideoForm'
import IndoorSubscriptionLockAlert from '~/components/indoorSubscription/IndoorSubscriptionLockAlert'

export default {
  name: 'GymRoutesVideoList',
  components: { IndoorSubscriptionLockAlert, VideoForm, VideoCard },
  mixins: [GymRolesHelpers],
  props: {
    gym: {
      type: Object,
      required: true
    },
    viewableType: {
      type: String,
      required: true
    },
    viewableId: {
      type: Number,
      required: true
    }
  },

  setup () {
    return {
      mdiPlus,
      mdiClose
    }
  },

  data () {
    return {
      videos: [],
      addDialogVideo: false,
      loadingVideos: true
    }
  },

  mounted () {
    this.getVideos()
  },

  methods: {
    getVideos () {
      this.loadingVideos = true
      this.addDialogVideo = false
      new OblykApi(this.$axios, this.$auth)
        .get('/videos', { viewable_type: this.viewableType, viewable_id: this.viewableId })
        .then((resp) => {
          this.videos = resp.data
        })
        .finally(() => {
          this.loadingVideos = false
        })
    }
  }
}
</script>
