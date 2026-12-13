import OblykApi from '~/services/oblyk-api/OblykApi'

export const GymRouteConcern = {
  data () {
    return {
      gymRoute: null,
      loadingGymRoute: true
    }
  },

  mounted () {
    if (
      this.$route.params.gymId &&
      this.$route.params.gymSpaceId &&
      this.$route.params.gymRouteId
    ) {
      this.getGymRoute()
    }
  },

  methods: {
    getGymRoute () {
      this.loadingGymRoute = true
      const { gymId, gymSpaceId, gymRouteId } = this.$route.params
      new OblykApi(this.$axios, this.$auth)
        .get(gymSpaceId ? `/gyms/${gymId}/gym_spaces/${gymSpaceId}/gym_routes/${gymRouteId}` : `/gyms/${gymId}/gym_routes/${gymRouteId}`)
        .then((resp) => {
          this.gymRoute = resp.data
        })
        .catch((err) => {
          if (err?.response?.status === 404) {
            showError({ statusCode: 404 })
            // Stay loading: the error page is loaded asynchronously and this page would render meanwhile
            return new Promise(() => {})
          } else {
            this.$bus.emit('alertFromApiError', err, 'gymRoute')
          }
        }).finally(() => {
          this.loadingGymRoute = false
        })
    }
  }
}
