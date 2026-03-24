import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Chart } from 'react-chartjs-2'
import { useCashFlow } from '../hooks'

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, Filler)

const fmtMonth = (ym) => {
  const [y, m] = ym.split('-')
  return new Date(+y, +m - 1).toLocaleString('default', { month: 'short', year: '2-digit' })
}

export default function MonthlyCashFlowChart({ providers }) {
  const { data = [], isLoading } = useCashFlow(providers)

  const labels = data.map((d) => fmtMonth(d.month))
  const amounts = data.map((d) => d.reimbursed)

  // Running cumulative
  const cumulative = amounts.reduce((acc, v) => {
    acc.push((acc[acc.length - 1] || 0) + v)
    return acc
  }, [])

  const chartData = {
    labels,
    datasets: [
      {
        type: 'bar',
        label: 'Monthly Reimbursed',
        data: amounts,
        backgroundColor: 'rgba(0, 229, 255, 0.2)',
        borderColor: 'rgba(0, 229, 255, 0.7)',
        borderWidth: 2,
        borderRadius: 6,
        yAxisID: 'y',
      },
      {
        type: 'line',
        label: 'Cumulative',
        data: cumulative,
        borderColor: 'rgba(0, 230, 118, 0.85)',
        backgroundColor: 'rgba(0, 230, 118, 0.06)',
        borderWidth: 2.5,
        pointBackgroundColor: 'rgba(0, 230, 118, 0.9)',
        pointRadius: 4,
        pointHoverRadius: 6,
        fill: true,
        tension: 0.4,
        yAxisID: 'y2',
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        labels: { color: '#8899bb', font: { family: 'DM Sans', size: 12 }, boxWidth: 14 },
      },
      tooltip: {
        backgroundColor: 'rgba(22,27,36,0.95)',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        titleColor: '#f0f4ff',
        bodyColor: '#8899bb',
        padding: 12,
        callbacks: {
          label: (ctx) => ` ${ctx.dataset.label}: $${ctx.raw?.toLocaleString()}`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: { color: '#8899bb', font: { family: 'DM Sans', size: 11 } },
      },
      y: {
        position: 'left',
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: { color: '#8899bb', font: { family: 'JetBrains Mono', size: 11 }, callback: (v) => '$' + (v / 1000).toFixed(0) + 'k' },
      },
      y2: {
        position: 'right',
        grid: { drawOnChartArea: false },
        ticks: { color: 'rgba(0, 230, 118, 0.8)', font: { family: 'JetBrains Mono', size: 11 }, callback: (v) => '$' + (v / 1000).toFixed(0) + 'k' },
      },
    },
  }

  return (
    <div className="card" style={{ padding: 24 }}>
      <div style={{ marginBottom: 20 }}>
        <div className="section-label" style={{ marginBottom: 4 }}>Cash Flow</div>
        <div className="chart-title">Monthly Reimbursement</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Last 12 months — bar + cumulative line</div>
      </div>
      <div style={{ height: 280, position: 'relative' }}>
        {isLoading ? (
          <div className="skeleton" style={{ height: '100%', borderRadius: 12 }} />
        ) : data.length === 0 ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
            Upload data to see cash flow
          </div>
        ) : (
          <Chart type="bar" data={chartData} options={options} />
        )}
      </div>
    </div>
  )
}
