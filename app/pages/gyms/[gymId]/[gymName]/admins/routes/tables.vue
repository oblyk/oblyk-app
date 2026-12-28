<template>
  <div>
    <page-header
      :title="$t('components.gym.tabs.tables')"
      fluid-container
    />
    <v-container fluid>
      <div v-if="gym">
        <client-only>
          <gym-routes-table :gym="gym" />
        </client-only>
      </div>
    </v-container>
  </div>
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import PageHeader from '~/components/layouts/PageHeader'
import GymRoutesTable from '@/components/gymRoutes/GymRouteTable'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { PageHeader, GymRoutesTable },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.routes.tables.title', { name: this.gym?.name })
    }
  }
}
</script>
