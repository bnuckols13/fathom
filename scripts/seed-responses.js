import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA = path.join(__dirname, '..', 'data')

function uid() { return crypto.randomUUID().slice(0, 8) }

function rand(min, max) { return min + Math.random() * (max - min) }

function randTriad() {
  // Generate random point biased toward edges/vertices for realistic clustering
  let a = Math.random(), b = Math.random(), c = Math.random()
  // Apply power to create clustering
  const power = 1.5 + Math.random() * 2
  a = Math.pow(a, power)
  b = Math.pow(b, power)
  c = Math.pow(c, power)
  const sum = a + b + c
  return [a / sum, b / sum, c / sum]
}

function randClusteredTriad(center, spread = 0.15) {
  let [a, b, c] = center.map(v => Math.max(0.01, v + (Math.random() - 0.5) * spread))
  const sum = a + b + c
  return [a / sum, b / sum, c / sum]
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)] }

const NARRATIVES = [
  "The new reorganization was announced in an email at 6pm on a Friday. Nobody was consulted.",
  "My manager pulled me aside and said they didn't agree with the new policy but couldn't say that publicly.",
  "We had a team offsite where everyone talked about trust and collaboration, then went back to siloed work.",
  "A junior person raised a concern in a meeting and was publicly corrected by a senior leader.",
  "The quarterly results were celebrated, but everyone knew the numbers were achieved by burning people out.",
  "I watched a colleague get promoted for taking credit for our team's work.",
  "There was a moment in a meeting where everyone went quiet after the director's comment. Nobody challenged it.",
  "We lost three key people in a month. Leadership said it was normal attrition.",
  "A pilot project succeeded brilliantly but was quietly shelved because it made the wrong people look bad.",
  "The values on the wall say innovation but every new idea gets stuck in approval committees.",
  "Someone leaked the restructuring plan and suddenly everyone was positioning instead of working.",
  "The CEO's town hall felt like a performance. The Q&A questions were pre-screened.",
  "A cross-functional project actually worked — people were surprised it was even possible here.",
  "The safety incident was handled well operationally but the emotional aftermath was never addressed.",
  "I realized I had been self-censoring in meetings for months without even noticing.",
  "Two departments have been in a cold war for years. Everyone knows but nobody names it.",
  "The new hire asked an obvious question that nobody else dared to ask. Nothing changed.",
  "We celebrate failures in theory but the last person who failed publicly was sidelined.",
  "The merger integration was done to us, not with us.",
  "My skip-level told me to 'just trust the process' when I raised legitimate concerns.",
]

const SHADOW_ADDS = [
  "The real reason people are leaving is the toxic dynamic in the leadership team.",
  "I've been looking for other jobs for three months.",
  "The person who got promoted is sleeping with the VP.",
  "Everyone knows the strategy won't work but nobody will say it to the board.",
  "I don't feel psychologically safe expressing disagreement.",
  "The diversity initiatives are performative. Nothing has actually changed.",
  "I cry in my car before coming into the office some days.",
  "The restructuring is really about one executive's ego, not business needs.",
  "I've stopped caring about the mission statement. It's just marketing.",
  "The 'open door policy' is a joke. The last person who used it was managed out.",
]

const TITLES = [
  "The Silence After",
  "Another Reorganization",
  "The Emperor's New Strategy",
  "Trust Fall (Nobody Catching)",
  "The Meeting After The Meeting",
  "Still Waiting",
  "The Thing We Don't Discuss",
  "Business As Unusual",
  "Groundhog Day",
  "The Departure Lounge",
  "Who We Pretend To Be",
  "The Quiet Exodus",
  "Performance Review Theater",
  "Innovation on Paper Only",
  "The Adults Have Left",
  "Smile and Comply",
]

// Create a pulse
const pulseId = uid()
const pulse = {
  id: pulseId,
  name: 'Organizational Health Pulse — Q1 2026',
  organization: 'Meridian Systems',
  status: 'open',
  facilitatedMode: false,
  createdAt: new Date().toISOString(),
  closedAt: null,
  responseCount: 0,
}

// Generate cluster centers for realistic attractor patterns
const CLUSTERS = [
  { experienceType: [0.15, 0.15, 0.70], stakes: [0.60, 0.10, 0.30], temporal: [0.10, 0.75, 0.15] },  // Liminal, safety-focused, recurring
  { experienceType: [0.70, 0.20, 0.10], stakes: [0.20, 0.50, 0.30], temporal: [0.60, 0.20, 0.20] },  // Institutional, growth-focused, emerging
  { experienceType: [0.20, 0.65, 0.15], stakes: [0.30, 0.20, 0.50], temporal: [0.15, 0.60, 0.25] },  // Relational, belonging, recurring
]

const N = 40
const responses = []

for (let i = 0; i < N; i++) {
  const cluster = CLUSTERS[Math.floor(Math.random() * CLUSTERS.length)]

  const response = {
    id: uid(),
    pulseId,
    submittedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
    mode: Math.random() > 0.3 ? 'distributed' : 'facilitated',
    capture1: {
      narrative: pick(NARRATIVES),
      signification: {
        experienceType: randClusteredTriad(cluster.experienceType),
        stakes: randClusteredTriad(cluster.stakes),
        temporalCharacter: randClusteredTriad(cluster.temporal),
      },
    },
    capture2: {
      narrative: pick(SHADOW_ADDS),
      signification: {
        energySlider: rand(0.4, 0.9),  // Biased toward draining
        saidUnsaidSlider: rand(0.3, 0.95),  // Biased toward unsaid
        affectTriad: randClusteredTriad([0.40, 0.25, 0.35], 0.2),  // Fear-dominant
      },
    },
    capture3: {
      title: pick(TITLES),
      signification: {
        speakability: pick(['corridor', 'corridor', 'unspoken', 'unspoken', 'unspoken', 'open']),  // Biased toward unspoken
        agency: pick(['fear', 'fear', 'unacknowledged_desire', 'unacknowledged_desire', 'knowledge']),
        pattern: pick(['recurring', 'recurring', 'recurring', 'nightmare', 'fairy_tale']),  // Strong recurring signal
      },
    },
  }
  responses.push(response)
}

// Write files
const pulsePath = path.join(DATA, 'pulses', `${pulseId}.json`)
fs.writeFileSync(pulsePath, JSON.stringify({ ...pulse, responseCount: N }, null, 2))

const respDir = path.join(DATA, 'responses', pulseId)
fs.mkdirSync(respDir, { recursive: true })
for (const r of responses) {
  fs.writeFileSync(path.join(respDir, `${r.id}.json`), JSON.stringify(r, null, 2))
}

console.log(`Seeded pulse "${pulse.name}" (${pulseId}) with ${N} responses`)
console.log(`Participant link: http://localhost:5174/p/${pulseId}`)
console.log(`Facilitator: http://localhost:5174`)
