import OblykApi from '~/services/oblyk-api/OblykApi'

export const GymOpenerConcern = {
  data () {
    return {
      gymOpener: null,
      loadingGymOpener: true
    }
  },

  created () {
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
          this.$root.$emit('alertFromApiError', err, 'gymOpener')
        }).finally(() => {
          this.loadingGymOpener = false
        })
    }
  }
}
