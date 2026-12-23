// Chart.js registers nothing by default: only the elements used by BarChart, LineChart and DoughnutChart
// are registered (the rest stays out of the bundle).
// The Colors plugin is deliberately not registered: without a given color, charts keep the default grey.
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
