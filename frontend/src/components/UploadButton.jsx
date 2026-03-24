import { useRef, useState } from 'react'
import { Upload, CheckCircle, XCircle, Loader2 } from 'lucide-react'
import { uploadClaims, uploadMilestones } from '../api/apiClient'
import { useQueryClient } from '@tanstack/react-query'

function FileUploadButton({ label, onUpload, accept }) {
  const ref = useRef(null)
  const [state, setState] = useState('idle') // idle | loading | success | error
  const [msg, setMsg] = useState('')

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setState('loading')
    setMsg('')
    try {
      const res = await onUpload(file)
      setMsg(res.message || 'Uploaded')
      setState('success')
      setTimeout(() => setState('idle'), 4000)
    } catch (err) {
      setMsg(err.message)
      setState('error')
      setTimeout(() => setState('idle'), 5000)
    }
    e.target.value = ''
  }

  const colors = {
    idle: 'var(--accent-cyan)',
    loading: 'var(--text-secondary)',
    success: 'var(--accent-emerald)',
    error: '#ff5252',
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <button
        className="btn-primary"
        onClick={() => ref.current?.click()}
        disabled={state === 'loading'}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: state === 'success'
            ? 'linear-gradient(135deg, #00e676, #00c853)'
            : state === 'error'
            ? 'linear-gradient(135deg, #ff5252, #d32f2f)'
            : undefined,
          color: state === 'idle' ? '#000' : '#fff',
          opacity: state === 'loading' ? 0.7 : 1,
        }}
      >
        {state === 'loading' && <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />}
        {state === 'success' && <CheckCircle size={14} />}
        {state === 'error' && <XCircle size={14} />}
        {state === 'idle' && <Upload size={14} />}
        {label}
      </button>
      {msg && (
        <div style={{
          fontSize: 11,
          color: state === 'error' ? '#ff5252' : 'var(--accent-emerald)',
          fontFamily: 'DM Sans',
          maxWidth: 200,
        }}>
          {msg}
        </div>
      )}
      <input ref={ref} type="file" accept={accept} onChange={handleFile} style={{ display: 'none' }} />
    </div>
  )
}

export default function UploadButton({ onUploaded }) {
  const qc = useQueryClient()

  const afterUpload = () => {
    qc.invalidateQueries()
    onUploaded?.()
  }

  const handleClaims = async (file) => {
    const res = await uploadClaims(file)
    afterUpload()
    return res
  }

  const handleMilestones = async (file) => {
    const res = await uploadMilestones(file)
    afterUpload()
    return res
  }

  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>
      <FileUploadButton label="Upload Claims" onUpload={handleClaims} accept=".xlsx,.xls" />
      <FileUploadButton label="Upload Milestones" onUpload={handleMilestones} accept=".xlsx,.xls" />
    </div>
  )
}
