import OblykApi from '~/services/oblyk-api/OblykApi'

export const GuideBookPdfConcern = {
  data () {
    return {
      guideBookPdf: null
    }
  },

  async fetch () {
    this.guideBookPdf = await new OblykApi(this.$axios, this.$auth)
      .get(`/public/guide_book_pdfs/${this.$route.params.guideBookPdfId}`)
      .then((resp) => { return resp.data })
  }
}
