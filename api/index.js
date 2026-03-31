import express from 'express'
import cors from 'cors'
import crypto from 'crypto'
import { createClient } from '@supabase/supabase-js'

const app = express()
app.use(cors())
app.use(express.json())

function getSupabase() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
  return createClient(url, key)
}

function uid() { return crypto.randomUUID().slice(0, 8) }

function mapPulse(row) {
  return {
    id: row.id,
    name: row.name,
    organization: row.organization,
    status: row.status,
    facilitatedMode: row.facilitated_mode,
    createdAt: row.created_at,
    closedAt: row.closed_at,
    responseCount: row.response_count,
  }
}

function mapResponse(row) {
  return {
    id: row.id,
    pulseId: row.pulse_id,
    submittedAt: row.submitted_at,
    mode: row.mode,
    capture1: row.capture1,
    capture2: row.capture2,
    capture3: row.capture3,
  }
}

// --- Pulse Routes ---

app.get('/api/pulses', async (req, res) => {
  try {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from('pulses')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    res.json(data.map(mapPulse))
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

app.post('/api/pulses', async (req, res) => {
  try {
    const { name, organization, facilitatedMode } = req.body
    if (!name) return res.status(400).json({ error: 'name is required' })
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from('pulses')
      .insert({
        id: uid(),
        name,
        organization: organization || '',
        status: 'open',
        facilitated_mode: !!facilitatedMode,
      })
      .select()
      .single()
    if (error) throw error
    res.json(mapPulse(data))
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

app.get('/api/pulses/:id', async (req, res) => {
  try {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from('pulses')
      .select('*')
      .eq('id', req.params.id)
      .single()
    if (error || !data) return res.status(404).json({ error: 'pulse not found' })
    res.json(mapPulse(data))
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

app.patch('/api/pulses/:id', async (req, res) => {
  try {
    const supabase = getSupabase()
    const updates = {}
    if (req.body.name !== undefined)            updates.name = req.body.name
    if (req.body.organization !== undefined)    updates.organization = req.body.organization
    if (req.body.status !== undefined)          updates.status = req.body.status
    if (req.body.facilitatedMode !== undefined) updates.facilitated_mode = req.body.facilitatedMode
    if (req.body.status === 'closed')           updates.closed_at = new Date().toISOString()

    const { data, error } = await supabase
      .from('pulses')
      .update(updates)
      .eq('id', req.params.id)
      .select()
      .single()
    if (error || !data) return res.status(404).json({ error: 'pulse not found' })
    res.json(mapPulse(data))
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// --- Response Routes ---

app.get('/api/pulses/:id/responses', async (req, res) => {
  try {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from('responses')
      .select('id, pulse_id, submitted_at, mode, capture3')
      .eq('pulse_id', req.params.id)
      .order('submitted_at', { ascending: false })
    if (error) throw error
    res.json(data.map(r => ({
      id: r.id,
      pulseId: r.pulse_id,
      submittedAt: r.submitted_at,
      mode: r.mode,
      title: r.capture3?.title || '(untitled)',
    })))
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

app.get('/api/pulses/:id/responses/:rid', async (req, res) => {
  try {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from('responses')
      .select('*')
      .eq('id', req.params.rid)
      .eq('pulse_id', req.params.id)
      .single()
    if (error || !data) return res.status(404).json({ error: 'response not found' })
    res.json(mapResponse(data))
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

app.post('/api/pulses/:id/responses', async (req, res) => {
  try {
    const supabase = getSupabase()

    // Check pulse is open
    const { data: pulse, error: pulseErr } = await supabase
      .from('pulses')
      .select('id, status, response_count')
      .eq('id', req.params.id)
      .single()
    if (pulseErr || !pulse) return res.status(404).json({ error: 'pulse not found' })
    if (pulse.status !== 'open') return res.status(400).json({ error: 'pulse is not open' })

    const { data: response, error: respErr } = await supabase
      .from('responses')
      .insert({
        id: uid(),
        pulse_id: req.params.id,
        mode: req.body.mode || 'distributed',
        capture1: req.body.capture1 || null,
        capture2: req.body.capture2 || null,
        capture3: req.body.capture3 || null,
      })
      .select('id')
      .single()
    if (respErr) throw respErr

    // Increment response count
    await supabase
      .from('pulses')
      .update({ response_count: pulse.response_count + 1 })
      .eq('id', req.params.id)

    res.json({ id: response.id })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// --- Aggregate Route ---

app.get('/api/pulses/:id/aggregate', async (req, res) => {
  try {
    const supabase = getSupabase()
    const { data: rows, error } = await supabase
      .from('responses')
      .select('capture1, capture2, capture3')
      .eq('pulse_id', req.params.id)
    if (error) throw error

    const V = { A: [100, 13.4], B: [10, 170], C: [190, 170] }
    function baryTo2D(coords) {
      if (!coords || coords.length !== 3) return null
      const [a, b, c] = coords
      return [a * V.A[0] + b * V.B[0] + c * V.C[0], a * V.A[1] + b * V.B[1] + c * V.C[1]]
    }

    const triads = { experienceType: [], stakes: [], temporalCharacter: [], affectTriad: [] }
    const sliders = { energySlider: [], saidUnsaidSlider: [] }
    const signifiers = {
      speakability: { open: 0, corridor: 0, unspoken: 0 },
      agency: { knowledge: 0, fear: 0, unacknowledged_desire: 0 },
      pattern: { fairy_tale: 0, nightmare: 0, recurring: 0 },
    }

    for (const r of rows) {
      if (r.capture1?.signification) {
        for (const key of ['experienceType', 'stakes', 'temporalCharacter']) {
          const pt = baryTo2D(r.capture1.signification[key])
          if (pt) triads[key].push(pt)
        }
      }
      if (r.capture2?.signification) {
        const pt = baryTo2D(r.capture2.signification.affectTriad)
        if (pt) triads.affectTriad.push(pt)
        if (r.capture2.signification.energySlider != null) sliders.energySlider.push(r.capture2.signification.energySlider)
        if (r.capture2.signification.saidUnsaidSlider != null) sliders.saidUnsaidSlider.push(r.capture2.signification.saidUnsaidSlider)
      }
      if (r.capture3?.signification) {
        for (const key of ['speakability', 'agency', 'pattern']) {
          const val = r.capture3.signification[key]
          if (val && signifiers[key][val] !== undefined) signifiers[key][val]++
        }
      }
    }

    const shadowData = rows.map(r => ({
      saidUnsaid: r.capture2?.signification?.saidUnsaidSlider,
      speakability: r.capture3?.signification?.speakability,
      energy: r.capture2?.signification?.energySlider,
    })).filter(d => d.saidUnsaid != null && d.speakability)

    res.json({ triads, sliders, signifiers, shadowData, totalResponses: rows.length })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// --- Interpretation Routes ---

app.get('/api/pulses/:id/interpretation', async (req, res) => {
  try {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from('interpretations')
      .select('*')
      .eq('pulse_id', req.params.id)
      .single()

    if (error || !data) {
      return res.json({
        pulseId: req.params.id,
        lastSavedAt: null,
        steps: {
          attractorTopography: { notes: '', status: 'not_started' },
          basicAssumptions:    { notes: '', status: 'not_started' },
          shadowTopology:      { notes: '', status: 'not_started' },
          culturalComplex:     { notes: '', status: 'not_started' },
          cynefinInference:    { notes: '', status: 'not_started' },
        },
        synthesis: '',
      })
    }

    res.json({
      pulseId: data.pulse_id,
      lastSavedAt: data.last_saved_at,
      steps: data.steps,
      synthesis: data.synthesis,
    })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

app.post('/api/pulses/:id/interpretation', async (req, res) => {
  try {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from('interpretations')
      .upsert({
        pulse_id: req.params.id,
        last_saved_at: new Date().toISOString(),
        steps: req.body.steps,
        synthesis: req.body.synthesis || '',
      })
      .select()
      .single()
    if (error) throw error
    res.json({
      pulseId: data.pulse_id,
      lastSavedAt: data.last_saved_at,
      steps: data.steps,
      synthesis: data.synthesis,
    })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

export default app
