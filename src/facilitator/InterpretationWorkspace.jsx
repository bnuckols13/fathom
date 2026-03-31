import React, { useState, useEffect, useCallback } from 'react'
import { INTERPRETATION_STEPS } from '../shared/constants.js'

const STATUS = {
  not_started: { label: 'Not started', color: 'var(--thermocline)', bg: 'var(--current)' },
  in_progress:  { label: 'In progress', color: 'var(--phosphor)',    bg: 'rgba(232,201,122,0.12)' },
  complete:     { label: 'Complete',    color: 'var(--bioluminescent)', bg: 'rgba(61,214,163,0.12)' },
}

export default function InterpretationWorkspace({ pulse, onBack }) {
  const [data, setData] = useState(null)
  const [expanded, setExpanded] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch(`/api/pulses/${pulse.id}/interpretation`)
      .then(r => r.json())
      .then(d => {
        setData(d)
        const first = INTERPRETATION_STEPS.find(s => d.steps[s.key]?.status !== 'complete')
        if (first) setExpanded(first.key)
      })
      .catch(() => {})
  }, [pulse.id])

  const save = useCallback(async (updates) => {
    const next = { ...data, ...updates }
    setData(next)
    setSaving(true)
    await fetch(`/api/pulses/${pulse.id}/interpretation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ steps: next.steps, synthesis: next.synthesis }),
    }).catch(() => {})
    setSaving(false)
  }, [data, pulse.id])

  function updateStep(key, field, value) {
    const steps = { ...data.steps, [key]: { ...data.steps[key], [field]: value } }
    if (field === 'notes' && value.trim() && steps[key].status === 'not_started') {
      steps[key].status = 'in_progress'
    }
    save({ steps })
  }

  function cycleStatus(key, e) {
    e.stopPropagation()
    const steps = { ...data.steps }
    const order = ['not_started', 'in_progress', 'complete']
    const i = order.indexOf(steps[key].status)
    steps[key] = { ...steps[key], status: order[(i + 1) % 3] }
    save({ steps })
  }

  if (!data) return (
    <div style={{ padding: 40, fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--thermocline)' }}>
      Descending…
    </div>
  )

  return (
    <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ flexShrink: 0, borderBottom: '1px solid var(--current)', padding: '20px 40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-ui)', fontSize: 12, color: 'var(--thermocline)', letterSpacing: '0.06em' }}>
              ← Back
            </button>
            <div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 300, fontSize: 26, color: 'var(--foam)' }}>Interpretation</h1>
              <p style={{ fontFamily: 'var(--font-ui)', fontSize: 12, color: 'var(--shore)', marginTop: 2 }}>{pulse.name}</p>
            </div>
          </div>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--thermocline)' }}>
            {saving ? 'Saving…' : data.lastSavedAt ? `Saved ${new Date(data.lastSavedAt).toLocaleTimeString()}` : 'Unsaved'}
          </span>
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '32px 40px' }}>
        <div style={{ maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {INTERPRETATION_STEPS.map((step, i) => {
            const sd = data.steps[step.key] || { notes: '', status: 'not_started' }
            const open = expanded === step.key
            const s = STATUS[sd.status]

            return (
              <div key={step.key} style={{ background: 'var(--hadal)', border: '1px solid var(--current)', borderRadius: 12, overflow: 'hidden', borderLeft: open ? '3px solid var(--bioluminescent)' : '3px solid transparent', transition: 'border-color 0.2s' }}>
                <div onClick={() => setExpanded(open ? null : step.key)} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', cursor: 'pointer' }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--abyssal)', border: '1px solid var(--current)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--thermocline)' }}>{i + 1}</span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 300, fontSize: 18, color: 'var(--foam)' }}>{step.label}</div>
                  </div>
                  <button onClick={e => cycleStatus(step.key, e)} style={{
                    background: s.bg, color: s.color, border: 'none', borderRadius: 20,
                    padding: '3px 10px', fontFamily: 'var(--font-mono)', fontSize: 9,
                    letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'pointer',
                  }}>
                    {s.label}
                  </button>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--thermocline)' }}>
                    {open ? '▲' : '▼'}
                  </span>
                </div>

                {open && (
                  <div style={{ padding: '0 20px 20px', borderTop: '1px solid var(--current)' }}>
                    <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', fontSize: 15, color: 'var(--thermocline)', lineHeight: 1.7, margin: '16px 0' }}>
                      {step.description}
                    </p>
                    <textarea
                      value={sd.notes}
                      onChange={e => updateStep(step.key, 'notes', e.target.value)}
                      onBlur={() => save({ steps: data.steps })}
                      placeholder="Record your interpretive findings…"
                      rows={6}
                      style={{
                        width: '100%', background: 'var(--abyssal)',
                        border: '1px solid var(--current)', borderRadius: 8,
                        padding: '14px 16px', color: 'var(--foam)',
                        fontFamily: 'var(--font-body)', fontSize: 16, lineHeight: 1.8,
                        resize: 'vertical', outline: 'none',
                        transition: 'border-color 0.2s',
                      }}
                      onFocus={e => e.target.style.borderColor = 'var(--bioluminescent)'}
                      onBlur={e => { e.target.style.borderColor = 'var(--current)'; save({ steps: data.steps }) }}
                    />
                  </div>
                )}
              </div>
            )
          })}

          {/* Synthesis */}
          <div style={{ background: 'var(--hadal)', border: '1px solid var(--current)', borderRadius: 12, padding: 24, marginTop: 12, borderLeft: '3px solid var(--phosphor)' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--phosphor)', letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: 8 }}>
              Synthesis
            </div>
            <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', fontSize: 15, color: 'var(--thermocline)', lineHeight: 1.7, marginBottom: 16 }}>
              Integrate findings across all five steps. What is the organization's current psychic situation?
            </p>
            <textarea
              value={data.synthesis || ''}
              onChange={e => setData({ ...data, synthesis: e.target.value })}
              onBlur={() => save({ synthesis: data.synthesis })}
              placeholder="The organization appears to be operating in…"
              rows={8}
              style={{
                width: '100%', background: 'var(--abyssal)',
                border: '1px solid var(--current)', borderRadius: 8,
                padding: '14px 16px', color: 'var(--foam)',
                fontFamily: 'var(--font-body)', fontSize: 16, lineHeight: 1.8,
                resize: 'vertical', outline: 'none',
                transition: 'border-color 0.2s',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--phosphor)'}
              onBlur={e => { e.target.style.borderColor = 'var(--current)'; save({ synthesis: data.synthesis }) }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
