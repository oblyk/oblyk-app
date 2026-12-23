<template>
  <v-sheet class="rounded pa-4 full-height">
    <h4 class="mb-4">
      <v-icon start>
        {{ mdiChartBar }}
      </v-icon>
      {{ $t('components.gymStatistic.gradeChartTitle') }}
    </h4>
    <p
      v-if="loading"
      class="text-center mb-4"
    >
      {{ $t('common.loading') }}
    </p>
    <div v-else>
      <indoor-grade-chart
        :data="grades"
        height-class="height-250"
      />
    </div>
  </v-sheet>
</template>

<script>
import { mdiChartBar } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import IndoorGradeChart from '~/components/logBooks/indoors/IndoorGradeChart.vue'

export default {
  name: 'GymStatisticGradesChart',
  components: { IndoorGradeChart },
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
      mdiChartBar
    }
  },

  data () {
    return {
      loading: true,
      grades: {}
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
        .post(`/gyms/${this.gym.id}/statistics/gym_route_statistics/routes_by_grades`, { filters: this.filters })
        .then((resp) => {
          this.grades = resp.data
        })
        .finally(() => {
          this.loading = false
        })
    }
  }
}
</script>
