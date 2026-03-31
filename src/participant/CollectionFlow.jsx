import React, { useState, useEffect } from 'react'
import CaptureNarrative from './CaptureNarrative.jsx'
import SignificationLayer from './SignificationLayer.jsx'
import SonarSymbol from '../shared/SonarSymbol.jsx'
import { CAPTURES } from '../shared/constants.js'

const STEPS = [
  'welcome',
  'capture1', 'layer1',
  'capture2', 'layer2',
  'capture3', 'layer3',
  'thanks',
]

const DEPTH_LABELS = ['Manifest', 'Latent', 'Shadow']

export default function CollectionFlow({ pulseId }) {
  const [step, setStep] = useState(0)
  const [pulse, setPulse] = useState(null)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [fade, setFade] = useState(true)

  const [capture1Text, setCapture1Text] = useState('')
  const [layer1, setLayer1] = useState({})
  const [capture2Text, setCapture2Text] = useState('')
  const [layer2, setLayer2] = useState({})
  const [capture3Title, setCapture3Title] = useState('')
  const [layer3, setLayer3] = useState({})

  useEffect(() => {
    fetch(`/api/pulses/${pulseId}`)
      .then(r => { if (!r.ok) throw new Error(); return r.json() })
      .then(setPulse)
      .catch(() => setError('This pulse could not be found or is no longer active.'))
  }, [pulseId])

  function transition(nextStep) {
    setFade(false)
    setTimeout(() => { setStep(nextStep); setFade(true); window.scrollTo(0, 0) }, 220)
  }

  function canProceed() {
    const s = STEPS[step]
    if (s === 'capture1') return capture1Text.trim().length > 10
    if (s === 'layer1')   return layer1.experienceType && layer1.stakes && layer1.temporalCharacter
    if (s === 'capture2') return capture2Text.trim().length > 5
    if (s === 'layer2')   return layer2.energySlider != null && layer2.saidUnsaidSlider != null && layer2.affectTriad
    if (s === 'capture3') return capture3Title.trim().length > 2
    if (s === 'layer3')   return layer3.speakability && layer3.agency && layer3.pattern
    return true
  }

  async function submit() {
    setSubmitting(true)
    try {
      await fetch(`/api/pulses/${pulseId}/responses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'distributed',
          capture1: { narrative: capture1Text, signification: layer1 },
          capture2: { narrative: capture2Text, signification: layer2 },
          capture3: { title: capture3Title, signification: layer3 },
        }),
      })
      transition(step + 1)
    } catch { setError('Submission failed. Please try again.') }
    setSubmitting(false)
  }

  function handleNext() {
    STEPS[step] === 'layer3' ? submit() : transition(step + 1)
  }

  const currentStep = STEPS[step]
  const progressPct = step / 7

  if (error) return (
    <div style={wrap}>
      <div style={card}>
        <p style={{ fontFamily: 'var(--font-ui)', fontSize: 14, color: 'var(--rose-depth)' }}>{error}</p>
      </div>
    </div>
  )

  if (!pulse) return (
    <div style={wrap}>
      <div style={card}>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--thermocline)' }}>Descending…</p>
      </div>
    </div>
  )

  return (
    <div style={wrap}>
      {/* Progress line */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 20 }}>
        <div style={{ height: 1, background: 'var(--current)' }}>
          <div style={{
            height: 1,
            background: 'var(--bioluminescent)',
            width: `${progressPct * 100}%`,
            transition: 'width 0.4s var(--ease-depth)',
            boxShadow: '0 0 8px rgba(61,214,163,0.6)',
          }} />
        </div>
      </div>

      <div style={{ ...card, opacity: fade ? 1 : 0, transition: 'opacity 0.22s ease', animation: fade ? 'fadeUp 0.3s ease' : 'none' }}>

        {/* Welcome */}
        {currentStep === 'welcome' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 36 }}>
              <SonarSymbol size={64} pulse={true} />
            </div>
            <div style={{ fontFamily: 'var(--font-ui)', fontSize: 10, color: 'var(--bioluminescent)', letterSpacing: '0.28em', textTransform: 'uppercase', marginBottom: 20, textAlign: 'center' }}>
              Fathom · Organizational Depth Sensing
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 300, fontSize: 38, color: 'var(--foam)', lineHeight: 1.15, marginBottom: 12, textAlign: 'center' }}>
              {pulse.name}
            </h1>
            {pulse.organization && (
              <p style={{ fontFamily: 'var(--font-ui)', fontSize: 13, color: 'var(--shore)', marginBottom: 32, textAlign: 'center' }}>
                {pulse.organization}
              </p>
            )}
            <div style={{ borderTop: '1px solid var(--current)', borderBottom: '1px solid var(--current)', padding: '24px 0', marginBottom: 32 }}>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: 17, color: 'var(--tide)', lineHeight: 1.8, marginBottom: 12 }}>
                You'll be asked to share a significant experience from this organization, then explore it from several angles. There are no right or wrong answers.
              </p>
              <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', fontSize: 15, color: 'var(--thermocline)', lineHeight: 1.7 }}>
                This takes about ten minutes. Your response is anonymous.
              </p>
            </div>
            {/* Depth line visual */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 32, padding: '0 8px' }}>
              <div style={{ position: 'relative', width: 1, height: 72, flexShrink: 0, marginTop: 6 }}>
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent, var(--bioluminescent), transparent)', opacity: 0.4 }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {DEPTH_LABELS.map((l, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 6, height: 1, background: 'var(--thermocline)' }} />
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--thermocline)', letterSpacing: '0.1em' }}>{l}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {currentStep === 'capture1' && <CaptureNarrative {...CAPTURES[1]} value={capture1Text} onChange={setCapture1Text} />}
        {currentStep === 'layer1'   && <SignificationLayer layer={1} values={layer1} onChange={setLayer1} />}
        {currentStep === 'capture2' && <CaptureNarrative {...CAPTURES[2]} value={capture2Text} onChange={setCapture2Text} />}
        {currentStep === 'layer2'   && <SignificationLayer layer={2} values={layer2} onChange={setLayer2} />}
        {currentStep === 'capture3' && <CaptureNarrative {...CAPTURES[3]} value={capture3Title} onChange={setCapture3Title} />}
        {currentStep === 'layer3'   && <SignificationLayer layer={3} values={layer3} onChange={setLayer3} />}

        {/* Thanks */}
        {currentStep === 'thanks' && (
          <div style={{ textAlign: 'center', padding: '3rem 0' }}>
            <SonarSymbol size={56} pulse={false} />
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 300, fontSize: 36, color: 'var(--foam)', margin: '24px 0 16px' }}>
              Thank you
            </div>
            <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', fontSize: 17, color: 'var(--tide)', lineHeight: 1.8 }}>
              Your experience has been recorded.<br />It will be held with care.
            </p>
          </div>
        )}

        {/* Navigation */}
        {currentStep !== 'thanks' && (
          <div style={{ marginTop: 40 }}>
            <button
              onClick={handleNext}
              disabled={!canProceed() || submitting}
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: 8,
                border: 'none',
                background: canProceed() && !submitting ? 'var(--bioluminescent)' : 'var(--current)',
                color: canProceed() && !submitting ? 'var(--abyssal)' : 'var(--thermocline)',
                fontFamily: 'var(--font-ui)',
                fontWeight: 600,
                fontSize: 13,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                cursor: canProceed() && !submitting ? 'pointer' : 'default',
                transition: 'all 0.2s var(--ease-depth)',
                boxShadow: canProceed() && !submitting ? '0 0 20px rgba(61,214,163,0.25)' : 'none',
              }}
            >
              {currentStep === 'welcome' ? 'Begin Descent' : currentStep === 'layer3' ? (submitting ? 'Recording…' : 'Submit') : 'Continue →'}
            </button>
          </div>
        )}

        {/* Depth marker */}
        {currentStep !== 'welcome' && currentStep !== 'thanks' && (
          <div style={{ marginTop: 20, textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--thermocline)', letterSpacing: '0.1em' }}>
            {step} / 7
          </div>
        )}
      </div>
    </div>
  )
}

const wrap = {
  minHeight: '100vh',
  background: 'var(--pelagic)',
  display: 'flex',
  justifyContent: 'center',
  paddingTop: '3rem',
  paddingBottom: '5rem',
}

const card = {
  width: '100%',
  maxWidth: 580,
  padding: '2rem 2.5rem',
}
