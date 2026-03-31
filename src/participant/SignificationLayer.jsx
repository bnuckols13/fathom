import React from 'react'
import TriadWidget from './TriadWidget.jsx'
import SliderWidget from './SliderWidget.jsx'
import { TRIADS, SLIDERS, SIGNIFIERS } from '../shared/constants.js'

export default function SignificationLayer({ layer, values, onChange }) {
  function set(key, val) { onChange({ ...values, [key]: val }) }

  if (layer === 1) return (
    <div>
      <div style={layerLabel}>Position your experience</div>
      <p style={instrText}>Tap inside each triangle to place your experience. There are no right answers — go with your first instinct.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
        {['experienceType', 'stakes', 'temporalCharacter'].map(key => (
          <div key={key}>
            <div style={triadLabel}>{TRIADS[key].label}</div>
            <TriadWidget labels={TRIADS[key].vertices} value={values?.[key] || null} onChange={v => set(key, v)} size={260} />
          </div>
        ))}
      </div>
    </div>
  )

  if (layer === 2) return (
    <div>
      <div style={layerLabel}>The felt sense</div>
      <p style={instrText}>These questions are about the somatic and emotional texture — how the experience lives in your body, not just your mind.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
        {['energySlider', 'saidUnsaidSlider'].map(key => (
          <div key={key}>
            <SliderWidget
              leftPole={SLIDERS[key].leftPole}
              rightPole={SLIDERS[key].rightPole}
              value={values?.[key] ?? null}
              onChange={v => set(key, v)}
            />
          </div>
        ))}
        <div>
          <div style={triadLabel}>{TRIADS.affectTriad.label}</div>
          <TriadWidget labels={TRIADS.affectTriad.vertices} value={values?.affectTriad || null} onChange={v => set('affectTriad', v)} size={260} color="var(--rose-depth)" />
        </div>
      </div>
    </div>
  )

  if (layer === 3) return (
    <div>
      <div style={layerLabel}>The deeper pattern</div>
      <p style={instrText}>Choose the option that feels truest — even if you cannot fully explain why.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
        {['speakability', 'agency', 'pattern'].map(key => (
          <div key={key}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 300, color: 'var(--foam)', marginBottom: 12 }}>
              {SIGNIFIERS[key].label}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {SIGNIFIERS[key].options.map(opt => {
                const selected = values?.[key] === opt.value
                return (
                  <button key={opt.value} onClick={() => set(key, opt.value)} style={{
                    padding: '14px 18px',
                    borderRadius: 10,
                    border: `1px solid ${selected ? 'var(--bioluminescent)' : 'var(--current)'}`,
                    background: selected ? 'rgba(61,214,163,0.06)' : 'var(--hadal)',
                    color: selected ? 'var(--foam)' : 'var(--drift)',
                    fontFamily: 'var(--font-body)',
                    fontSize: 16,
                    fontWeight: selected ? 500 : 400,
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all 0.18s var(--ease-depth)',
                    boxShadow: selected ? '0 0 0 1px rgba(61,214,163,0.15) inset' : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}>
                    <span style={{ color: 'var(--bioluminescent)', opacity: selected ? 1 : 0.3, fontSize: 18, transition: 'opacity 0.2s' }}>◉</span>
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  return null
}

const layerLabel = {
  fontFamily: 'var(--font-ui)', fontSize: 10, fontWeight: 600,
  letterSpacing: '0.24em', textTransform: 'uppercase',
  color: 'var(--bioluminescent)', marginBottom: 16,
}
const instrText = {
  fontFamily: 'var(--font-body)', fontStyle: 'italic',
  fontSize: 16, color: 'var(--thermocline)', lineHeight: 1.7, marginBottom: 32,
}
const triadLabel = {
  fontFamily: 'var(--font-ui)', fontSize: 11, fontWeight: 500,
  color: 'var(--shore)', textAlign: 'center', marginBottom: 8, letterSpacing: '0.05em',
}
