import { useState } from 'react'
import { Activity, RefreshCw } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import KPICards from '../components/KPICards'
import MilestoneChart from '../components/MilestoneChart'
import MonthlyCashFlowChart from '../components/MonthlyCashFlowChart'
import DenialReasonChart from '../components/DenialReasonChart'
import PayerReimbursementChart from '../components/PayerReimbursementChart'
import AlertPanel from '../components/AlertPanel'
import ProviderSelector from '../components/ProviderSelector'
import UploadButton from '../components/UploadButton'
import PDFExport from '../components/PDFExport'

export default function Dashboard() {
  const [selectedProviders, setSelectedProviders] = useState([])
  const qc = useQueryClient()

  return (
    <div style={{ minHeight: '100vh', background: 'var(--ink-950)' }}>
      {/* Subtle background grid */}
      <div style={{
        position: 'fixed',
        inset: 0,
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
        pointerEvents: 'none',
        zIndex: 0,
      }} />
      {/* Top glow */}
      <div style={{
        position: 'fixed',
        top: -200,
        left: '30%',
        width: 600,
        height: 400,
        borderRadius: '50%',
        background: 'radial-gradient(ellipse, rgba(0,229,255,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
        zIndex: 0,
      }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <header style={{
          borderBottom: '1px solid var(--border)',
          background: 'rgba(10,12,16,0.9)',
          backdropFilter: 'blur(20px)',
          position: 'sticky',
          top: 0,
          zIndex: 30,
        }}>
          <div style={{ maxWidth: 1440, margin: '0 auto', padding: '0 32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 68 }}>
              {/* Logo */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: 'linear-gradient(135deg, var(--accent-cyan), #0080ff)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <Activity size={20} color="#000" strokeWidth={2.5} />
                </div>
                <div>
                  <div style={{ fontFamily: 'Syne', fontSize: 17, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.01em', lineHeight: 1.1 }}>
                    Definitive Claims
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: 'DM Sans' }}>
                    Revenue Cycle Intelligence
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <ProviderSelector selected={selectedProviders} onChange={setSelectedProviders} />
                <button
                  onClick={() => qc.invalidateQueries()}
                  title="Refresh"
                  style={{
                    background: 'var(--ink-700)',
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    padding: 10,
                    cursor: 'pointer',
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--accent-cyan)'; e.currentTarget.style.color = 'var(--accent-cyan)' }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-secondary)' }}
                >
                  <RefreshCw size={16} />
                </button>
                <PDFExport />
              </div>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main id="dashboard" style={{ maxWidth: 1440, margin: '0 auto', padding: '32px 32px 64px' }}>
          {/* Upload section — hidden during PDF export */}
          <div
            data-pdf-hide="true"
            style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 32,
            flexWrap: 'wrap',
            gap: 16,
          }}>
            <div>
              <div className="section-label" style={{ marginBottom: 6 }}>Data Ingestion</div>
              <div style={{ fontFamily: 'Syne', fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>
                Claims Analytics Dashboard
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                Upload both Excel files to populate the dashboard
              </div>
            </div>
            <UploadButton />
          </div>

          {/* KPI Cards */}
          <section style={{ marginBottom: 28 }}>
            <KPICards providers={selectedProviders} />
          </section>

          {/* Charts row 1 */}
          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
            <MilestoneChart providers={selectedProviders} />
            <MonthlyCashFlowChart providers={selectedProviders} />
          </section>

          {/* Charts row 2 */}
          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
            <DenialReasonChart providers={selectedProviders} />
            <PayerReimbursementChart providers={selectedProviders} />
          </section>

          {/* Alert panel */}
          <section>
            <AlertPanel />
          </section>
        </main>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
