import OblykApi from '~/services/oblyk-api/OblykApi'

export const LinkConcern = {
  data () {
    return {
      link: null,
      loadingLink: true
    }
  },

  created () {
    if (this.$route.params.linkId) { this.getLink() }
  },

  methods: {
    getLink () {
      this.loadingLink = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/links/${this.$route.params.linkId}`)
        .then((resp) => {
          this.link = resp.data
        })
        .catch((err) => {
          this.$root.$emit('alertFromApiError', err, 'link')
        }).finally(() => {
          this.loadingLink = false
        })
    }
  }
}
