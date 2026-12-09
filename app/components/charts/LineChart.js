// Graphique Chart.js 4 via vue-chartjs 5 (vue-chartjs 3 étendait un composant et appelait renderChart).
// Mêmes props qu'avant : `data` et `options` au format Chart.js 4 ; le graphique se met à jour quand
// `data` ou `options` changent (géré par vue-chartjs).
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
    // Valeurs par défaut de Chart.js 2 pour les courbes : remplies sous la ligne et arrondies.
    // Chart.js 4 ne remplit plus et trace des segments droits ; un jeu de données qui précise fill ou
    // tension garde sa valeur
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
