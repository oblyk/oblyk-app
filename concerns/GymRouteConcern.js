import OblykApi from '~/services/oblyk-api/OblykApi'

export const GymRouteConcern = {
  data () {
    return {
      gymRoute: null,
      loadingGymRoute: true
    }
  },

  created () {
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
          this.$root.$emit('alertFromApiError', err, 'gymRoute')
        }).finally(() => {
          this.loadingGymRoute = false
        })
    }
  }
}
