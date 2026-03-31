import React from 'react'

export default function CaptureNarrative({ prompt, label, type, value, onChange }) {
  return (
    <div>
      <div style={{
        fontFamily: 'var(--font-ui)', fontSize: 10, fontWeight: 600,
        letterSpacing: '0.24em', textTransform: 'uppercase',
        color: 'var(--bioluminescent)', marginBottom: 20,
      }}>
        {label}
      </div>
      <p style={{
        fontFamily: 'var(--font-display)', fontWeight: 300,
        fontSize: 24, lineHeight: 1.5, color: 'var(--foam)',
        marginBottom: 28,
      }}>
        {prompt}
      </p>
      {type === 'input' ? (
        <input
          type="text"
          value={value || ''}
          onChange={e => onChange(e.target.value)}
          placeholder="Enter a title…"
          style={{
            width: '100%',
            padding: '14px 16px',
            fontSize: 20,
            fontFamily: 'var(--font-display)',
            fontStyle: 'italic',
            fontWeight: 300,
            background: 'var(--hadal)',
            border: '1px solid var(--current)',
            borderRadius: 8,
            outline: 'none',
            color: 'var(--foam)',
            transition: 'border-color 0.2s, box-shadow 0.2s',
          }}
          onFocus={e => { e.target.style.borderColor = 'var(--bioluminescent)'; e.target.style.boxShadow = '0 0 0 3px rgba(61,214,163,0.08)' }}
          onBlur={e => { e.target.style.borderColor = 'var(--current)'; e.target.style.boxShadow = 'none' }}
        />
      ) : (
        <textarea
          value={value || ''}
          onChange={e => onChange(e.target.value)}
          placeholder="Take your time…"
          rows={7}
          style={{
            width: '100%',
            padding: '16px 18px',
            fontSize: 17,
            fontFamily: 'var(--font-body)',
            fontWeight: 400,
            lineHeight: 1.8,
            background: 'var(--hadal)',
            border: '1px solid var(--current)',
            borderRadius: 8,
            outline: 'none',
            resize: 'vertical',
            color: 'var(--foam)',
            transition: 'border-color 0.2s, box-shadow 0.2s',
          }}
          onFocus={e => { e.target.style.borderColor = 'var(--bioluminescent)'; e.target.style.boxShadow = '0 0 0 3px rgba(61,214,163,0.08)' }}
          onBlur={e => { e.target.style.borderColor = 'var(--current)'; e.target.style.boxShadow = 'none' }}
        />
      )}
      <div style={{ marginTop: 8, fontFamily: 'var(--font-ui)', fontSize: 11, fontStyle: 'italic', color: 'var(--thermocline)' }}>
        Do not name people by name.
      </div>
    </div>
  )
}
