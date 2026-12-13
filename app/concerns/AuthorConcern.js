import OblykApi from '~/services/oblyk-api/OblykApi'

export const AuthorConcern = {
  data () {
    return {
      author: null,
      loadingAuthor: true
    }
  },

  mounted () {
    if (this.$route.params.authorId) { this.getAuthor() }
  },

  methods: {
    getAuthor () {
      this.loadingAuthor = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/authors/${this.$route.params.authorId}`)
        .then((resp) => {
          this.author = resp.data
        })
        .catch((err) => {
          if (err?.response?.status === 404) {
            showError({ statusCode: 404 })
            // Stay loading: the error page is loaded asynchronously and this page would render meanwhile
            return new Promise(() => {})
          } else {
            this.$bus.emit('alertFromApiError', err, 'author')
          }
        })
        .finally(() => {
          this.loadingAuthor = false
        })
    }
  }
}
