import React, { useState, useEffect } from 'react'
import PulseManager from './PulseManager.jsx'
import PulseDetail from './PulseDetail.jsx'
import InterpretationWorkspace from './InterpretationWorkspace.jsx'
import SonarSymbol from '../shared/SonarSymbol.jsx'

const NAV = [
  { id: 'pulses',    label: 'Pulses' },
  { id: 'interpret', label: 'Interpretation' },
]

export default function FacilitatorApp() {
  const [view, setView] = useState('pulses')
  const [pulses, setPulses] = useState([])
  const [selectedPulse, setSelectedPulse] = useState(null)

  function loadPulses() {
    fetch('/api/pulses').then(r => r.json()).then(setPulses).catch(() => {})
  }

  useEffect(() => { loadPulses() }, [])

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--pelagic)' }}>

      {/* Sidebar */}
      <aside style={{
        width: 220, flexShrink: 0, display: 'flex', flexDirection: 'column',
        background: 'var(--abyssal)', borderRight: '1px solid var(--current)',
      }}>
        {/* Logo block */}
        <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid var(--current)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <SonarSymbol size={32} pulse={false} />
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 300, fontSize: 18, letterSpacing: '0.14em', color: 'var(--foam)' }}>
                FATHOM
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--thermocline)', marginTop: 2, letterSpacing: '0.08em' }}>
                Organizational Depth
              </div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {NAV.map(n => {
            const active = view === n.id || (n.id === 'pulses' && view === 'detail')
            return (
              <button key={n.id} onClick={() => {
                if (n.id === 'pulses') { setSelectedPulse(null); setView('pulses') }
                else if (n.id === 'interpret' && selectedPulse) setView('interpret')
              }} style={{
                width: '100%', textAlign: 'left', padding: '10px 12px',
                borderRadius: 8, border: 'none', cursor: 'pointer',
                background: active ? 'var(--hadal)' : 'transparent',
                color: active ? 'var(--bioluminescent)' : 'var(--shore)',
                fontFamily: 'var(--font-ui)', fontSize: 13,
                fontWeight: active ? 500 : 400,
                letterSpacing: '0.04em',
                transition: 'all 0.18s',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                borderLeft: active ? '2px solid var(--bioluminescent)' : '2px solid transparent',
              }}>
                <span>{n.label}</span>
                {n.id === 'pulses' && pulses.length > 0 && (
                  <span style={{
                    background: 'rgba(61,214,163,0.15)', color: 'var(--bioluminescent)',
                    fontFamily: 'var(--font-mono)', fontSize: 10,
                    padding: '2px 7px', borderRadius: 20,
                  }}>{pulses.length}</span>
                )}
              </button>
            )
          })}
        </nav>

        {/* Active pulse */}
        {selectedPulse && (
          <div style={{ padding: '16px 20px', borderTop: '1px solid var(--current)' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--thermocline)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6 }}>
              Active Pulse
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, color: 'var(--foam)', fontWeight: 300, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {selectedPulse.name}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--bioluminescent)', marginTop: 4 }}>
              {selectedPulse.responseCount} responses
            </div>
          </div>
        )}
      </aside>

      {/* Main */}
      <main style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {view === 'detail' && selectedPulse ? (
          <PulseDetail
            pulse={selectedPulse}
            onBack={() => { setSelectedPulse(null); setView('pulses') }}
            onInterpret={() => setView('interpret')}
          />
        ) : view === 'interpret' && selectedPulse ? (
          <InterpretationWorkspace pulse={selectedPulse} onBack={() => setView('detail')} />
        ) : (
          <PulseManager pulses={pulses} onRefresh={loadPulses} onSelect={p => { setSelectedPulse(p); setView('detail') }} />
        )}
      </main>
    </div>
  )
}
