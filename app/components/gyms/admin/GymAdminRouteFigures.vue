<template>
  <v-card class="full-height d-flex flex-column justify-space-between">
    <v-card-title>
      <v-icon start>
        {{ mdiSourceBranch }}
      </v-icon>
      {{ $t('components.gymAdmin.routes') }}
    </v-card-title>
    <v-card-text class="text-center pt-5 pb-7">
      <strong class="big-font-size">
        {{ figures.mounted_gym_routes_count !== null ? figures.mounted_gym_routes_count : '...' }}
      </strong>
    </v-card-text>
    <v-card-actions>
      <v-menu>
        <template #activator="{ props }">
          <v-btn
            icon
            variant="text"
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
        elevation="0"
        color="primary"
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
            elevation="0"
            color="primary"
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
                <v-chip
                  size="small"
                  color="blue-darken-2"
                  class="ml-1 font-weight-bold"
                  variant="flat"
                >
                  new
                </v-chip>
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
