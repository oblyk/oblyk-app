import OblykApi from '~/services/oblyk-api/OblykApi'

export const CragRouteConcern = {
  data () {
    return {
      cragRoute: null
    }
  },

  async fetch () {
    this.cragRoute = await new OblykApi(this.$axios, this.$auth)
      .get(`/public/crags/${this.$route.params.cragId}/crag_routes/${this.$route.params.cragRouteId}`)
      .then((resp) => { return resp.data })
  }
}
