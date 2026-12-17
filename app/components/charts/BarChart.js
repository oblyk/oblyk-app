import { h } from 'vue'
import { Bar } from 'vue-chartjs'
import '~/components/charts/chartSetup'

export default {
  name: 'BarChart',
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
    chartOptions () {
      return this.options || {}
    }
  },

  render () {
    return this.data ? h(Bar, { data: this.data, options: this.chartOptions }) : null
  }
}
