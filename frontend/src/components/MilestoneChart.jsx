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
} from 'chart.js'
import { Chart } from 'react-chartjs-2'
import { useProgression } from '../hooks'

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend)

const fmtMoney = (n) => '$' + (n / 1000).toFixed(0) + 'k'

export default function MilestoneChart({ providers }) {
  const { data = [], isLoading } = useProgression(providers)

  const labels = data.map((d) => d.milestone)
  const amounts = data.map((d) => d.total_amount)
  const counts = data.map((d) => d.claim_count)

  const chartData = {
    labels,
    datasets: [
      {
        type: 'bar',
        label: 'Total Amount ($)',
        data: amounts,
        backgroundColor: [
          'rgba(0, 229, 255, 0.25)',
          'rgba(124, 77, 255, 0.25)',
          'rgba(0, 230, 118, 0.25)',
        ],
        borderColor: ['rgba(0, 229, 255, 0.8)', 'rgba(124, 77, 255, 0.8)', 'rgba(0, 230, 118, 0.8)'],
        borderWidth: 2,
        borderRadius: 8,
        yAxisID: 'yAmount',
      },
      {
        type: 'line',
        label: 'Claim Count',
        data: counts,
        borderColor: 'var(--accent-amber)',
        backgroundColor: 'rgba(255, 171, 0, 0.15)',
        borderWidth: 2.5,
        pointBackgroundColor: 'var(--accent-amber)',
        pointRadius: 5,
        pointHoverRadius: 7,
        tension: 0.3,
        fill: false,
        yAxisID: 'yCount',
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
          label: (ctx) => {
            if (ctx.dataset.label.includes('Amount')) return ` Amount: $${ctx.raw?.toLocaleString()}`
            return ` Count: ${ctx.raw}`
          },
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: { color: '#8899bb', font: { family: 'DM Sans', size: 12 } },
      },
      yAmount: {
        position: 'left',
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: { color: '#8899bb', font: { family: 'JetBrains Mono', size: 11 }, callback: fmtMoney },
        title: { display: true, text: 'Amount ($)', color: '#4a5a7a', font: { family: 'DM Sans', size: 11 } },
      },
      yCount: {
        position: 'right',
        grid: { drawOnChartArea: false },
        ticks: { color: '#ffab00', font: { family: 'JetBrains Mono', size: 11 } },
        title: { display: true, text: 'Claims', color: '#ffab00', font: { family: 'DM Sans', size: 11 } },
      },
    },
  }

  return (
    <div className="card" style={{ padding: 24 }}>
      <div style={{ marginBottom: 20 }}>
        <div className="section-label" style={{ marginBottom: 4 }}>Pipeline</div>
        <div className="chart-title">Milestone Progression</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Submission → Adjudication → Payment</div>
      </div>
      <div style={{ height: 280, position: 'relative' }}>
        {isLoading ? (
          <div className="skeleton" style={{ height: '100%', borderRadius: 12 }} />
        ) : data.length === 0 ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
            Upload data to see milestone progression
          </div>
        ) : (
          <Chart type="bar" data={chartData} options={options} />
        )}
      </div>
    </div>
  )
}
