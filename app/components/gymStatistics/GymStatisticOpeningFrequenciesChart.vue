<template>
  <v-sheet class="rounded pa-4 full-height">
    <h4 class="mb-4">
      <v-icon start>
        {{ mdiRecycle }}
      </v-icon>
      {{ $t('components.gymStatistic.openingFrequenciesTitle') }}
    </h4>
    <p
      v-if="loading"
      class="text-center mb-4"
    >
      {{ $t('common.loading') }}
    </p>
    <div v-else>
      <indoor-opening-frequencies-chart
        :data="routes"
      />
    </div>
  </v-sheet>
</template>

<script>
import { mdiRecycle } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import IndoorOpeningFrequenciesChart from '~/components/logBooks/indoors/IndoorOpeningFrequenciesChart.vue'

export default {
  name: 'GymStatisticOpeningFrequenciesChart',
  components: { IndoorOpeningFrequenciesChart },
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
      mdiRecycle
    }
  },

  data () {
    return {
      loading: true,
      routes: {}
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
        .post(`/gyms/${this.gym.id}/statistics/gym_route_statistics/opening_frequencies`, { filters: this.filters })
        .then((resp) => {
          this.routes = resp.data
        })
        .finally(() => {
          this.loading = false
        })
    }
  }
}
</script>
