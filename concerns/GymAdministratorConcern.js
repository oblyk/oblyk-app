import OblykApi from '~/services/oblyk-api/OblykApi'

export const GymAdministratorConcern = {
  data () {
    return {
      gymAdministrator: null
    }
  },

  async fetch () {
    this.gymAdministrator = await new OblykApi(this.$axios, this.$auth)
      .get(`/gyms/${this.$route.params.gymId}/gym_administrators/${this.$route.params.gymAdministratorId}`)
      .then((resp) => { return resp.data })
  }
}
