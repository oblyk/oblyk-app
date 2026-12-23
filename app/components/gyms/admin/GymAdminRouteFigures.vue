<template>
  <v-card class="full-height d-flex flex-column justify-space-between">
    <v-card-title class="d-flex align-center">
      <v-icon start size="md">
        {{ mdiSourceBranch }}
      </v-icon>
      {{ $t('components.gymAdmin.routes') }}
    </v-card-title>
    <v-card-text class="d-flex align-center justify-center pb-0">
      <strong class="big-font-size font-weight-bold">
        {{ figures.mounted_gym_routes_count !== null ? figures.mounted_gym_routes_count : '...' }}
      </strong>
    </v-card-text>
    <v-card-actions>
      <v-menu>
        <template #activator="{ props }">
          <v-btn
            variant="text"
            min-width="25"
            class="ml-auto"
            v-bind="props"
          >
            <v-icon>
              {{ mdiDotsVertical }}
            </v-icon>
          </v-btn>
        </template>
        <v-list>
          <v-list-item
            :to="`${gym.app_paths.admin}/opening-sheets`"
          >
            <template #prepend>
              <v-icon>
                {{ mdiFileRefreshOutline }}
              </v-icon>
            </template>
              <v-list-item-title>
                {{ $t('components.openingSheet.list') }}
              </v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
      <v-btn
        variant="tonal"
        color="indoor"
        :to="`${gym.app_paths.admin}/routes/tables`"
      >
        <v-icon start>
          {{ mdiTable }}
        </v-icon>
        {{ $t('components.gymAdmin.table') }}
      </v-btn>
      <v-menu>
        <template #activator="{ props }">
          <v-btn
            class="ml-2"
            variant="tonal"
            color="indoor"
            v-bind="props"
          >
            <v-icon start>
              {{ mdiChartBar }}
            </v-icon>
            {{ $t('components.gymAdmin.statistic') }}
            <v-icon
              v-if="gym.plan !== 'full_package'"
              end
              color="deep-purple-lighten-3"
            >
              {{ mdiArrowUpBoldHexagonOutline }}
            </v-icon>
          </v-btn>
        </template>
        <v-list>
          <v-list-item :to="`${gym.app_paths.admin}/routes/statistics`">
            <template #prepend>
              <v-icon>
                {{ mdiChartBar }}
              </v-icon>
            </template>
              <v-list-item-title>
                {{ $t('components.gymAdmin.statistic') }}
              </v-list-item-title>
          </v-list-item>
          <v-list-item :to="`${gym.app_paths.admin}/routes/cross-statistics`">
            <template #prepend>
              <v-icon>
                {{ mdiTablePivot }}
              </v-icon>
            </template>
              <v-list-item-title>
                {{ $t('components.gym.tabs.crossStatistics') }}
              </v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </v-card-actions>
  </v-card>
</template>

<script>
import {
  mdiSourceBranch,
  mdiTable,
  mdiChartBar,
  mdiDotsVertical,
  mdiFileRefreshOutline,
  mdiArrowUpBoldHexagonOutline,
  mdiTablePivot
} from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'GymAdminRouteFigures',
  props: {
    gym: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiSourceBranch,
      mdiTable,
      mdiChartBar,
      mdiDotsVertical,
      mdiFileRefreshOutline,
      mdiArrowUpBoldHexagonOutline,
      mdiTablePivot
    }
  },

  data () {
    return {
      figures: {}
    }
  },

  mounted () {
    this.getFigures()
  },

  methods: {
    getFigures () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.gym.id}/figures`, {
          figures: ['mounted_gym_routes_count']
        })
        .then((resp) => { this.figures = resp.data })
    }
  }
}
</script>
