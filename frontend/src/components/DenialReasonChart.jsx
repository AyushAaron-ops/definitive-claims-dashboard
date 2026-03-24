import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { Doughnut } from 'react-chartjs-2'
import { useDenialReasons } from '../hooks'

ChartJS.register(ArcElement, Tooltip, Legend)

const COLORS = [
  'rgba(255, 82, 82, 0.85)',
  'rgba(255, 171, 0, 0.85)',
  'rgba(124, 77, 255, 0.85)',
  'rgba(0, 229, 255, 0.85)',
  'rgba(0, 230, 118, 0.85)',
]

const BORDER_COLORS = [
  'rgba(255, 82, 82, 1)',
  'rgba(255, 171, 0, 1)',
  'rgba(124, 77, 255, 1)',
  'rgba(0, 229, 255, 1)',
  'rgba(0, 230, 118, 1)',
]

export default function DenialReasonChart({ providers }) {
  const { data = [], isLoading } = useDenialReasons(providers)

  const chartData = {
    labels: data.map((d) => d.reason),
    datasets: [
      {
        data: data.map((d) => d.count),
        backgroundColor: COLORS.slice(0, data.length),
        borderColor: BORDER_COLORS.slice(0, data.length),
        borderWidth: 2,
        hoverBorderWidth: 3,
        hoverOffset: 8,
      },
    ],
  }

  const total = data.reduce((s, d) => s + d.count, 0)

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: '#8899bb', font: { family: 'DM Sans', size: 11 }, padding: 14, boxWidth: 12 },
      },
      tooltip: {
        backgroundColor: 'rgba(22,27,36,0.95)',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        titleColor: '#f0f4ff',
        bodyColor: '#8899bb',
        padding: 12,
        callbacks: {
          label: (ctx) => ` ${ctx.label}: ${ctx.raw} (${total ? ((ctx.raw / total) * 100).toFixed(1) : 0}%)`,
        },
      },
    },
  }

  return (
    <div className="card" style={{ padding: 24 }}>
      <div style={{ marginBottom: 20 }}>
        <div className="section-label" style={{ marginBottom: 4 }}>Denials</div>
        <div className="chart-title">Denial Reason Breakdown</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{total} total denied claims</div>
      </div>
      <div style={{ height: 280, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {isLoading ? (
          <div className="skeleton" style={{ width: 200, height: 200, borderRadius: '50%' }} />
        ) : data.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>No denial data available</div>
        ) : (
          <>
            <Doughnut data={chartData} options={options} />
            {/* Center label */}
            <div style={{
              position: 'absolute',
              top: '42%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center',
              pointerEvents: 'none',
            }}>
              <div style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800, color: 'var(--text-primary)' }}>{total}</div>
              <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)' }}>denied</div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
