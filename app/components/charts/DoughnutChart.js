import { h } from 'vue'
import { Doughnut } from 'vue-chartjs'
import '~/components/charts/chartSetup'

export default {
  name: 'DoughnutChart',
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
    return this.data ? h(Doughnut, { data: this.data, options: this.chartOptions }) : null
  }
}
