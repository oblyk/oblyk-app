import OblykApi from '~/services/oblyk-api/OblykApi'

export const AlertConcern = {
  data () {
    return {
      alert: null,
      loadingAlert: true
    }
  },

  mounted () {
    if (this.$route.params.alertId) { this.getAlert() }
  },

  methods: {
    getAlert () {
      this.loadingAlert = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/alerts/${this.$route.params.alertId}`)
        .then((resp) => {
          this.alert = resp.data
        })
        .catch((err) => {
          if (err?.response?.status === 404) {
            showError({ statusCode: 404 })
            // Stay loading: the error page is loaded asynchronously and this page would render meanwhile
            return new Promise(() => {})
          } else {
            this.$bus.emit('alertFromApiError', err, 'alert')
          }
        })
        .finally(() => {
          this.loadingAlert = false
        })
    }
  }
}
