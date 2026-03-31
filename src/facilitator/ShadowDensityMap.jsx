import React, { useMemo } from 'react'

const W = 600, H = 240
const PADDING = { left: 60, right: 30, top: 40, bottom: 50 }
const PLOT_W = W - PADDING.left - PADDING.right
const PLOT_H = H - PADDING.top - PADDING.bottom

// Brand-aligned speakability colors
const CATEGORIES = [
  { key: 'open',     label: 'Openly spoken', color: 'var(--bioluminescent)', hex: '#3dd6a3', opacity: 0.22 },
  { key: 'corridor', label: 'Corridor talk',  color: 'var(--phosphor)',       hex: '#e8c97a', opacity: 0.22 },
  { key: 'unspoken', label: 'Never spoken',   color: 'var(--rose-depth)',     hex: '#c47a85', opacity: 0.28 },
]

// Simple 1D Gaussian KDE
function kde(values, bandwidth = 0.08, steps = 100) {
  if (values.length === 0) return []
  const points = []
  for (let i = 0; i <= steps; i++) {
    const x = i / steps
    let density = 0
    for (const v of values) {
      const z = (x - v) / bandwidth
      density += Math.exp(-0.5 * z * z) / (bandwidth * Math.sqrt(2 * Math.PI))
    }
    density /= values.length
    points.push([x, density])
  }
  return points
}

// Map signifier value to a brand color hex
function signifierColor(key, val) {
  if (val === 'unspoken' || val === 'fear' || val === 'nightmare') return '#c47a85'
  if (val === 'corridor' || val === 'unacknowledged_desire' || val === 'recurring') return '#e8c97a'
  return '#3dd6a3'
}

export default function ShadowDensityMap({ aggregate }) {
  const { shadowData } = aggregate

  const curves = useMemo(() => {
    if (!shadowData || shadowData.length === 0) return []

    const grouped = { open: [], corridor: [], unspoken: [] }
    for (const d of shadowData) {
      if (grouped[d.speakability]) grouped[d.speakability].push(d.saidUnsaid)
    }

    const allCurves = CATEGORIES.map(cat => ({
      ...cat,
      points: kde(grouped[cat.key] || []),
      count: (grouped[cat.key] || []).length,
    }))

    const maxDensity = Math.max(...allCurves.flatMap(c => c.points.map(p => p[1])), 0.1)

    return allCurves.map(c => ({
      ...c,
      path: c.points.length > 0
        ? `M${c.points.map(([x, y]) =>
            `${PADDING.left + x * PLOT_W},${PADDING.top + PLOT_H - (y / maxDensity) * PLOT_H}`
          ).join('L')}L${PADDING.left + PLOT_W},${PADDING.top + PLOT_H}L${PADDING.left},${PADDING.top + PLOT_H}Z`
        : '',
    }))
  }, [shadowData])

  if (!shadowData || shadowData.length < 3) {
    return (
      <div style={{ textAlign: 'center', paddingTop: 48, fontFamily: 'var(--font-body)', fontStyle: 'italic', fontSize: 18, color: 'var(--thermocline)' }}>
        Need at least 3 responses to generate shadow density map.
      </div>
    )
  }

  const signifierCounts = aggregate.signifiers || {}

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 300, fontSize: 22, color: 'var(--foam)' }}>Shadow Density</h2>
        <p style={{ fontFamily: 'var(--font-ui)', fontSize: 12, color: 'var(--thermocline)', marginTop: 4 }}>
          Where the "unspoken" curve peaks near the unsaid end — strongly defended content territory.
          Where "open" peaks near fully said — alive, metabolized experience.
        </p>
      </div>

      {/* KDE curves */}
      <div style={{ background: 'var(--hadal)', border: '1px solid var(--current)', borderRadius: 12, padding: 24, marginBottom: 20 }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--thermocline)', letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: 16 }}>
          Said / Unsaid by Speakability
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ maxWidth: 640, display: 'block' }}>
          {/* X axis */}
          <line x1={PADDING.left} y1={PADDING.top + PLOT_H} x2={PADDING.left + PLOT_W} y2={PADDING.top + PLOT_H} stroke="var(--current)" strokeWidth={1} />
          <text x={PADDING.left} y={H - 10} fontSize="9" fill="var(--thermocline)" fontFamily="var(--font-ui)" textAnchor="start">Fully Said</text>
          <text x={PADDING.left + PLOT_W} y={H - 10} fontSize="9" fill="var(--thermocline)" fontFamily="var(--font-ui)" textAnchor="end">Unsaid</text>

          {/* Curves */}
          {curves.map(c => c.path && (
            <path key={c.key} d={c.path} fill={c.hex} fillOpacity={c.opacity} stroke={c.hex} strokeWidth={1.5} strokeOpacity={0.7} />
          ))}
        </svg>

        {/* Legend */}
        <div style={{ display: 'flex', gap: 24, marginTop: 12 }}>
          {curves.map(c => (
            <div key={c.key} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: c.hex, opacity: 0.7 }} />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--thermocline)' }}>
                {c.label} ({c.count})
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Signifier distributions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
        {Object.entries(signifierCounts).map(([key, counts]) => {
          const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1
          return (
            <div key={key} style={{ background: 'var(--hadal)', border: '1px solid var(--current)', borderRadius: 12, padding: '16px 18px' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--thermocline)', letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: 12 }}>
                {key}
              </div>
              {Object.entries(counts).map(([val, count]) => (
                <div key={val} style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontFamily: 'var(--font-ui)', fontSize: 11, color: 'var(--tide)' }}>{val.replace(/_/g, ' ')}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--thermocline)' }}>{count}</span>
                  </div>
                  <div style={{ width: '100%', background: 'var(--current)', borderRadius: 99, height: 3 }}>
                    <div style={{
                      height: 3, borderRadius: 99,
                      width: `${(count / total) * 100}%`,
                      background: signifierColor(key, val),
                      transition: 'width 0.3s var(--ease-depth)',
                    }} />
                  </div>
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}
