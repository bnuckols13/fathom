import React from 'react'

export default function SonarSymbol({ size = 80, color = 'var(--bioluminescent)', pulse = true }) {
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      {pulse && [0, 0.7, 1.4].map((delay, i) => (
        <div key={i} style={{
          position: 'absolute', top: '50%', left: '50%',
          width: size * 0.55, height: size * 0.55,
          borderRadius: '50%', border: `1px solid ${color}`,
          animation: `sonarRing 2.8s ${delay}s infinite`,
          opacity: 0, pointerEvents: 'none',
        }} />
      ))}
      <svg
        width={size} height={size} viewBox="0 0 80 80" fill="none"
        style={{ position: 'relative', zIndex: 1, animation: pulse ? 'depthFloat 4s ease-in-out infinite' : 'none' }}
      >
        <circle cx="40" cy="40" r="28" stroke={color} strokeWidth="1" opacity="0.2" />
        <circle cx="40" cy="40" r="18" stroke={color} strokeWidth="1" opacity="0.35" />
        <circle cx="40" cy="40" r="8"  stroke={color} strokeWidth="1" opacity="0.6" />
        <line x1="40" y1="6" x2="40" y2="74" stroke={color} strokeWidth="1.5" opacity="0.5" />
        {[18, 28, 38, 48, 58].map((y, i) => (
          <line key={i} x1={40 - 6 + i * 1} y1={y} x2={40 + 6 - i * 1} y2={y}
            stroke={color} strokeWidth="1" opacity={0.25 + i * 0.1} />
        ))}
        <circle cx="40" cy="40" r="3" fill={color} opacity="0.9" />
      </svg>
    </div>
  )
}
