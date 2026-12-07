import { useApiResource } from '~/composables/useApiResource'
import { AppEnv } from '~/services/app-env/AppEnv'

// Chargement de `organization` (ancien fetch() du concern) : à appeler dans setup() de la page
export function useOrganizationConcern () {
  return useApiResource('organization', params => `/organizations/${params.organizationId}`)
}

export const OrganizationConcern = {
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
  }
}
