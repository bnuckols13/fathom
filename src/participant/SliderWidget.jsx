import React from 'react'

export default function SliderWidget({ leftPole, rightPole, value, onChange }) {
  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: '8px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 16, color: 'var(--bioluminescent)' }}>{leftPole}</span>
        <span style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 16, color: 'var(--rose-depth)' }}>{rightPole}</span>
      </div>
      <div style={{ position: 'relative', height: 28, display: 'flex', alignItems: 'center' }}>
        <div style={{
          position: 'absolute', width: '100%', height: 2,
          background: 'linear-gradient(to right, var(--bioluminescent), var(--rose-depth))',
          borderRadius: 2, opacity: 0.2,
        }} />
        <input
          type="range" min={0} max={100}
          value={value != null ? Math.round(value * 100) : 50}
          onChange={e => onChange(parseInt(e.target.value) / 100)}
          style={{ width: '100%', position: 'relative', zIndex: 1, cursor: 'pointer', background: 'transparent' }}
        />
      </div>
      {value != null && (
        <div style={{ textAlign: 'center', marginTop: 8, fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--thermocline)' }}>
          {value < 0.35 ? leftPole : value > 0.65 ? rightPole : '—'}
        </div>
      )}
    </div>
  )
}
