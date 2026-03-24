import { AlertTriangle, Clock } from 'lucide-react'
import { useAlerts } from '../hooks'

const fmtMoney = (n) => '$' + n?.toLocaleString('en-US', { maximumFractionDigits: 0 })

function SeverityBadge({ days }) {
  const color = days > 60 ? '#ff1744' : days > 45 ? '#ff5252' : '#ffab00'
  return (
    <span style={{
      fontFamily: 'JetBrains Mono',
      fontSize: 12,
      fontWeight: 600,
      color,
      background: `${color}18`,
      border: `1px solid ${color}40`,
      borderRadius: 20,
      padding: '3px 10px',
    }}>
      {days}d
    </span>
  )
}

export default function AlertPanel() {
  const { data: alerts = [], isLoading } = useAlerts()

  return (
    <div className="card" style={{ padding: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <div className="section-label" style={{ marginBottom: 4 }}>Workflow</div>
          <div className="chart-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertTriangle size={16} color="#ffab00" />
            Overdue Claims
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Pending claims 30+ days past submission</div>
        </div>
        {!isLoading && (
          <div style={{
            fontFamily: 'Syne',
            fontSize: 28,
            fontWeight: 800,
            color: alerts.length > 0 ? '#ffab00' : 'var(--accent-emerald)',
          }}>
            {alerts.length}
          </div>
        )}
      </div>

      {isLoading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 44 }} />)}
        </div>
      ) : alerts.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '32px 0',
          color: 'var(--accent-emerald)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
        }}>
          <div style={{ fontSize: 32 }}>✓</div>
          <div style={{ fontFamily: 'Syne', fontSize: 14, fontWeight: 600 }}>No overdue claims</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>All pending claims are within 30 days</div>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr>
                {['Claim ID', 'Provider', 'Payer', 'Billed', 'Submitted', 'Overdue'].map((h) => (
                  <th key={h} style={{
                    padding: '10px 14px',
                    textAlign: 'left',
                    color: 'var(--text-muted)',
                    fontFamily: 'Syne',
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    borderBottom: '1px solid var(--border)',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {alerts.map((a, i) => (
                <tr
                  key={a.claim_id}
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.15s' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,171,0,0.04)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '11px 14px', fontFamily: 'JetBrains Mono', fontSize: 12, color: 'var(--accent-cyan)' }}>{a.claim_id}</td>
                  <td style={{ padding: '11px 14px', color: 'var(--text-primary)', fontSize: 13 }}>{a.provider_name}</td>
                  <td style={{ padding: '11px 14px', color: 'var(--text-secondary)', fontSize: 13 }}>{a.payer_name}</td>
                  <td style={{ padding: '11px 14px', fontFamily: 'JetBrains Mono', fontSize: 12, color: 'var(--accent-emerald)' }}>{fmtMoney(a.billed_amount)}</td>
                  <td style={{ padding: '11px 14px', color: 'var(--text-muted)', fontFamily: 'JetBrains Mono', fontSize: 12 }}>{a.submission_date}</td>
                  <td style={{ padding: '11px 14px' }}><SeverityBadge days={a.days_overdue} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
