import OblykApi from '~/services/oblyk-api/OblykApi'

export const PlaceOfSaleConcern = {
  data () {
    return {
      placeOfSale: null,
      loadingPlaceOfSale: true
    }
  },

  mounted () {
    if (this.$route.params.placeOfSaleId) { this.getPlaceOfSale() }
  },

  methods: {
    getPlaceOfSale () {
      this.loadingPlaceOfSale = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/guide_book_papers/${this.$route.params.guideBookPaperId}/place_of_sales/${this.$route.params.placeOfSaleId}`)
        .then((resp) => {
          this.placeOfSale = resp.data
        })
        .catch((err) => {
          if (err?.response?.status === 404) {
            showError({ statusCode: 404 })
            // Stay loading: the error page is loaded asynchronously and this page would render meanwhile
            return new Promise(() => {})
          } else {
            this.$bus.emit('alertFromApiError', err, 'placeOfSale')
          }
        }).finally(() => {
          this.loadingPlaceOfSale = false
        })
    }
  }
}
