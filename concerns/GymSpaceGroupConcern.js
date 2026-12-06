import OblykApi from '~/services/oblyk-api/OblykApi'

export const GymSpaceGroupConcern = {
  data () {
    return {
      gymSpaceGroup: null,
      loadingGymSpaceGroup: true
    }
  },

  created () {
    if (this.$route.params.gymSpaceGroupId) { this.getGymSpaceGroup() }
  },

  methods: {
    getGymSpaceGroup () {
      this.loadingGymSpaceGroup = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/gym_space_groups/${this.$route.params.gymSpaceGroupId}`)
        .then((resp) => {
          this.gymSpaceGroup = resp.data
        })
        .catch((err) => {
          this.$root.$emit('alertFromApiError', err, 'gymSpaceGroup')
        }).finally(() => {
          this.loadingGymSpaceGroup = false
        })
    }
  }
}
