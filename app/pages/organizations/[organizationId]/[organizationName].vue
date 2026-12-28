<template>
  <div v-if="organization">
    <page-header :title="organization.name" />
    <nuxt-page :organization="organization" />
    <app-footer />
  </div>
</template>

<script>
import { OrganizationConcern, useOrganizationConcern } from '@/concerns/OrganizationConcern'
import PageHeader from '~/components/layouts/PageHeader'
import AppFooter from '@/components/layouts/AppFooter'

export default {
  components: { PageHeader, AppFooter },
  mixins: [OrganizationConcern],

  setup () {
    return useOrganizationConcern()
  }
}
</script>
