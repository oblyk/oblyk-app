<template>
  <div>
    <p class="mb-4">
      <v-icon start>
        {{ mdiVideo }}
      </v-icon>
      {{ $t('components.video.title') }}
    </p>

    <spinner v-if="loadingVideos" :full-height="false" />
    <div v-if="!loadingVideos">
      <v-row>
        <v-col
          v-for="video in videos"
          :key="`video-${video.id}`"
          cols="12"
          md="6"
          :lg="lgCol"
        >
          <video-card
            :video="video"
            :get-videos="getVideos"
          />
        </v-col>
      </v-row>
      <p
        v-if="videos.length === 0"
        class="text-disabled my-5 text-center"
      >
        {{ $t('components.video.noVideo') }}
      </p>
      <client-only>
        <p class="text-right mb-4">
          <v-btn
            v-if="$auth.loggedIn"
            :to="`/videos/CragRoute/${cragRoute.id}/new?redirect_to=${$route.fullPath}`"
            variant="outlined"
            color="primary"
          >
            <v-icon size="small" start>
              {{ mdiVideoPlus }}
            </v-icon>
            {{ $t('actions.addVideo') }}
          </v-btn>
        </p>
      </client-only>
    </div>
  </div>
</template>

<script>
import { mdiVideo, mdiVideoPlus } from '@mdi/js'
import Spinner from '@/components/layouts/Spiner'
import VideoCard from '@/components/videos/VideoCard'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'CragRouteVideos',
  components: { VideoCard, Spinner },
  props: {
    cragRoute: {
      type: Object,
      required: true
    },
    lgCol: {
      type: String,
      default: null
    }
  },

  setup () {
    return {
      mdiVideo,
      mdiVideoPlus
    }
  },

  data () {
    return {
      loadingVideos: true,
      videos: []
    }
  },

  watch: {
    cragRoute () {
      this.getVideos()
    }
  },

  mounted () {
    this.getVideos()
  },

  methods: {
    getVideos () {
      this.loadingVideos = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/crag_routes/${this.cragRoute.id}/videos`)
        .then((resp) => {
          this.videos = resp.data
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'cragRoute')
        })
        .finally(() => {
          this.loadingVideos = false
        })
    }
  }
}
</script>
