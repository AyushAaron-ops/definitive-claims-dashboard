import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'

export default function PDFExport() {
  const [exporting, setExporting] = useState(false)

  const handleExport = async () => {
    setExporting(true)
    try {
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ])

      const el = document.getElementById('dashboard')
      if (!el) throw new Error('Dashboard element not found')

      // ── 1. Freeze animations so all elements render fully visible ───
      const freezeStyle = document.createElement('style')
      freezeStyle.id = '__pdf-freeze'
      freezeStyle.textContent = `
        #dashboard *, #dashboard *::before, #dashboard *::after {
          animation-duration: 0s !important;
          animation-delay: 0s !important;
          animation-fill-mode: both !important;
          transition-duration: 0s !important;
          transition-delay: 0s !important;
          opacity: 1 !important;
        }
      `
      document.head.appendChild(freezeStyle)

      // ── 2. Hide upload row (controls, not report content) ───────────
      const uploadRow = el.querySelector('[data-pdf-hide]')
      if (uploadRow) uploadRow.style.display = 'none'

      // ── 3. Lock layout width so CSS grid columns don't collapse ─────
      const savedWidth = el.style.width
      const savedMaxWidth = el.style.maxWidth
      const savedBodyOverflow = document.body.style.overflow
      el.style.width = el.scrollWidth + 'px'
      el.style.maxWidth = 'none'
      document.body.style.overflow = 'hidden'

      // Single rAF — let the style flush propagate to layout engine
      await new Promise((r) => requestAnimationFrame(r))

      // ── 4. Measure atom boundaries NOW while layout is locked ───────
      // CRITICAL: this must happen BEFORE canvas capture and BEFORE any
      // DOM restore. getBoundingClientRect() is only valid in the locked
      // state. We record the bottom edge of every .card and every <tr>
      // in canvas-pixel coordinates (scale:2 → multiply by 2).
      const dashRect = el.getBoundingClientRect()
      const scrollY = window.scrollY

      const atomBottomsPx = Array.from(
        el.querySelectorAll('.card, #dashboard tbody tr')
      )
        .map((atom) => {
          const r = atom.getBoundingClientRect()
          return (r.bottom - dashRect.top + scrollY) * 2
        })
        .filter((b) => b > 10)
        .sort((a, b) => a - b)

      // ── 5. Capture ──────────────────────────────────────────────────
      const canvas = await html2canvas(el, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#0a0c10',
        logging: false,
        width: el.scrollWidth,
        height: el.scrollHeight,
        windowWidth: el.scrollWidth,
        windowHeight: el.scrollHeight,
        scrollX: 0,
        scrollY: -scrollY,
      })

      // ── 6. Restore DOM immediately after capture ────────────────────
      el.style.width = savedWidth
      el.style.maxWidth = savedMaxWidth
      document.body.style.overflow = savedBodyOverflow
      if (uploadRow) uploadRow.style.display = ''
      document.getElementById('__pdf-freeze')?.remove()

      // ── 7. Build PDF — A3 landscape, 10 mm margins ──────────────────
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a3' })
      const margin = 10
      const usableW = pdf.internal.pageSize.getWidth() - margin * 2   // 400 mm
      const usableH = pdf.internal.pageSize.getHeight() - margin * 2  // 277 mm

      const pxPerMm = canvas.width / usableW
      const slicePx = usableH * pxPerMm
      const imgTotalH = canvas.height / pxPerMm

      if (imgTotalH <= usableH) {
        // Single page — vertically centred
        pdf.addImage(
          canvas.toDataURL('image/png'),
          'PNG', margin, margin + (usableH - imgTotalH) / 2,
          usableW, imgTotalH, '', 'FAST'
        )
      } else {
        // ── Smart paginator ─────────────────────────────────────────
        // Cap boundaries to actual canvas height
        const validBottoms = atomBottomsPx.filter((b) => b < canvas.height)

        // Find the latest atom boundary at-or-before idealCutPx
        const snapCut = (idealCutPx) => {
          for (let i = validBottoms.length - 1; i >= 0; i--) {
            if (validBottoms[i] <= idealCutPx) return validBottoms[i]
          }
          return idealCutPx
        }

        let srcY = 0
        let page = 0

        while (srcY < canvas.height) {
          // Skip a near-empty trailing slice (< 3 % of page height)
          if (canvas.height - srcY < slicePx * 0.03 && page > 0) break

          if (page > 0) pdf.addPage()

          const idealEnd = srcY + slicePx
          const cutY = idealEnd >= canvas.height
            ? canvas.height
            : snapCut(idealEnd)

          // Always advance by at least 1 px to prevent an infinite loop
          const thisPx = Math.max(cutY - srcY, 1)

          const slice = document.createElement('canvas')
          slice.width = canvas.width
          slice.height = Math.ceil(thisPx)
          slice.getContext('2d').drawImage(
            canvas,
            0, srcY, canvas.width, thisPx,
            0, 0,   canvas.width, thisPx
          )

          pdf.addImage(
            slice.toDataURL('image/png'),
            'PNG', margin, margin, usableW, thisPx / pxPerMm, '', 'FAST'
          )

          srcY += thisPx
          page++
        }
      }

      const date = new Date().toISOString().split('T')[0]
      pdf.save(`claims-dashboard-${date}.pdf`)

    } catch (err) {
      console.error(err)
      document.getElementById('__pdf-freeze')?.remove()
      alert('Export failed: ' + err.message)
    } finally {
      setExporting(false)
    }
  }

  return (
    <button
      onClick={handleExport}
      disabled={exporting}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '10px 18px',
        background: 'var(--ink-700)',
        border: '1px solid var(--border)',
        borderRadius: 10,
        color: 'var(--text-secondary)',
        fontFamily: 'Syne',
        fontSize: 13,
        fontWeight: 700,
        letterSpacing: '0.03em',
        cursor: exporting ? 'default' : 'pointer',
        transition: 'all 0.2s',
        opacity: exporting ? 0.6 : 1,
      }}
      onMouseEnter={(e) => {
        if (!exporting) {
          e.currentTarget.style.borderColor = 'var(--accent-cyan)'
          e.currentTarget.style.color = 'var(--accent-cyan)'
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--border)'
        e.currentTarget.style.color = 'var(--text-secondary)'
      }}
    >
      {exporting
        ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
        : <Download size={14} />}
      {exporting ? 'Exporting…' : 'Export PDF'}
    </button>
  )
}
