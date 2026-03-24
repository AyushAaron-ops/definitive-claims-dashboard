import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js'
import { Bar } from 'react-chartjs-2'
import { usePayerRates } from '../hooks'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

export default function PayerReimbursementChart({ providers }) {
  const { data = [], isLoading } = usePayerRates(providers)

  const sorted = [...data].sort((a, b) => b.rate - a.rate)

  const chartData = {
    labels: sorted.map((d) => d.payer),
    datasets: [
      {
        label: 'Reimbursement Rate (%)',
        data: sorted.map((d) => d.rate),
        backgroundColor: sorted.map((d) => {
          if (d.rate >= 55) return 'rgba(0, 230, 118, 0.7)'
          if (d.rate >= 45) return 'rgba(0, 229, 255, 0.7)'
          if (d.rate >= 35) return 'rgba(255, 171, 0, 0.7)'
          return 'rgba(255, 82, 82, 0.7)'
        }),
        borderColor: sorted.map((d) => {
          if (d.rate >= 55) return 'rgba(0, 230, 118, 1)'
          if (d.rate >= 45) return 'rgba(0, 229, 255, 1)'
          if (d.rate >= 35) return 'rgba(255, 171, 0, 1)'
          return 'rgba(255, 82, 82, 1)'
        }),
        borderWidth: 2,
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  }

  const options = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(22,27,36,0.95)',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        titleColor: '#f0f4ff',
        bodyColor: '#8899bb',
        padding: 12,
        callbacks: {
          label: (ctx) => {
            const d = sorted[ctx.dataIndex]
            return [
              ` Rate: ${ctx.raw}%`,
              ` Billed: $${d.billed.toLocaleString()}`,
              ` Reimbursed: $${d.reimbursed.toLocaleString()}`,
            ]
          },
        },
      },
    },
    scales: {
      x: {
        max: 100,
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: { color: '#8899bb', font: { family: 'JetBrains Mono', size: 11 }, callback: (v) => v + '%' },
      },
      y: {
        grid: { display: false },
        ticks: { color: '#8899bb', font: { family: 'DM Sans', size: 12 } },
      },
    },
  }

  return (
    <div className="card" style={{ padding: 24 }}>
      <div style={{ marginBottom: 20 }}>
        <div className="section-label" style={{ marginBottom: 4 }}>Payers</div>
        <div className="chart-title">Reimbursement Rate by Payer</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Actual paid vs billed amount</div>
      </div>
      <div style={{ height: 260, position: 'relative' }}>
        {isLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 36 }} />)}
          </div>
        ) : data.length === 0 ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
            Upload data to see payer rates
          </div>
        ) : (
          <Bar data={chartData} options={options} />
        )}
      </div>
    </div>
  )
}
