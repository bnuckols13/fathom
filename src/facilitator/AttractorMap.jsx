import React, { useMemo } from 'react'
import { contourDensity } from 'd3-contour'
import { scaleSequential } from 'd3-scale'
import { interpolateRgb } from 'd3-interpolate'
import { TRIADS } from '../shared/constants.js'

const W = 200, H = 200
const V = { A: [100, 13.4], B: [10, 170], C: [190, 170] }
const CLIP_POINTS = `${V.A[0]},${V.A[1]} ${V.B[0]},${V.B[1]} ${V.C[0]},${V.C[1]}`

// Bioluminescent density gradient: abyssal → bioluminescent
const colorScale = scaleSequential()
  .domain([0, 0.001])
  .interpolator(interpolateRgb('#131c2e', '#3dd6a3'))

function DensityTriad({ triadKey, points }) {
  const def = TRIADS[triadKey]

  const contours = useMemo(() => {
    if (!points || points.length < 3) return []
    try {
      return contourDensity()
        .x(d => d[0])
        .y(d => d[1])
        .size([W, H])
        .bandwidth(25)
        .thresholds(8)(points)
    } catch {
      return []
    }
  }, [points])

  const maxVal = contours.length > 0 ? Math.max(...contours.map(c => c.value)) : 1
  const scale = colorScale.copy().domain([0, maxVal])

  function contourPath(contour) {
    return contour.coordinates.map(polygon =>
      polygon.map(ring =>
        'M' + ring.map(pt => `${pt[0]},${pt[1]}`).join('L') + 'Z'
      ).join(' ')
    ).join(' ')
  }

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontFamily: 'var(--font-ui)', fontSize: 9, color: 'var(--shore)', letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: 8 }}>
        {def.label}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} width={260} height={260} style={{ display: 'block', margin: '0 auto' }}>
        <defs>
          <clipPath id={`clip-${triadKey}`}>
            <polygon points={CLIP_POINTS} />
          </clipPath>
        </defs>

        {/* Triangle fill */}
        <polygon points={CLIP_POINTS} fill="var(--hadal)" stroke="var(--current)" strokeWidth={1} />

        {/* Density contours clipped to triangle */}
        <g clipPath={`url(#clip-${triadKey})`}>
          {contours.map((c, i) => (
            <path
              key={i}
              d={contourPath(c)}
              fill={scale(c.value)}
              fillOpacity={0.65}
              stroke={scale(c.value)}
              strokeWidth={0.5}
              strokeOpacity={0.4}
            />
          ))}
        </g>

        {/* Data points */}
        {points.map((pt, i) => (
          <circle key={i} cx={pt[0]} cy={pt[1]} r={1.5} fill="var(--phosphor)" fillOpacity={0.35} />
        ))}

        {/* Vertex labels */}
        <text x={V.A[0]} y={V.A[1] - 6} textAnchor="middle" fontSize="7" fill="var(--thermocline)" fontFamily="var(--font-ui)">{def.vertices[0]}</text>
        <text x={V.B[0] - 2} y={V.B[1] + 12} textAnchor="start" fontSize="7" fill="var(--thermocline)" fontFamily="var(--font-ui)">{def.vertices[1]}</text>
        <text x={V.C[0] + 2} y={V.C[1] + 12} textAnchor="end" fontSize="7" fill="var(--thermocline)" fontFamily="var(--font-ui)">{def.vertices[2]}</text>
      </svg>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--thermocline)', marginTop: 4 }}>
        {points.length} responses
      </div>
    </div>
  )
}

export default function AttractorMap({ aggregate }) {
  if (!aggregate) return null

  const triadKeys = ['experienceType', 'stakes', 'temporalCharacter', 'affectTriad']
  const hasData = triadKeys.some(k => (aggregate.triads[k]?.length || 0) >= 3)

  if (!hasData) {
    return (
      <div style={{ textAlign: 'center', paddingTop: 48, fontFamily: 'var(--font-body)', fontStyle: 'italic', fontSize: 18, color: 'var(--thermocline)' }}>
        Need at least 3 responses to generate attractor maps.
      </div>
    )
  }

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 300, fontSize: 22, color: 'var(--foam)' }}>Attractor Maps</h2>
        <p style={{ fontFamily: 'var(--font-ui)', fontSize: 12, color: 'var(--thermocline)', marginTop: 4 }}>
          Density contours show where narratives cluster — gravitational centers of organizational experience.
        </p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
        {triadKeys.map(key => (
          <DensityTriad key={key} triadKey={key} points={aggregate.triads[key] || []} />
        ))}
      </div>
    </div>
  )
}
