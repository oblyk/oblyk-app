<template>
  <div>
    <page-header
      :title="$t('actions.editName', { name: organization?.name || '…' })"
      :back-to="organization?.app_path"
    />
    <v-container>
      <v-row
        v-if="organization"
        class="justify-center"
      >
        <v-col class="global-form-width">
          <organization-form :organization="organization" submit-methode="put" />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import OrganizationForm from '@/components/organizations/forms/OrganizationForm'
import { OrganizationConcern, useOrganizationConcern } from '@/concerns/OrganizationConcern'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, OrganizationForm },
  mixins: [OrganizationConcern],

  setup () {
    return useOrganizationConcern()
  },

  head () {
    return {
      title: this.$t('actions.editName', { name: this.organization?.name })
    }
  }
}
</script>
