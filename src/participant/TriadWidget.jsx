import React, { useRef, useCallback } from 'react'

const V = { A: [100, 13.4], B: [10, 170], C: [190, 170] }

function screenToBarycentric(px, py) {
  const [ax, ay] = V.A, [bx, by] = V.B, [cx, cy] = V.C
  const denom = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
  let a = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / denom
  let b = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / denom
  let c = 1 - a - b
  a = Math.max(0, Math.min(1, a))
  b = Math.max(0, Math.min(1, b))
  c = Math.max(0, Math.min(1, c))
  const sum = a + b + c
  return [a / sum, b / sum, c / sum]
}

function baryToScreen(a, b, c) {
  return [a * V.A[0] + b * V.B[0] + c * V.C[0], a * V.A[1] + b * V.B[1] + c * V.C[1]]
}

export default function TriadWidget({ labels, value, onChange, size = 280, color = 'var(--bioluminescent)' }) {
  const svgRef = useRef(null)

  const handlePointer = useCallback((e) => {
    if (!onChange) return
    const svg = svgRef.current
    const rect = svg.getBoundingClientRect()
    const bary = screenToBarycentric(
      (e.clientX - rect.left) * (200 / rect.width),
      (e.clientY - rect.top)  * (200 / rect.height),
    )
    onChange(bary)
  }, [onChange])

  const dot = value ? baryToScreen(value[0], value[1], value[2]) : null

  return (
    <div style={{ width: size, margin: '0 auto' }}>
      <svg
        ref={svgRef}
        viewBox="0 0 200 200"
        width={size} height={size}
        onPointerDown={handlePointer}
        style={{ cursor: onChange ? 'crosshair' : 'default', touchAction: 'none', display: 'block' }}
      >
        <polygon
          points={`${V.A[0]},${V.A[1]} ${V.B[0]},${V.B[1]} ${V.C[0]},${V.C[1]}`}
          fill={color} fillOpacity={0.04}
          stroke={color} strokeWidth={1} strokeOpacity={0.25}
        />
        <text x={V.A[0]} y={V.A[1] - 7} textAnchor="middle" fontSize="8.5" fill="var(--thermocline)" fontFamily="Libre Franklin, sans-serif">{labels[0]}</text>
        <text x={V.B[0] - 3} y={V.B[1] + 13} textAnchor="start"  fontSize="8.5" fill="var(--thermocline)" fontFamily="Libre Franklin, sans-serif">{labels[1]}</text>
        <text x={V.C[0] + 3} y={V.C[1] + 13} textAnchor="end"    fontSize="8.5" fill="var(--thermocline)" fontFamily="Libre Franklin, sans-serif">{labels[2]}</text>
        {dot && (
          <>
            <circle cx={dot[0]} cy={dot[1]} r={12} fill={color} fillOpacity={0.12} />
            <circle cx={dot[0]} cy={dot[1]} r={5}  fill={color} />
          </>
        )}
      </svg>
      {value && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: 6, fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--thermocline)' }}>
          {labels.map((l, i) => (
            <span key={i}>{l.split(' /')[0].split(' /')[0].split('/')[0].trim()} <strong style={{ color: 'var(--drift)' }}>{Math.round(value[i] * 100)}%</strong></span>
          ))}
        </div>
      )}
    </div>
  )
}
