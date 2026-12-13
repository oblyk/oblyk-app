import OblykApi from '~/services/oblyk-api/OblykApi'

export const GymLabelTemplateConcern = {
  data () {
    return {
      gymLabelTemplate: null,
      loadingGymLabelTemplate: true
    }
  },

  // mounted et non created : l'appel API ne doit partir que côté client, sinon le rendu serveur (qui attend
  // d'autres données) peut recevoir la réponse avant la fin du rendu et ne plus correspondre au client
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
