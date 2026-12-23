<template>
  <v-container fluid>
    <div v-if="gym">
      <v-breadcrumbs :items="breadcrumbs" />
      <client-only>
        <gym-routes-table :gym="gym" />
      </client-only>
    </div>
  </v-container>
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import GymRoutesTable from '@/components/gymRoutes/GymRouteTable'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { GymRoutesTable },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.routes.tables.title', { name: this.gym?.name })
    }
  },

  computed: {
    breadcrumbs () {
      return [
        {
          title: this.gym?.name,
          disabled: true
        },
        {
          title: this.$t('components.gymAdmin.home'),
          to: this.gym?.app_paths?.admin,
          exact: true
        },
        {
          title: this.$t('components.gymAdmin.routes'),
          disabled: true
        },
        {
          title: this.$t('components.gym.tabs.tables'),
          to: `${this.gym?.app_paths?.admin}/routes/tables`,
          exact: true
        }
      ]
    }
  }
}
</script>
