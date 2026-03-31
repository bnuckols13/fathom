// Layer 1 — Surface mapping (manifest organizational topology)
export const TRIADS = {
  experienceType: {
    label: 'Experience Type',
    vertices: ['Formal / Institutional', 'Informal / Relational', 'Liminal / Betwixt-and-Between'],
    layer: 1,
  },
  stakes: {
    label: 'What Is at Stake',
    vertices: ['Safety / Stability', 'Growth / Change', 'Belonging / Recognition'],
    layer: 1,
  },
  temporalCharacter: {
    label: 'Temporal Character',
    vertices: ['Something New Emerging', 'Something That Keeps Recurring', 'Something That Is Ending'],
    layer: 1,
  },
  // Layer 2 — Affective resonance
  affectTriad: {
    label: 'Dominant Emotional Register',
    vertices: ['Constriction / Fear', 'Loss / Grief', 'Activation / Anger'],
    layer: 2,
  },
}

// Layer 2 — Dyadic sliders
export const SLIDERS = {
  energySlider: {
    label: 'Energy',
    leftPole: 'Energizing',
    rightPole: 'Draining',
    layer: 2,
  },
  saidUnsaidSlider: {
    label: 'Completeness',
    leftPole: 'Fully Said',
    rightPole: 'Unsaid',
    layer: 2,
  },
}

// Layer 3 — Shadow topology signifiers
export const SIGNIFIERS = {
  speakability: {
    label: 'Where could this story be told?',
    options: [
      { value: 'open', label: 'Welcomed openly in a team meeting' },
      { value: 'corridor', label: 'Discussed quietly in a corridor' },
      { value: 'unspoken', label: 'Never spoken aloud at work' },
    ],
    layer: 3,
  },
  agency: {
    label: 'The person in this story is acting most from...',
    options: [
      { value: 'knowledge', label: 'What they know' },
      { value: 'fear', label: 'What they fear' },
      { value: 'unacknowledged_desire', label: 'What they want but cannot acknowledge wanting' },
    ],
    layer: 3,
  },
  pattern: {
    label: 'This story feels most like...',
    options: [
      { value: 'fairy_tale', label: 'Something from a fairy tale' },
      { value: 'nightmare', label: 'Something from a nightmare' },
      { value: 'recurring', label: 'Something that keeps happening in different forms' },
    ],
    layer: 3,
  },
}

// Capture prompts
export const CAPTURES = {
  1: {
    prompt: 'Describe a recent experience at this organization that felt significant to you \u2014 something that seemed to say something true about this place.',
    type: 'textarea',
    label: 'Your Experience',
  },
  2: {
    prompt: 'What would you add to that story if you knew with absolute certainty that no one who could identify you would ever read it?',
    type: 'textarea',
    label: 'What Was Unsaid',
  },
  3: {
    prompt: 'Give this experience a title \u2014 as if it were a chapter in the biography of this organization.',
    type: 'input',
    label: 'The Title',
  },
}

// Interpretation protocol steps
export const INTERPRETATION_STEPS = [
  { key: 'attractorTopography', label: 'Attractor Topography', description: 'Map dominant attractors. What is this organization reliably drawn toward? What does it reliably avoid?' },
  { key: 'basicAssumptions', label: 'Basic Assumption Identification', description: 'Read Layer 2 and 3 distributions for Bionian signatures: Dependency, Fight-Flight, Pairing, Oneness/Me-ness.' },
  { key: 'shadowTopology', label: 'Shadow Topology', description: 'Examine shadow density for defended territories \u2014 topics with high story volume AND high unsaid/unspoken markers.' },
  { key: 'culturalComplex', label: 'Cultural Complex Identification', description: 'Examine longitudinal pulse for persistent attractor patterns recurring across cycles regardless of surface content.' },
  { key: 'cynefinInference', label: 'Cynefin Domain Inference', description: 'Synthesize into domain assessment. Distinguish genuine order from defended order, genuine complexity from defensive complexity.' },
]
