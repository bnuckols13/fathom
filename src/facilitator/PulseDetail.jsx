import React, { useState, useEffect } from 'react'
import ResponseList from './ResponseList.jsx'
import AttractorMap from './AttractorMap.jsx'
import ShadowDensityMap from './ShadowDensityMap.jsx'

const TABS = [
  { id: 'responses', label: 'Narratives' },
  { id: 'attractor', label: 'Attractor Map' },
  { id: 'shadow',    label: 'Shadow Density' },
]

export default function PulseDetail({ pulse, onBack, onInterpret }) {
  const [tab, setTab] = useState('responses')
  const [responses, setResponses] = useState([])
  const [aggregate, setAggregate] = useState(null)

  useEffect(() => {
    fetch(`/api/pulses/${pulse.id}/responses`).then(r => r.json()).then(setResponses).catch(() => {})
    fetch(`/api/pulses/${pulse.id}/aggregate`).then(r => r.json()).then(setAggregate).catch(() => {})
  }, [pulse.id])

  return (
    <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ flexShrink: 0, borderBottom: '1px solid var(--current)', padding: '20px 40px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-ui)', fontSize: 12, color: 'var(--thermocline)', letterSpacing: '0.06em' }}>
              ← Back
            </button>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 300, fontSize: 26, color: 'var(--foam)' }}>
                  {pulse.name}
                </h1>
                <span style={{
                  fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase',
                  padding: '2px 8px', borderRadius: 20,
                  background: pulse.status === 'open' ? 'rgba(61,214,163,0.12)' : 'rgba(74,107,138,0.15)',
                  color: pulse.status === 'open' ? 'var(--bioluminescent)' : 'var(--thermocline)',
                }}>
                  {pulse.status}
                </span>
              </div>
              {pulse.organization && (
                <div style={{ fontFamily: 'var(--font-ui)', fontSize: 12, color: 'var(--shore)', marginTop: 2 }}>{pulse.organization}</div>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--bioluminescent)' }}>
              {aggregate?.totalResponses || 0} narratives
            </span>
            <button onClick={onInterpret} style={interpretBtn}>
              Interpret →
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 2 }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              background: 'none', border: 'none', cursor: 'pointer',
              padding: '8px 16px', borderRadius: 6,
              fontFamily: 'var(--font-ui)', fontSize: 12, letterSpacing: '0.04em',
              color: tab === t.id ? 'var(--bioluminescent)' : 'var(--thermocline)',
              background: tab === t.id ? 'rgba(61,214,163,0.08)' : 'transparent',
              borderBottom: tab === t.id ? '1px solid var(--bioluminescent)' : '1px solid transparent',
              transition: 'all 0.18s',
            }}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '32px 40px' }}>
        {tab === 'responses' && <ResponseList pulseId={pulse.id} responses={responses} />}
        {tab === 'attractor' && aggregate && <AttractorMap aggregate={aggregate} />}
        {tab === 'shadow'    && aggregate && <ShadowDensityMap aggregate={aggregate} />}
        {(tab === 'attractor' || tab === 'shadow') && !aggregate && (
          <div style={{ textAlign: 'center', paddingTop: 60, fontFamily: 'var(--font-body)', fontStyle: 'italic', fontSize: 18, color: 'var(--thermocline)' }}>
            Loading depth data…
          </div>
        )}
      </div>
    </div>
  )
}

const interpretBtn = {
  background: 'var(--bioluminescent)', color: 'var(--abyssal)',
  border: 'none', borderRadius: 8, padding: '10px 20px',
  fontFamily: 'var(--font-ui)', fontWeight: 600, fontSize: 12,
  letterSpacing: '0.04em', cursor: 'pointer',
  boxShadow: '0 0 16px rgba(61,214,163,0.2)',
}
