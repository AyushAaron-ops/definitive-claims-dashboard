import { useState } from 'react'
import { TrendingUp, TrendingDown, X, FileText, CheckCircle, XCircle, Clock, DollarSign, Banknote, AlertCircle } from 'lucide-react'
import { useKPIs } from '../hooks'
import { fetchClaimsByStatus } from '../api/apiClient'
import { useQuery } from '@tanstack/react-query'

const fmt = (n) => n?.toLocaleString('en-US', { maximumFractionDigits: 0 }) ?? '—'
const fmtMoney = (n) => n != null ? '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 }) : '—'
const fmtPct = (n) => n != null ? n.toFixed(1) + '%' : '—'

function StatusBadge({ status }) {
  const cls = {
    Approved: 'badge-approved',
    Denied: 'badge-denied',
    Pending: 'badge-pending',
    Partial: 'badge-partial',
  }[status] || 'badge-pending'
  return (
    <span className={cls} style={{ padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, fontFamily: 'Syne' }}>
      {status}
    </span>
  )
}

function DrillModal({ card, providers, onClose }) {
  const statusMap = {
    'Approval Rate': 'Approved',
    'Denial Rate': 'Denied',
    'Pending Count': 'Pending',
  }
  const status = statusMap[card.label]

  const { data: claims = [], isLoading } = useQuery({
    queryKey: ['drilldown', card.label, providers],
    queryFn: () => fetchClaimsByStatus(providers, status),
    enabled: !!card,
  })

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--ink-900)',
          border: '1px solid var(--border)',
          borderRadius: 20,
          width: '90%',
          maxWidth: 900,
          maxHeight: '80vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 28px', borderBottom: '1px solid var(--border)' }}>
          <div>
            <div className="section-label" style={{ marginBottom: 4 }}>Drill-Down</div>
            <h3 style={{ fontFamily: 'Syne', fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{card.label}</h3>
          </div>
          <button onClick={onClose} style={{ background: 'var(--ink-700)', border: 'none', borderRadius: 8, padding: 8, cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex' }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ overflowY: 'auto', flex: 1 }}>
          {isLoading ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>Loading claims…</div>
          ) : claims.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>No claims to display.</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'var(--ink-800)', position: 'sticky', top: 0 }}>
                  {['Claim ID', 'Patient', 'Provider', 'Payer', 'Type', 'Billed', 'Status', 'Submitted'].map((h) => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--text-secondary)', fontFamily: 'Syne', fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', borderBottom: '1px solid var(--border)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {claims.map((c, i) => (
                  <tr key={c.claim_id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)' }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0,229,255,0.04)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)'}
                  >
                    <td style={{ padding: '11px 16px', fontFamily: 'JetBrains Mono', fontSize: 12, color: 'var(--accent-cyan)' }}>{c.claim_id}</td>
                    <td style={{ padding: '11px 16px', color: 'var(--text-primary)' }}>{c.patient_name}</td>
                    <td style={{ padding: '11px 16px', color: 'var(--text-secondary)' }}>{c.provider_name}</td>
                    <td style={{ padding: '11px 16px', color: 'var(--text-secondary)' }}>{c.payer_name}</td>
                    <td style={{ padding: '11px 16px', color: 'var(--text-secondary)' }}>{c.claim_type}</td>
                    <td style={{ padding: '11px 16px', fontFamily: 'JetBrains Mono', fontSize: 12, color: 'var(--accent-emerald)' }}>{fmtMoney(c.billed_amount)}</td>
                    <td style={{ padding: '11px 16px' }}><StatusBadge status={c.status} /></td>
                    <td style={{ padding: '11px 16px', color: 'var(--text-muted)', fontFamily: 'JetBrains Mono', fontSize: 12 }}>{c.submission_date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

const CARDS_CONFIG = (kpis) => [
  { label: 'Total Claims', value: fmt(kpis?.total_claims), icon: FileText, color: 'var(--accent-cyan)', change: null, sub: 'all time', drillable: true },
  { label: 'Approval Rate', value: fmtPct(kpis?.approval_rate), icon: CheckCircle, color: 'var(--accent-emerald)', change: kpis?.approval_rate_change, sub: 'vs last month', drillable: true },
  { label: 'Denial Rate', value: fmtPct(kpis?.denial_rate), icon: XCircle, color: '#ff5252', change: kpis?.denial_rate_change, sub: 'vs last month', drillable: true },
  { label: 'Pending Count', value: fmt(kpis?.pending_count), icon: Clock, color: 'var(--accent-amber)', change: null, sub: 'awaiting response', drillable: true },
  { label: 'Total Billed', value: fmtMoney(kpis?.total_billed), icon: DollarSign, color: '#7c4dff', change: kpis?.total_billed_change, sub: 'vs last month', drillable: false },
  { label: 'Total Reimbursed', value: fmtMoney(kpis?.total_reimbursed), icon: Banknote, color: 'var(--accent-emerald)', change: kpis?.total_reimbursed_change, sub: 'vs last month', drillable: false },
  { label: 'Net Pending', value: fmtMoney(kpis?.net_pending_amount), icon: AlertCircle, color: 'var(--accent-amber)', change: null, sub: 'pending claims value', drillable: false },
]

export default function KPICards({ providers }) {
  const { data: kpis, isLoading } = useKPIs(providers)
  const [modal, setModal] = useState(null)

  const cards = CARDS_CONFIG(kpis)

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
        {cards.map((card, i) => {
          const Icon = card.icon
          const isUp = card.change > 0
          const isNeg = card.label === 'Denial Rate'
          const changeGood = isNeg ? !isUp : isUp

          return (
            <div
              key={card.label}
              className="card"
              onClick={() => card.drillable && setModal(card)}
              style={{
                padding: '22px 24px',
                cursor: card.drillable ? 'pointer' : 'default',
                position: 'relative',
                overflow: 'hidden',
                animation: `fadeInUp 0.4s ease ${i * 0.06}s both`,
              }}
            >
              {/* Background glow orb */}
              <div style={{
                position: 'absolute',
                top: -20,
                right: -20,
                width: 80,
                height: 80,
                borderRadius: '50%',
                background: card.color,
                opacity: 0.06,
                filter: 'blur(20px)',
              }} />

              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ background: `${card.color}18`, borderRadius: 10, padding: 10, display: 'flex' }}>
                  <Icon size={18} color={card.color} />
                </div>
                {card.change != null && !isLoading && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: changeGood ? 'var(--accent-emerald)' : '#ff5252', fontFamily: 'DM Sans', fontWeight: 500 }}>
                    {isUp ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                    {Math.abs(card.change).toFixed(1)}%
                  </div>
                )}
              </div>

              {isLoading ? (
                <>
                  <div className="skeleton" style={{ height: 32, width: '70%', marginBottom: 8 }} />
                  <div className="skeleton" style={{ height: 14, width: '50%' }} />
                </>
              ) : (
                <>
                  <div style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.1, marginBottom: 6 }}>
                    {card.value}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>{card.label}</span>
                    {card.drillable && (
                      <span style={{ fontSize: 10, color: 'var(--accent-cyan)', fontFamily: 'Syne', letterSpacing: '0.06em' }}>VIEW →</span>
                    )}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{card.sub}</div>
                </>
              )}
            </div>
          )
        })}
      </div>

      {modal && (
        <DrillModal card={modal} providers={providers} onClose={() => setModal(null)} />
      )}
    </>
  )
}
