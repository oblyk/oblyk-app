// Chart.js 4 n'enregistre rien par défaut : seuls les éléments utilisés par BarChart, LineChart et
// DoughnutChart sont déclarés (le reste n'entre pas dans le bundle).
// Le plugin Colors n'est volontairement pas enregistré : sans couleur fournie, les graphiques gardent le gris
// par défaut, comme avec Chart.js 2.
import {
  Chart,
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  DoughnutController,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip
} from 'chart.js'

Chart.register(
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  DoughnutController,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip
)
