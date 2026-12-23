import OblykApi from '~/services/oblyk-api/OblykApi'

export const LinkConcern = {
  data () {
    return {
      link: null,
      loadingLink: true
    }
  },

  mounted () {
    if (this.$route.params.linkId) { this.getLink() }
  },

  methods: {
    getLink () {
      this.loadingLink = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/links/${this.$route.params.linkId}`)
        .then((resp) => {
          this.link = resp.data
        })
        .catch((err) => {
          if (err?.response?.status === 404) {
            showError({ statusCode: 404 })
            // Stay loading: the error page is loaded asynchronously and this page would render meanwhile
            return new Promise(() => {})
          } else {
            this.$bus.emit('alertFromApiError', err, 'link')
          }
        }).finally(() => {
          this.loadingLink = false
        })
    }
  }
}
