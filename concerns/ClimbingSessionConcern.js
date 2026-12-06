import OblykApi from '~/services/oblyk-api/OblykApi'

export const ClimbingSessionConcern = {
  data () {
    return {
      climbingSession: null
    }
  },

  async fetch () {
    this.climbingSession = await new OblykApi(this.$axios, this.$auth)
      .get(`/current_users/climbing_sessions/${this.$route.params.sessionDate}`)
      .then((resp) => { return resp.data })
  }
}
