import OblykApi from '~/services/oblyk-api/OblykApi'

export const GymSectorConcern = {
  data () {
    return {
      gymSector: null,
      loadingGymSector: true
    }
  },

  created () {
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
          this.$root.$emit('alertFromApiError', err, 'gymSector')
        }).finally(() => {
          this.loadingGymSector = false
        })
    }
  }
}
