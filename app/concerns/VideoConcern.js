import OblykApi from '~/services/oblyk-api/OblykApi'

export const VideoConcern = {
  data () {
    return {
      video: null,
      loadingVideo: true
    }
  },

  mounted () {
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
          if (err?.response?.status === 404) {
            showError({ statusCode: 404 })
            // Stay loading: the error page is loaded asynchronously and this page would render meanwhile
            return new Promise(() => {})
          } else {
            this.$bus.emit('alertFromApiError', err, 'video')
          }
        }).finally(() => {
          this.loadingVideo = false
        })
    }
  }
}
