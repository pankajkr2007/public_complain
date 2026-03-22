// ── API Service ── all calls go through the backend (Gemini-powered)
const BASE = import.meta.env.VITE_API_URL || '/api'

async function request(endpoint, options = {}) {
  const res = await fetch(`${BASE}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }))
    throw new Error(err.error || `Request failed: ${res.status}`)
  }
  return res.json()
}

export const apiService = {
  health:        ()                     => request('/health'),
  chat:          (msg, hist, lang)      => request('/chat', { method: 'POST', body: { message: msg, history: hist, language: lang } }),
  fileComplaint: (data)                 => request('/complaints', { method: 'POST', body: data }),
  getComplaint:  (id)                   => request(`/complaints/${id}`),
  getComplaints: (filters = {})         => {
    const q = new URLSearchParams(Object.entries(filters).filter(([, v]) => v && v !== 'All'))
    return request(`/complaints${q.toString() ? '?' + q : ''}`)
  },
  updateStatus:  (id, status, note = '') => request(`/complaints/${id}/status`, { method: 'PATCH', body: { status, note } }),
  generateFIR:   (id)                   => request(`/complaints/${id}/fir`, { method: 'POST' }),
}

// ── Constants ─────────────────────────────────────────────────────
export const DEPARTMENTS = {
  'Theft':             'Property Crimes Division',
  'Cybercrime':        'Cyber Cell',
  'Harassment':        'Women & Child Protection Cell',
  'Fraud':             'Economic Offenses Wing',
  'Missing Person':    'Missing Persons Bureau',
  'Accident':          'Traffic Police',
  'Domestic Violence': 'Family Welfare Unit',
  'Other':             'General Crimes Division',
}

export const COMPLAINT_TYPES = Object.keys(DEPARTMENTS)

export const SEVERITY_CFG = {
  High:   { text: 'text-red-400',     bg: 'bg-red-500/10',     border: 'border-red-500/30',     dot: 'bg-red-400'     },
  Medium: { text: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/30',   dot: 'bg-amber-400'   },
  Low:    { text: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', dot: 'bg-emerald-400' },
}

export const STATUS_CFG = {
  'Pending':             { text: 'text-amber-300',   bg: 'bg-amber-500/10',   border: 'border-amber-500/25',   icon: '⏳' },
  'In Progress':         { text: 'text-blue-300',    bg: 'bg-blue-500/10',    border: 'border-blue-500/25',    icon: '🔍' },
  'Under Investigation': { text: 'text-purple-300',  bg: 'bg-purple-500/10',  border: 'border-purple-500/25',  icon: '🔎' },
  'Resolved':            { text: 'text-emerald-300', bg: 'bg-emerald-500/10', border: 'border-emerald-500/25', icon: '✅' },
  'Closed':              { text: 'text-slate-400',   bg: 'bg-slate-500/10',   border: 'border-slate-500/25',   icon: '🔒' },
}

export const LANGUAGES = {
  en: { label: 'English', flag: '🇬🇧', native: 'English', code: 'en-IN' },
  hi: { label: 'Hindi',   flag: '🇮🇳', native: 'हिंदी',   code: 'hi-IN' },
  te: { label: 'Telugu',  flag: '🔵',  native: 'తెలుగు',  code: 'te-IN' },
}

// ── Mock data shown when backend is offline ───────────────────────
export const MOCK_COMPLAINTS = [
  { id: 'CMP-2024-1847', type: 'Cybercrime',     severity: 'High',   status: 'Pending',     date: '2024-01-15', description: 'Online banking fraud — ₹45,000 stolen via fake TRAI call',             location: 'Kurnool, AP',  userName: 'Ravi Kumar',    department: 'Cyber Cell',                    confidence: 94, language: 'en' },
  { id: 'CMP-2024-2391', type: 'Theft',          severity: 'Medium', status: 'In Progress', date: '2024-01-14', description: 'Mobile phone snatched by bike-borne thief near central bus stand',      location: 'Nandyal, AP',  userName: 'Priya Reddy',   department: 'Property Crimes Division',      confidence: 88, language: 'en' },
  { id: 'CMP-2024-3012', type: 'Harassment',     severity: 'High',   status: 'Resolved',    date: '2024-01-13', description: 'Workplace harassment and repeated threats by supervisor over 3 months', location: 'Adoni, AP',    userName: 'Lakshmi Devi',  department: 'Women & Child Protection Cell', confidence: 91, language: 'te' },
  { id: 'CMP-2024-3874', type: 'Fraud',          severity: 'Medium', status: 'Pending',     date: '2024-01-12', description: 'Fake job offer scam — lost ₹12,000 via UPI to fraudulent agency',       location: 'Kurnool, AP',  userName: 'Suresh Babu',   department: 'Economic Offenses Wing',        confidence: 86, language: 'hi' },
  { id: 'CMP-2024-4521', type: 'Missing Person', severity: 'High',   status: 'In Progress', date: '2024-01-11', description: '14-year-old student missing since morning near government school',       location: 'Dhone, AP',    userName: 'Ramaiah Naidu', department: 'Missing Persons Bureau',        confidence: 97, language: 'te' },
  { id: 'CMP-2024-5103', type: 'Accident',       severity: 'Medium', status: 'Resolved',    date: '2024-01-10', description: 'Two-vehicle collision on NH-44 near Kurnool bypass, one person injured', location: 'NH-44, AP',    userName: 'Venkat Rao',    department: 'Traffic Police',                confidence: 89, language: 'en' },
]

export const WELCOME_MESSAGES = {
  en: `Hello! I'm your AI Complaint Assistant for Andhra Pradesh Police 🛡️\n\nPowered by Google Gemini AI. Describe your complaint in English, Hindi, or Telugu — voice or text. I'll handle classification, department routing, and FIR draft generation.\n\nWhat would you like to report today?`,
  hi: `नमस्ते! मैं आंध्र प्रदेश पुलिस का AI शिकायत सहायक हूँ 🛡️\n\nGoogle Gemini AI द्वारा संचालित। हिंदी, अंग्रेजी, या तेलुगु में शिकायत बताएं।\n\nआज क्या शिकायत दर्ज करना चाहते हैं?`,
  te: `నమస్కారం! నేను ఆంధ్రప్రదేశ్ పోలీసు AI ఫిర్యాదు సహాయకుడిని 🛡️\n\nGoogle Gemini AI ద్వారా నడపబడుతోంది. తెలుగు, హిందీ, లేదా ఇంగ్లీష్‌లో ఫిర్యాదు వివరించండి.\n\nఈరోజు ఏమి నివేదించాలనుకుంటున్నారు?`,
}

// ── Helpers ───────────────────────────────────────────────────────
export function parseComplaintData(text) {
  const m = text.match(/<COMPLAINT_DATA>([\s\S]*?)<\/COMPLAINT_DATA>/)
  if (m) { try { return JSON.parse(m[1].trim()) } catch {} }
  return null
}

export function cleanAIResponse(text) {
  return text.replace(/<COMPLAINT_DATA>[\s\S]*?<\/COMPLAINT_DATA>/g, '').trim()
}

export function generateLocalId() {
  return `CMP-${new Date().getFullYear()}-${Math.floor(Math.random() * 9000 + 1000)}`
}

export function tstamp() {
  return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

export function downloadFIR(data) {
  const dept    = DEPARTMENTS[data.type] || 'General Crimes Division'
  const langLbl = { en: 'English', hi: 'हिंदी', te: 'తెలుగు' }[data.originalLanguage || data.language] || 'English'
  const bar56   = '═'.repeat(56)
  const bar40   = '─'.repeat(40)
  const lines = [
    'FIRST INFORMATION REPORT (AI-GENERATED DRAFT)',
    bar56, '',
    `Complaint ID     : ${data.id}`,
    `Date Filed       : ${new Date().toLocaleDateString('en-IN', { dateStyle: 'long' })}`,
    `Time Filed       : ${new Date().toLocaleTimeString('en-IN')}`,
    '', 'SECTION 1 — COMPLAINT DETAILS', bar40,
    `Type             : ${data.type}`,
    `Department       : ${dept}`,
    `Severity         : ${data.severity}`,
    `Sentiment        : ${data.sentiment || '—'}`,
    `Filing Language  : ${langLbl}`,
    '', 'SECTION 2 — INCIDENT INFORMATION', bar40,
    `Date of Incident : ${data.date     || 'Not specified'}`,
    `Time of Incident : ${data.time     || 'Not specified'}`,
    `Location         : ${data.location || 'Not specified'}`,
    '', 'SECTION 3 — DESCRIPTION', bar40,
    data.description || '—',
    '', 'SECTION 4 — AI ANALYSIS (Google Gemini)', bar40,
    `Classification Confidence : ${data.confidence || '—'}%`,
    '', 'SECTION 5 — STATUS', bar40,
    'Current Status   : Pending Investigation',
    `Assigned Dept    : ${dept}`,
    '', bar56,
    'IMPORTANT: AI-generated draft. Visit nearest police station for official FIR.',
    'Emergency:  100 (Police)  |  112 (National)  |  1091 (Women)  |  1930 (Cyber)',
    bar56,
  ]
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
  const url  = URL.createObjectURL(blob)
  Object.assign(document.createElement('a'), { href: url, download: `FIR_DRAFT_${data.id}.txt` }).click()
  URL.revokeObjectURL(url)
}
