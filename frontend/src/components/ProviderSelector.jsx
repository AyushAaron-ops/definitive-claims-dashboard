import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Check, X } from 'lucide-react'
import { useProviders } from '../hooks'

export default function ProviderSelector({ selected, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const { data: providers = [], isLoading } = useProviders()

  useEffect(() => {
    const handler = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const toggleProvider = (p) => {
    if (selected.includes(p)) onChange(selected.filter((x) => x !== p))
    else onChange([...selected, p])
  }

  const isAll = selected.length === 0
  const label = isAll
    ? 'All Providers'
    : selected.length === 1
    ? selected[0]
    : `${selected.length} providers`

  return (
    <div ref={ref} style={{ position: 'relative', minWidth: 240, zIndex: 40 }}>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          padding: '10px 16px',
          background: 'var(--ink-800)',
          border: open ? '1px solid var(--accent-cyan)' : '1px solid var(--border)',
          borderRadius: 10,
          color: 'var(--text-primary)',
          fontFamily: 'DM Sans',
          fontSize: 14,
          cursor: 'pointer',
          transition: 'all 0.2s',
          boxShadow: open ? 'var(--glow-cyan)' : 'none',
        }}
      >
        <span style={{ color: isAll ? 'var(--text-secondary)' : 'var(--text-primary)' }}>
          {isLoading ? 'Loading…' : label}
        </span>
        <ChevronDown size={16} color="var(--text-secondary)" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
      </button>

      {!isAll && (
        <button
          onClick={() => onChange([])}
          style={{
            position: 'absolute',
            right: 40,
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--text-secondary)',
            display: 'flex',
            padding: 4,
          }}
        >
          <X size={13} />
        </button>
      )}

      {open && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 8px)',
          left: 0,
          right: 0,
          background: 'var(--ink-800)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          overflow: 'hidden',
          boxShadow: '0 20px 48px rgba(0,0,0,0.5)',
        }}>
          <button
            onClick={() => onChange([])}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 16px',
              background: isAll ? 'rgba(0,229,255,0.08)' : 'none',
              border: 'none',
              borderBottom: '1px solid var(--border)',
              cursor: 'pointer',
              color: isAll ? 'var(--accent-cyan)' : 'var(--text-secondary)',
              fontFamily: 'DM Sans',
              fontSize: 14,
              textAlign: 'left',
            }}
          >
            All Providers
            {isAll && <Check size={14} />}
          </button>
          {providers.map((p) => {
            const active = selected.includes(p)
            return (
              <button
                key={p}
                onClick={() => toggleProvider(p)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 16px',
                  background: active ? 'rgba(0,229,255,0.06)' : 'none',
                  border: 'none',
                  borderBottom: '1px solid rgba(255,255,255,0.04)',
                  cursor: 'pointer',
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                  fontFamily: 'DM Sans',
                  fontSize: 14,
                  textAlign: 'left',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = 'rgba(255,255,255,0.04)' }}
                onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = 'none' }}
              >
                {p}
                {active && <Check size={14} color="var(--accent-cyan)" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
