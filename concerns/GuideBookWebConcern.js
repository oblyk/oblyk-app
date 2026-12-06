import OblykApi from '~/services/oblyk-api/OblykApi'

export const GuideBookWebConcern = {
  data () {
    return {
      guideBookWeb: null
    }
  },

  async fetch () {
    this.guideBookWeb = await new OblykApi(this.$axios, this.$auth)
      .get(`/public/guide_book_webs/${this.$route.params.guideBookWebId}`)
      .then((resp) => { return resp.data })
  }
}
