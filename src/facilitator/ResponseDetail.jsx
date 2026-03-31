import React from 'react'
import { TRIADS, SLIDERS, SIGNIFIERS } from '../shared/constants.js'
import TriadWidget from '../participant/TriadWidget.jsx'

export default function ResponseDetail({ response: r, onBack }) {
  return (
    <div>
      <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-ui)', fontSize: 12, color: 'var(--thermocline)', letterSpacing: '0.06em', marginBottom: 28 }}>
        ← All Narratives
      </button>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Capture 1 */}
        <Panel label="Capture 1 — Manifest Experience">
          <Narrative text={r.capture1?.narrative} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginTop: 20 }}>
            {['experienceType', 'stakes', 'temporalCharacter'].map(key => (
              <div key={key} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-ui)', fontSize: 10, color: 'var(--shore)', marginBottom: 8, letterSpacing: '0.08em' }}>
                  {TRIADS[key].label}
                </div>
                <TriadWidget labels={TRIADS[key].vertices} value={r.capture1?.signification?.[key] || null} size={160} onChange={null} />
              </div>
            ))}
          </div>
        </Panel>

        {/* Capture 2 */}
        <Panel label="Capture 2 — Shadow Probe">
          <Narrative text={r.capture2?.narrative} />
          <div style={{ display: 'flex', gap: 32, marginTop: 16 }}>
            {['energySlider', 'saidUnsaidSlider'].map(key => {
              const val = r.capture2?.signification?.[key] ?? 0.5
              return (
                <div key={key}>
                  <div style={{ fontFamily: 'var(--font-ui)', fontSize: 10, color: 'var(--shore)', marginBottom: 4, letterSpacing: '0.08em' }}>
                    {SLIDERS[key].leftPole} / {SLIDERS[key].rightPole}
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 22, color: 'var(--phosphor)' }}>
                    {Math.round(val * 100)}%
                  </div>
                </div>
              )
            })}
          </div>
          <div style={{ marginTop: 16, textAlign: 'center' }}>
            <div style={{ fontFamily: 'var(--font-ui)', fontSize: 10, color: 'var(--shore)', marginBottom: 8, letterSpacing: '0.08em' }}>
              {TRIADS.affectTriad.label}
            </div>
            <TriadWidget labels={TRIADS.affectTriad.vertices} value={r.capture2?.signification?.affectTriad || null} size={180} color="var(--rose-depth)" onChange={null} />
          </div>
        </Panel>

        {/* Capture 3 */}
        <Panel label="Capture 3 — Archetypal Frame">
          <div style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontWeight: 300, fontSize: 24, color: 'var(--phosphor)', marginBottom: 20 }}>
            "{r.capture3?.title}"
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {['speakability', 'agency', 'pattern'].map(key => {
              const val = r.capture3?.signification?.[key]
              const opt = SIGNIFIERS[key]?.options.find(o => o.value === val)
              return (
                <div key={key} style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--thermocline)', width: 80, flexShrink: 0, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    {key}
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 16, color: 'var(--bioluminescent)' }}>
                    {opt?.label || val || '—'}
                  </div>
                </div>
              )
            })}
          </div>
        </Panel>
      </div>
    </div>
  )
}

function Panel({ label, children }) {
  return (
    <div style={{ background: 'var(--hadal)', border: '1px solid var(--current)', borderRadius: 12, padding: '24px 28px' }}>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--thermocline)', letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: 16 }}>
        {label}
      </div>
      {children}
    </div>
  )
}

function Narrative({ text }) {
  return text ? (
    <p style={{ fontFamily: 'var(--font-body)', fontSize: 17, color: 'var(--tide)', lineHeight: 1.8 }}>{text}</p>
  ) : (
    <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', fontSize: 15, color: 'var(--thermocline)' }}>No narrative provided</p>
  )
}
