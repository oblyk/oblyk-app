<template>
  <div>
    <spinner v-if="loadingVideos" :full-height="false" />
    <div v-if="!loadingVideos">
      <v-row>
        <v-col
          v-for="video in videos"
          :key="`video-${video.id}`"
          cols="12"
          md="6"
          lg="4"
        >
          <video-card
            :video="video"
            :get-videos="getVideos"
          />
        </v-col>
      </v-row>

      <loading-more
        :get-function="getVideos"
        :no-more-data="noMoreDataToLoad"
        :loading-more="loadingMoreData"
      />

      <p
        v-if="videos.length === 0 && !loadingVideos"
        class="text-center text-disabled mt-5 mb-5"
      >
        {{ $t('components.video.noVideo') }}
      </p>
    </div>
  </div>
</template>

<script>
import Spinner from '~/components/layouts/Spiner'
import VideoCard from '~/components/videos/VideoCard'
import LoadingMore from '~/components/layouts/LoadingMore'
import { LoadingMoreHelpers } from '~/mixins/LoadingMoreHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: { LoadingMore, VideoCard, Spinner },
  mixins: [LoadingMoreHelpers],
  props: {
    user: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      loadingVideos: true,
      videos: []
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Videos de {name}',
        metaDescription: "Voir les vidéos d'escalade prise par {name} sur les différentes falaises qu'iel a parcourut"
      },
      en: {
        metaTitle: 'Videos of {name}',
        metaDescription: 'See the climbing videos taken by {name} on the different cliffs he climbed'
      }
    }
  },

  head () {
    return {
      title: this.userMetaTitle,
      meta: [
        { hid: 'description', name: 'description', content: this.userMetaDescription },
        { hid: 'og:title', property: 'og:title', content: this.userMetaTitle },
        { hid: 'og:description', property: 'og:description', content: this.userMetaDescription },
        { hid: 'og:url', property: 'og:url', content: this.userMetaUrl }
      ]
    }
  },

  computed: {
    userMetaTitle () {
      return this.$t('metaTitle', { name: this.user?.first_name })
    },
    userMetaDescription () {
      return this.$t('metaDescription', { name: this.user?.first_name })
    },
    userMetaUrl () {
      if (this.user) {
        return `${AppEnv.appUrl}${this.user?.app_path}/videos`
      }
      return ''
    }
  },

  mounted () {
    this.getVideos()
  },

  methods: {
    getVideos () {
      this.moreIsBeingLoaded()
      new OblykApi(this.$axios, this.$auth)
        .get(`/users/${this.user.uuid}/videos`, { page: this.page })
        .then((resp) => {
          for (const video of resp.data) {
            this.videos.push(video)
          }
          this.successLoadingMore(resp)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'video')
          this.failureToLoadingMore()
        })
        .finally(() => {
          this.loadingVideos = false
          this.finallyMoreIsLoaded()
        })
    }
  }
}
</script>
