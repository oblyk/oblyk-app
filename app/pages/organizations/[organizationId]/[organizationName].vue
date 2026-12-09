<template>
  <div v-if="organization">
    <nuxt-page :organization="organization" />
    <app-footer />
  </div>
</template>

<script>
import { OrganizationConcern, useOrganizationConcern } from '@/concerns/OrganizationConcern'
import AppFooter from '@/components/layouts/AppFooter'

export default {
  components: { AppFooter },
  mixins: [OrganizationConcern],

  setup () {
    return useOrganizationConcern()
  }
}
</script>
