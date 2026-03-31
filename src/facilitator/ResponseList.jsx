import React, { useState } from 'react'
import ResponseDetail from './ResponseDetail.jsx'

export default function ResponseList({ pulseId, responses }) {
  const [detail, setDetail] = useState(null)

  async function loadDetail(r) {
    const res = await fetch(`/api/pulses/${pulseId}/responses/${r.id}`)
    if (res.ok) setDetail(await res.json())
  }

  if (detail) return <ResponseDetail response={detail} onBack={() => setDetail(null)} />

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {responses.map(r => (
        <div key={r.id} onClick={() => loadDetail(r)} style={{
          background: 'var(--hadal)', border: '1px solid var(--current)',
          borderRadius: 10, padding: '16px 20px', cursor: 'pointer',
          transition: 'all 0.18s var(--ease-depth)',
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(61,214,163,0.25)' }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--current)' }}
        >
          <div style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontWeight: 300, fontSize: 19, color: 'var(--foam)', marginBottom: 8 }}>
            "{r.title}"
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--thermocline)' }}>
              {new Date(r.submittedAt).toLocaleString()}
            </span>
            <span style={{
              fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.08em',
              padding: '1px 7px', borderRadius: 20, textTransform: 'uppercase',
              background: 'var(--current)', color: 'var(--thermocline)',
            }}>
              {r.mode}
            </span>
          </div>
        </div>
      ))}

      {responses.length === 0 && (
        <div style={{ textAlign: 'center', padding: '64px 0' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 20, color: 'var(--thermocline)' }}>
            No narratives yet.
          </div>
          <p style={{ fontFamily: 'var(--font-ui)', fontSize: 12, color: 'var(--thermocline)', marginTop: 8 }}>
            Share the pulse link to begin collection.
          </p>
        </div>
      )}
    </div>
  )
}
