import OblykApi from '~/services/oblyk-api/OblykApi'

export const VideoConcern = {
  data () {
    return {
      video: null,
      loadingVideo: true
    }
  },

  created () {
    if (this.$route.params.videoId) { this.getVideo() }
  },

  methods: {
    getVideo () {
      this.loadingVideo = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/videos/${this.$route.params.videoId}`)
        .then((resp) => {
          this.video = resp.data
        })
        .catch((err) => {
          this.$root.$emit('alertFromApiError', err, 'video')
        }).finally(() => {
          this.loadingVideo = false
        })
    }
  }
}
