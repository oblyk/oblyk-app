<template>
  <v-card class="full-height d-flex flex-column justify-space-between">
    <v-card-title class="d-flex align-center">
      <v-icon start size="md">
        {{ mdiMessageVideo }}
      </v-icon>
      {{ $t('components.gymAdmin.commentAndVideo') }}
    </v-card-title>
    <v-card-text class="text-center d-flex align-center justify-space-around">
      <div>
        <p class="big-font-size font-weight-bold mb-n3">
          {{ figures.comments_count !== null ? figures.comments_count : '...' }}
        </p>
        <small>
          {{ $t('components.gymAdmin.comments') }}
        </small>
        <div v-if="newCount && newCount.comment && newCount.comment.count > 0">
          <v-chip
            color="red"
            size="small"
            variant="flat"
          >
            {{ $t('common.new', { count: newCount.comment.count }, newCount.comment.count) }}
          </v-chip>
        </div>
      </div>
      <div>
        <p class="big-font-size font-weight-bold mb-n3">
          {{ figures.videos_count !== null ? figures.videos_count : '...' }}
        </p>
        <small>
          {{ $t('components.gymAdmin.videos') }}
        </small>
        <div v-if="newCount && newCount.video && newCount.video.count > 0">
          <v-chip
            color="red"
            size="small"
            variant="flat"
          >
            {{ $t('common.new', { count: newCount.video.count }, newCount.video.count) }}
          </v-chip>
        </div>
      </div>
    </v-card-text>
    <v-card-actions>
      <v-btn
        variant="tonal"
        color="indoor"
        class="ml-auto"
        :to="`${gym.app_paths.admin}/comments`"
      >
        <v-icon start>
          {{ mdiComment }}
        </v-icon>
        {{ $t('components.gymAdmin.comments') }}
      </v-btn>
      <v-btn
        variant="tonal"
        color="indoor"
        :to="`${gym.app_paths.admin}/videos`"
      >
        <v-icon start>
          {{ mdiMovieOpen }}
        </v-icon>
        {{ $t('components.gymAdmin.videos') }}
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import { mdiMessageVideo, mdiMovieOpen, mdiComment } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'GymAdminCommentAndVideoFigures',
  props: {
    gym: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiMessageVideo,
      mdiMovieOpen,
      mdiComment
    }
  },

  data () {
    return {
      figures: {},
      newCount: null
    }
  },

  mounted () {
    this.getFigures()
    this.getNewElement()
  },

  methods: {
    getFigures () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.gym.id}/figures`, {
          figures: ['comments_count', 'videos_count']
        })
        .then((resp) => { this.figures = resp.data })
    },

    getNewElement () {
      const administeredGym = this.$auth.user.gym_roles.find(administeredGym => administeredGym.gym_id === this.gym.id)
      const feeds = []
      if (administeredGym.subscribe_to_comment_feed) { feeds.push('comment') }
      if (administeredGym.subscribe_to_video_feed) { feeds.push('video') }
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.gym.id}/gym_administrators/new_in_feeds`, { feeds })
        .then((resp) => { this.newCount = resp.data })
    }
  }
}
</script>
