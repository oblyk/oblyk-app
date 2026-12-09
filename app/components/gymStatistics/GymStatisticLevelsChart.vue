<template>
  <v-sheet class="rounded pa-4 full-height">
    <h4 class="mb-4">
      <v-icon start>
        {{ mdiTag }}
      </v-icon>
      {{ $t('components.gymStatistic.levelChartTitle') }}
    </h4>
    <p
      v-if="loading"
      class="text-center mb-4"
    >
      {{ $t('common.loading') }}
    </p>
    <div v-else>
      <div v-if="levels.length > 0">
        <indoor-level-chart
          :data="levels[chartIndex].chart"
          :height-class="levels.length > 1 ? 'height-220' : 'height-250'"
        />
        <div
          v-if="levels.length > 1"
          class="text-no-wrap overflow-x-auto mt-3"
        >
          <v-chip
            v-for="(level, levelIndex) in levels"
            :key="`level-index-${levelIndex}`"
            :color="levelIndex === chartIndex ? 'primary' : ''"
            variant="outlined"
            class="mr-1"
            @click="chartIndex = levelIndex"
          >
            {{ $t(`models.climbs.${level.climbing_type}`) }}
          </v-chip>
        </div>
      </div>
      <p
        v-else
        class="text-center mt-16 text-disabled mb-4"
      >
        {{ $t('components.gymStatistic.noData') }}
      </p>
    </div>
  </v-sheet>
</template>

<script>
import { mdiTag } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import IndoorLevelChart from '~/components/logBooks/indoors/IndoorLevelChart.vue'

export default {
  name: 'GymStatisticLevelsChart',
  components: { IndoorLevelChart },
  props: {
    gym: {
      type: Object,
      required: true
    },
    filters: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiTag
    }
  },

  data () {
    return {
      loading: true,
      levels: {},
      chartIndex: 0
    }
  },

  watch: {
    filters: {
      handler () {
        this.getGrades()
      },
      deep: true
    }
  },

  mounted () {
    this.getGrades()
  },

  methods: {
    getGrades () {
      this.loading = true
      new OblykApi(this.$axios, this.$auth)
        .post(`/gyms/${this.gym.id}/statistics/gym_route_statistics/routes_by_levels`, { filters: this.filters })
        .then((resp) => {
          this.levels = resp.data
        })
        .finally(() => {
          this.loading = false
        })
    }
  }
}
</script>
