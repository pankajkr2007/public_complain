/**
 * Complaint Model — In-memory store (swap for MongoDB/Firestore in production)
 */
const { v4: uuidv4 } = require('uuid')

const store = new Map()

function genId() {
  return `CMP-${new Date().getFullYear()}-${Math.floor(Math.random() * 9000 + 1000)}`
}

function create(data) {
  const id  = genId()
  const now = new Date().toISOString()
  const c = {
    id, uid: uuidv4(),
    userId: data.userId || 'anonymous',
    userName: data.userName || 'Anonymous',
    userEmail: data.userEmail || null,
    rawText: data.rawText || '',
    language: data.language || 'en',
    translatedText: data.translatedText || null,
    type: data.type || 'Other',
    date: data.date || null,
    time: data.time || null,
    location: data.location || null,
    geoLocation: data.geoLocation || null,
    description: data.description || data.rawText || '',
    severity: data.severity || 'Medium',
    sentiment: data.sentiment || 'Calm',
    department: data.department || 'General Crimes Division',
    confidence: data.confidence || 50,
    status: data.status || 'Pending',
    statusHistory: [{ status: data.status || 'Pending', timestamp: now, note: 'Filed' }],
    assignedTo: null,
    attachments: [],
    createdAt: now,
    updatedAt: now,
  }
  store.set(id, c)
  return c
}

function findById(id)  { return store.get(id) || null }

function findAll(f = {}) {
  let rows = Array.from(store.values())
  if (f.type     && f.type     !== 'All') rows = rows.filter(c => c.type     === f.type)
  if (f.severity && f.severity !== 'All') rows = rows.filter(c => c.severity === f.severity)
  if (f.status   && f.status   !== 'All') rows = rows.filter(c => c.status   === f.status)
  if (f.userId)                           rows = rows.filter(c => c.userId   === f.userId)

  rows.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  const limit  = parseInt(f.limit)  || 50
  const offset = parseInt(f.offset) || 0

  return {
    data: rows.slice(offset, offset + limit),
    total: rows.length,
    stats: {
      total:    store.size,
      pending:  Array.from(store.values()).filter(c => c.status === 'Pending').length,
      progress: Array.from(store.values()).filter(c => c.status === 'In Progress').length,
      resolved: Array.from(store.values()).filter(c => c.status === 'Resolved').length,
      high:     Array.from(store.values()).filter(c => c.severity === 'High').length,
    },
  }
}

function updateStatus(id, status, note = '') {
  const c = store.get(id)
  if (!c) return null
  c.status = status
  c.updatedAt = new Date().toISOString()
  c.statusHistory.push({ status, timestamp: c.updatedAt, note })
  store.set(id, c)
  return c
}

function remove(id) { return store.delete(id) }

// ── Seed 6 demo complaints ────────────────────────────────────────
function seed() {
  if (store.size > 0) return
  const samples = [
    { language:'en', type:'Cybercrime',     severity:'High',   status:'Pending',     date:'2024-01-15', description:'Online banking fraud — ₹45,000 stolen via fake TRAI call',          location:'Kurnool, AP',  userName:'Ravi Kumar',    department:'Cyber Cell',                    confidence:94, sentiment:'Distressed' },
    { language:'en', type:'Theft',          severity:'Medium', status:'In Progress', date:'2024-01-14', description:'Mobile phone snatched by bike-borne thief near central bus stand',   location:'Nandyal, AP',  userName:'Priya Reddy',   department:'Property Crimes Division',      confidence:88, sentiment:'Calm'       },
    { language:'te', type:'Harassment',     severity:'High',   status:'Resolved',    date:'2024-01-13', description:'Workplace harassment and repeated threats by supervisor',             location:'Adoni, AP',    userName:'Lakshmi Devi',  department:'Women & Child Protection Cell', confidence:91, sentiment:'Urgent'     },
    { language:'hi', type:'Fraud',          severity:'Medium', status:'Pending',     date:'2024-01-12', description:'Fake job offer scam — lost ₹12,000 via UPI to fraudulent agency',    location:'Kurnool, AP',  userName:'Suresh Babu',   department:'Economic Offenses Wing',        confidence:86, sentiment:'Angry'      },
    { language:'te', type:'Missing Person', severity:'High',   status:'In Progress', date:'2024-01-11', description:'14-year-old student missing since morning near government school',    location:'Dhone, AP',    userName:'Ramaiah Naidu', department:'Missing Persons Bureau',        confidence:97, sentiment:'Urgent'     },
    { language:'en', type:'Accident',       severity:'Medium', status:'Resolved',    date:'2024-01-10', description:'Two-vehicle collision on NH-44 near Kurnool bypass, one injured',    location:'NH-44, AP',    userName:'Venkat Rao',    department:'Traffic Police',                confidence:89, sentiment:'Calm'       },
  ]
  samples.forEach(s => create(s))
}

module.exports = { create, findById, findAll, updateStatus, remove, seed }
