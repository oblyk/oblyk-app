import OblykApi from '~/services/oblyk-api/OblykApi'

export const GymSpaceGroupConcern = {
  data () {
    return {
      gymSpaceGroup: null,
      loadingGymSpaceGroup: true
    }
  },

  mounted () {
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
          if (err?.response?.status === 404) {
            showError({ statusCode: 404 })
            // Stay loading: the error page is loaded asynchronously and this page would render meanwhile
            return new Promise(() => {})
          } else {
            this.$bus.emit('alertFromApiError', err, 'gymSpaceGroup')
          }
        }).finally(() => {
          this.loadingGymSpaceGroup = false
        })
    }
  }
}
