import OblykApi from '~/services/oblyk-api/OblykApi'

export const ParkConcern = {
  data () {
    return {
      park: null
    }
  },

  async fetch () {
    this.park = await new OblykApi(this.$axios, this.$auth)
      .get(`/public/crags/${this.$route.params.cragId}/parks/${this.$route.params.parkId}`)
      .then((resp) => { return resp.data })
  }
}
