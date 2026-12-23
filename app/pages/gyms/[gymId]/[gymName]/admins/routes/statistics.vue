<template>
  <v-container fluid>
    <div v-if="gym">
      <v-breadcrumbs :items="breadcrumbs" />
      <div class="d-flex align-center">
        <v-btn variant="text" :to="gym.app_paths.admin" icon>
          <v-icon>
            {{ mdiArrowLeft }}
          </v-icon>
        </v-btn>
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
</template>

<script>
import { mdiArrowLeft } from '@mdi/js'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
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
      mdiArrowLeft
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
          title: this.$t('components.gym.tabs.statistics'),
          to: `${this.gym?.app_paths?.admin}/routes/statistics`,
          exact: true
        }
      ]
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
