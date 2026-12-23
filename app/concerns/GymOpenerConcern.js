import OblykApi from '~/services/oblyk-api/OblykApi'

export const GymOpenerConcern = {
  data () {
    return {
      gymOpener: null,
      loadingGymOpener: true
    }
  },

  mounted () {
    if (this.$route.params.gymOpenerId) { this.getGymOpener() }
  },

  methods: {
    getGymOpener () {
      this.loadingGymOpener = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/gym_openers/${this.$route.params.gymOpenerId}`)
        .then((resp) => {
          this.gymOpener = resp.data
        })
        .catch((err) => {
          if (err?.response?.status === 404) {
            showError({ statusCode: 404 })
            // Stay loading: the error page is loaded asynchronously and this page would render meanwhile
            return new Promise(() => {})
          } else {
            this.$bus.emit('alertFromApiError', err, 'gymOpener')
          }
        }).finally(() => {
          this.loadingGymOpener = false
        })
    }
  }
}
