<template>
  <v-container fluid>
    <div v-if="gym">
      <v-breadcrumbs :items="breadcrumbs" />
      <gym-admin-routes-tabs :gym="gym" />
      <client-only>
        <gym-routes-table
          :gym="gym"
          class="mt-2"
        />
      </client-only>
    </div>
  </v-container>
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import GymRoutesTable from '@/components/gymRoutes/GymRouteTable'
import GymAdminRoutesTabs from '~/components/gyms/layouts/GymAdminRoutesTabs.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { GymAdminRoutesTabs, GymRoutesTable },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: '{name} - Gestion des ouvertures'
      },
      en: {
        metaTitle: '{name} - Routes management'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle', { name: this.gym?.name })
    }
  },

  computed: {
    breadcrumbs () {
      return [
        {
          text: this.gym?.name,
          disable: true
        },
        {
          text: this.$t('components.gymAdmin.home'),
          to: this.gym?.app_paths?.admin,
          exact: true
        },
        {
          text: this.$t('components.gymAdmin.routes'),
          disabled: true
        },
        {
          text: this.$t('components.gym.tabs.tables'),
          to: `${this.gym?.app_paths?.admin}/routes/tables`,
          exact: true
        }
      ]
    }
  }
}
</script>
