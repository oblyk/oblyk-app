import OblykApi from '~/services/oblyk-api/OblykApi'

export const GymSectorConcern = {
  data () {
    return {
      gymSector: null,
      loadingGymSector: true
    }
  },

  mounted () {
    if (
      this.$route.params.gymId &&
      this.$route.params.gymSpaceId &&
      this.$route.params.gymSectorId
    ) {
      this.getGymSector(
        this.$route.params.gymId,
        this.$route.params.gymSpaceId,
        this.$route.params.gymSectorId
      )
    }
  },

  methods: {
    getGymSector (gymId, gymSpaceId, gymSectorId) {
      this.loadingGymSector = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${gymId}/gym_spaces/${gymSpaceId}/gym_sectors/${gymSectorId}`)
        .then((resp) => {
          this.gymSector = resp.data
        })
        .catch((err) => {
          if (err?.response?.status === 404) {
            showError({ statusCode: 404 })
            // Stay loading: the error page is loaded asynchronously and this page would render meanwhile
            return new Promise(() => {})
          } else {
            this.$bus.emit('alertFromApiError', err, 'gymSector')
          }
        }).finally(() => {
          this.loadingGymSector = false
        })
    }
  }
}
