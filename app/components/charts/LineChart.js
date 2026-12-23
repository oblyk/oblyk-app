import { h } from 'vue'
import { Line } from 'vue-chartjs'
import '~/components/charts/chartSetup'

export default {
  name: 'LineChart',
  props: {
    data: {
      type: Object,
      default: null
    },
    options: {
      type: Object,
      default: null
    }
  },

  computed: {
    // Lines are filled below and smoothed by default; a dataset that sets fill or tension keeps its own value
    chartOptions () {
      return {
        ...this.options,
        datasets: {
          line: { fill: true, tension: 0.4 }
        }
      }
    }
  },

  render () {
    return this.data ? h(Line, { data: this.data, options: this.chartOptions }) : null
  }
}
