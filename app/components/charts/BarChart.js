// Graphique Chart.js 4 via vue-chartjs 5 (vue-chartjs 3 étendait un composant et appelait renderChart).
// Mêmes props qu'avant : `data` et `options` au format Chart.js 4 ; le graphique se met à jour quand
// `data` ou `options` changent (géré par vue-chartjs).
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
