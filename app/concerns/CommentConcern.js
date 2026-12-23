import OblykApi from '~/services/oblyk-api/OblykApi'

export const CommentConcern = {
  data () {
    return {
      comment: null,
      loadingComment: true
    }
  },

  mounted () {
    if (this.$route.params.commentId) { this.getComment() }
  },

  methods: {
    getComment () {
      this.loadingComment = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/comments/${this.$route.params.commentId}`)
        .then((resp) => {
          this.comment = resp.data
        })
        .catch((err) => {
          if (err?.response?.status === 404) {
            showError({ statusCode: 404 })
            // Stay loading: the error page is loaded asynchronously and this page would render meanwhile
            return new Promise(() => {})
          } else {
            this.$bus.emit('alertFromApiError', err, 'comment')
          }
        }).finally(() => {
          this.loadingComment = false
        })
    }
  }
}
