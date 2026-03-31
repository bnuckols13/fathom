import React, { useState } from 'react'

export default function PulseManager({ pulses, onRefresh, onSelect }) {
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [org, setOrg] = useState('')
  const [copied, setCopied] = useState(null)

  async function createPulse() {
    if (!name.trim()) return
    const res = await fetch('/api/pulses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim(), organization: org.trim() }),
    })
    if (res.ok) { setName(''); setOrg(''); setCreating(false); onRefresh() }
  }

  function copyLink(pulse, e) {
    e.stopPropagation()
    navigator.clipboard.writeText(`${window.location.origin}/p/${pulse.id}`)
    setCopied(pulse.id)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '40px 48px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 40 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-ui)', fontSize: 10, color: 'var(--bioluminescent)', letterSpacing: '0.28em', textTransform: 'uppercase', marginBottom: 8 }}>
            Fathom · Analyst Workspace
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 300, fontSize: 36, color: 'var(--foam)', lineHeight: 1 }}>
            Pulses
          </h1>
        </div>
        <button onClick={() => setCreating(true)} style={bioBtn}>
          + New Pulse
        </button>
      </div>

      {/* Create form */}
      {creating && (
        <div style={{ background: 'var(--hadal)', border: '1px solid var(--current)', borderRadius: 12, padding: 24, marginBottom: 28, borderLeft: '3px solid var(--bioluminescent)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <div style={fieldLabel}>Pulse Name</div>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Q1 Leadership Pulse" style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--bioluminescent)'}
                onBlur={e => e.target.style.borderColor = 'var(--current)'}
              />
            </div>
            <div>
              <div style={fieldLabel}>Organization</div>
              <input value={org} onChange={e => setOrg(e.target.value)} placeholder="Acme Corp" style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--bioluminescent)'}
                onBlur={e => e.target.style.borderColor = 'var(--current)'}
              />
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={createPulse} style={bioBtn}>Create Pulse</button>
              <button onClick={() => setCreating(false)} style={ghostBtn}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {pulses.map(p => (
          <div key={p.id} onClick={() => onSelect(p)} style={{
            background: 'var(--hadal)', border: '1px solid var(--current)',
            borderRadius: 12, padding: '20px 24px', cursor: 'pointer',
            transition: 'all 0.2s var(--ease-depth)',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(61,214,163,0.3)'; e.currentTarget.style.background = 'rgba(19,28,46,0.8)' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--current)'; e.currentTarget.style.background = 'var(--hadal)' }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 300, fontSize: 20, color: 'var(--foam)' }}>
                    {p.name}
                  </h3>
                  <span style={{
                    fontFamily: 'var(--font-mono)', fontSize: 9,
                    padding: '2px 8px', borderRadius: 20,
                    background: p.status === 'open' ? 'rgba(61,214,163,0.12)' : 'rgba(74,107,138,0.15)',
                    color: p.status === 'open' ? 'var(--bioluminescent)' : 'var(--thermocline)',
                    letterSpacing: '0.1em', textTransform: 'uppercase',
                  }}>
                    {p.status}
                  </span>
                </div>
                {p.organization && (
                  <div style={{ fontFamily: 'var(--font-ui)', fontSize: 12, color: 'var(--shore)' }}>{p.organization}</div>
                )}
                <div style={{ display: 'flex', gap: 20, marginTop: 10 }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--bioluminescent)' }}>
                    {p.responseCount} responses
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--thermocline)' }}>
                    {new Date(p.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <button onClick={e => copyLink(p, e)} style={ghostBtn}>
                {copied === p.id ? '✓ Copied' : 'Copy Link'}
              </button>
            </div>
          </div>
        ))}

        {pulses.length === 0 && !creating && (
          <div style={{ textAlign: 'center', padding: '64px 0' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 20, color: 'var(--thermocline)' }}>
              No pulses yet.
            </div>
            <p style={{ fontFamily: 'var(--font-ui)', fontSize: 13, color: 'var(--thermocline)', marginTop: 8 }}>
              Create one to begin collecting organizational narratives.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

const fieldLabel = {
  fontFamily: 'var(--font-ui)', fontSize: 10, fontWeight: 500,
  color: 'var(--shore)', letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: 6,
}
const inputStyle = {
  width: '100%', padding: '10px 14px',
  background: 'var(--abyssal)', border: '1px solid var(--current)',
  borderRadius: 8, color: 'var(--foam)',
  fontFamily: 'var(--font-ui)', fontSize: 14,
  outline: 'none', transition: 'border-color 0.2s',
}
const bioBtn = {
  background: 'var(--bioluminescent)', color: 'var(--abyssal)',
  border: 'none', borderRadius: 8, padding: '10px 20px',
  fontFamily: 'var(--font-ui)', fontWeight: 600, fontSize: 12,
  letterSpacing: '0.04em', cursor: 'pointer',
  boxShadow: '0 0 16px rgba(61,214,163,0.2)',
  transition: 'all 0.2s',
}
const ghostBtn = {
  background: 'transparent', color: 'var(--thermocline)',
  border: '1px solid var(--current)', borderRadius: 8, padding: '10px 18px',
  fontFamily: 'var(--font-ui)', fontWeight: 400, fontSize: 12,
  cursor: 'pointer', transition: 'all 0.2s',
}
