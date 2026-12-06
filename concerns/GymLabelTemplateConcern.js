import OblykApi from '~/services/oblyk-api/OblykApi'

export const GymLabelTemplateConcern = {
  data () {
    return {
      gymLabelTemplate: null,
      loadingGymLabelTemplate: true
    }
  },

  created () {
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
          this.$root.$emit('alertFromApiError', err, 'gymLabelTemplate')
        }).finally(() => {
          this.loadingGymLabelTemplate = false
        })
    }
  }
}
