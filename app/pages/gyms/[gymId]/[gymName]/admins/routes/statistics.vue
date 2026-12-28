<template>
  <div>
    <page-header
      :title="$t('components.gym.tabs.statistics')"
      fluid-container
    />
    <v-container fluid>
      <div v-if="gym">
        <div class="d-flex align-center">
          <v-spacer />
          <gym-admin-routes-tabs :gym="gym" />
        </div>
        <indoor-subscription-lock-alert
          feature="statistics"
          :gym="gym"
          class="my-4"
        />
        <div v-if="gym.plan !== 'free'">
          <!-- Filters -->
          <gym-statistic-filters
            :emit-filters="emitFilters"
            :gym="gym"
          />

          <!-- Statistic -->
          <v-row class="mt-2">
            <!-- Figures -->
            <v-col
              cols="12"
              md="4"
              class="align-stretch"
            >
              <gym-statistic-figures
                :filters="filters"
                :gym="gym"
              />
            </v-col>

            <!-- Route by grades -->
            <v-col
              cols="12"
              md="4"
              class="align-stretch"
            >
              <gym-statistic-grades-chart
                :filters="filters"
                :gym="gym"
              />
            </v-col>

            <!-- Routes by level -->
            <v-col
              cols="12"
              md="4"
              class="align-stretch"
            >
              <gym-statistic-levels-chart
                :filters="filters"
                :gym="gym"
              />
            </v-col>

            <!-- Notes -->
            <v-col
              cols="12"
              md="3"
              class="align-stretch"
            >
              <gym-statistic-like-figures
                :filters="filters"
                :gym="gym"
              />
            </v-col>

            <!-- Opening frequencies -->
            <v-col
              cols="12"
              md="9"
              class="align-stretch"
            >
              <gym-statistic-opening-frequencies-chart
                :filters="filters"
                :gym="gym"
              />
            </v-col>
          </v-row>
        </div>
      </div>
    </v-container>
  </div>
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import PageHeader from '~/components/layouts/PageHeader'
import GymAdminRoutesTabs from '~/components/gyms/layouts/GymAdminRoutesTabs.vue'
import GymStatisticFilters from '~/components/gymStatistics/GymStatisticFilters.vue'
import GymStatisticFigures from '~/components/gymStatistics/GymStatisticFigures.vue'
import GymStatisticGradesChart from '~/components/gymStatistics/GymStatisticGradesChart.vue'
import GymStatisticLevelsChart from '~/components/gymStatistics/GymStatisticLevelsChart.vue'
import GymStatisticOpeningFrequenciesChart from '~/components/gymStatistics/GymStatisticOpeningFrequenciesChart.vue'
import GymStatisticLikeFigures from '~/components/gymStatistics/GymStatisticLikeFigures.vue'
import { DateHelpers } from '~/mixins/DateHelpers'
import IndoorSubscriptionLockAlert from '~/components/indoorSubscription/IndoorSubscriptionLockAlert.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: {
    PageHeader,
    IndoorSubscriptionLockAlert,
    GymStatisticLikeFigures,
    GymStatisticOpeningFrequenciesChart,
    GymStatisticLevelsChart,
    GymStatisticGradesChart,
    GymStatisticFigures,
    GymStatisticFilters,
    GymAdminRoutesTabs
  },
  mixins: [GymFetchConcern, DateHelpers],

  setup () {
    return {
      ...useGymFetchConcern(),
    }
  },

  data () {
    return {
      filters: {
        date: this.ISODateToday(),
        spaceIds: [],
        openerIds: []
      }
    }
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.routes.statistics.title', { name: this.gym?.name })
    }
  },

  methods: {
    emitFilters (filters) {
      this.filters = {
        date: filters.date,
        space_ids: filters.spaceIds,
        opener_ids: filters.openerIds
      }
    }
  }
}
</script>
