import OblykApi from '~/services/oblyk-api/OblykApi'
import { AppEnv } from '~/services/app-env/AppEnv'

export const OrganizationConcern = {
  data () {
    return {
      organization: null
    }
  },

  computed: {
    organizationMetaTitle () {
      return (this.organization || {}).name
    },
    organizationMetaUrl () {
      if (this.organization) {
        return `${AppEnv.appUrl}${this.organization.app_path}`
      }
    }
  },

  head () {
    return {
      title: this.organizationMetaTitle,
      meta: [
        { hid: 'og:title', property: 'og:title', content: this.organizationMetaTitle },
        { hid: 'og:url', property: 'og:url', content: this.organizationMetaUrl }
      ]
    }
  },

  async fetch () {
    this.organization = await new OblykApi(this.$axios, this.$auth)
      .get(`/organizations/${this.$route.params.organizationId}`)
      .then((resp) => { return resp.data })
  }
}
