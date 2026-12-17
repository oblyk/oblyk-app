import OblykApi from '~/services/oblyk-api/OblykApi'

export const GymLabelTemplateConcern = {
  data () {
    return {
      gymLabelTemplate: null,
      loadingGymLabelTemplate: true
    }
  },

  // mounted, not created: the API call must only run client side, otherwise server rendering (which waits
  // for other data) may receive the response before rendering ends and no longer match the client
  mounted () {
    if (this.$route.params.gymLabelTemplateId) { this.getGymLabelTemplate() }
  },

  methods: {
    getGymLabelTemplate () {
      this.loadingGymLabelTemplate = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/gym_label_templates/${this.$route.params.gymLabelTemplateId}`)
        .then((resp) => {
          this.gymLabelTemplate = resp.data
        })
        .catch((err) => {
          if (err?.response?.status === 404) {
            showError({ statusCode: 404 })
            // Stay loading: the error page is loaded asynchronously and this page would render meanwhile
            return new Promise(() => {})
          } else {
            this.$bus.emit('alertFromApiError', err, 'gymLabelTemplate')
          }
        }).finally(() => {
          this.loadingGymLabelTemplate = false
        })
    }
  }
}
