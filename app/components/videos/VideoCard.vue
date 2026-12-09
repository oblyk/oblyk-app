<template>
  <div>
    <div
      v-if="video.video_service !== 'oblyk_video'"
      v-html="video.embedded_code"
    />
    <oblyk-video
      v-else
      :video="video"
      rounded
      class="mb-1"
    />
    <div
      v-if="video.description"
      class="text-body-small mb-2"
    >
      {{ video.description }}
    </div>
    <div class="d-flex justify-space-between">
      <owner-label
        :owner="video.user"
        :history="video.history"
        :edit-path="`${video.app_path}/edit?redirect_to=${$route.fullPath}`"
        :delete-function="deleteVideo"
        :reports="{ type: 'Video', id: video.id }"
      />
      <like-btn
        :likeable-id="video.id"
        likeable-type="Video"
        :initial-like-count="video.likes_count"
      />
    </div>
    <div v-if="newVideo">
      <v-chip
        v-once
        color="red"
        size="x-small"
        variant="flat"
      >
        New
      </v-chip>
    </div>
  </div>
</template>

<script>
import { DateHelpers } from '~/mixins/DateHelpers'
import OwnerLabel from '@/components/users/OwnerLabel'
import LikeBtn from '~/components/forms/LikeBtn'
import OblykVideo from '~/components/ui/OblykVideo'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'VideoCard',
  components: { OblykVideo, LikeBtn, OwnerLabel },
  mixins: [DateHelpers],
  props: {
    video: {
      type: Object,
      required: true
    },
    getVideos: {
      type: Function,
      default: null
    },
    lastRead: {
      type: String,
      default: null
    }
  },

  head () {
    return {
      script: [
        { src: 'https://cdn.iframe.ly/embed.js' }
      ]
    }
  },

  computed: {
    newVideo () {
      if (this.lastRead === null) {
        return false
      } else {
        return this.dateIsBeforeDate(this.video.history.created_at, this.lastRead)
      }
    }
  },

  methods: {
    deleteVideo () {
      if (confirm(this.$t('actions.areYouSur'))) {
        new OblykApi(this.$axios, this.$auth)
          .delete(`/videos/${this.video.id}`)
          .then(() => {
            this.getVideos()
          })
          .catch((err) => {
            this.$bus.emit('alertFromApiError', err, 'video')
          })
      }
    }
  }
}
</script>
