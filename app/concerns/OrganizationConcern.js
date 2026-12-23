import { useApiResource } from '~/composables/useApiResource'
import { AppEnv } from '~/services/app-env/AppEnv'

export function useOrganizationConcern () {
  const { organization, organizationPending, organizationError, refreshOrganization } = useApiResource('organization', params => `/organizations/${params.organizationId}`, { notFoundError: true })
  return { organization, organizationPending, organizationError, refreshOrganization }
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
        { property: 'og:title', content: this.organizationMetaTitle },
        { property: 'og:url', content: this.organizationMetaUrl }
      ]
    }
  }
}
