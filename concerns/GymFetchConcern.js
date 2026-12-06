import OblykApi from '~/services/oblyk-api/OblykApi'

export const GymFetchConcern = {
  data () {
    return {
      gym: null
    }
  },
  async fetch () {
    this.gym = await new OblykApi(this.$axios, this.$auth)
      .get(`/gyms/${this.$route.params.gymId}`)
      .then((resp) => { return resp.data })
  }
}
