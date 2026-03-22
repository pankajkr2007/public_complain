/**
 * AI Service — Google Gemini API (Free Tier)
 * Replaces Anthropic Claude completely.
 * Model: gemini-1.5-flash (free, fast, multilingual)
 *
 * Get your FREE key → https://aistudio.google.com/app/apikey
 */

const { GoogleGenerativeAI } = require('@google/generative-ai')

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

// gemini-1.5-flash — free tier, supports Hindi/Telugu/English natively
const getModel = () => genAI.getGenerativeModel({
  model: 'gemini-1.5-flash',
  generationConfig: {
    temperature:     0.7,
    topK:            40,
    topP:            0.95,
    maxOutputTokens: 1200,
  },
})

const DEPARTMENTS = {
  'Theft':             'Property Crimes Division',
  'Cybercrime':        'Cyber Cell',
  'Harassment':        'Women & Child Protection Cell',
  'Fraud':             'Economic Offenses Wing',
  'Missing Person':    'Missing Persons Bureau',
  'Accident':          'Traffic Police',
  'Domestic Violence': 'Family Welfare Unit',
  'Other':             'General Crimes Division',
}

const SYSTEM_INSTRUCTION = `You are an intelligent police complaint assistant for Andhra Pradesh, India.
Help citizens file complaints in Hindi, English, or Telugu.

Steps:
1. Greet warmly and ask to describe their complaint
2. Extract: type, date/time, location, description, severity
3. Ask ONE follow-up at a time (max 2 total)
4. When ready, output the JSON block then warm confirmation in user's language

Types: Theft | Cybercrime | Harassment | Fraud | Missing Person | Accident | Domestic Violence | Other

Output EXACTLY when ready:
<COMPLAINT_DATA>
{"type":"...","date":"YYYY-MM-DD or null","time":"HH:MM or null","location":"string or null","description":"clean formal English","severity":"Low|Medium|High","sentiment":"Calm|Distressed|Urgent|Angry","originalLanguage":"en|hi|te","confidence":85}
</COMPLAINT_DATA>

Rules:
- Respond in the SAME language the user writes in
- Be empathetic, professional, concise (2-3 sentences max)
- High severity = violence, missing child, life threat, ongoing crime`

function parseComplaintData(text) {
  const m = text.match(/<COMPLAINT_DATA>([\s\S]*?)<\/COMPLAINT_DATA>/)
  if (m) { try { return JSON.parse(m[1].trim()) } catch {} }
  return null
}

function cleanResponse(text) {
  return text.replace(/<COMPLAINT_DATA>[\s\S]*?<\/COMPLAINT_DATA>/g, '').trim()
}

function toGeminiHistory(history) {
  return history.map(m => ({
    role:  m.role === 'user' ? 'user' : 'model',
    parts: [{ text: String(m.content || '') }],
  }))
}

async function chat(message, history = [], language = 'en') {
  const model = getModel()
  const chatSession = model.startChat({
    history:           toGeminiHistory(history),
    systemInstruction: SYSTEM_INSTRUCTION,
  })
  const result = await chatSession.sendMessage(message)
  const raw    = result.response.text()
  const cd     = parseComplaintData(raw)
  const reply  = cleanResponse(raw)
  return { reply, complaintData: cd }
}

async function processComplaint(rawText, language = 'en') {
  const model  = getModel()
  const prompt = `You are a complaint classification system for Indian police. Analyze this complaint and return ONLY valid JSON — no markdown, no backticks, nothing else.

Complaint (language: ${language}): "${rawText}"

Return JSON exactly:
{
  "type": "Theft|Cybercrime|Harassment|Fraud|Missing Person|Accident|Domestic Violence|Other",
  "date": "YYYY-MM-DD or null",
  "time": "HH:MM or null",
  "location": "string or null",
  "description": "clean formal English description",
  "severity": "Low|Medium|High",
  "sentiment": "Calm|Distressed|Urgent|Angry",
  "originalLanguage": "${language}",
  "confidence": 85
}`

  const result = await model.generateContent(prompt)
  const text   = result.response.text().replace(/```json|```/g, '').trim()
  const data   = JSON.parse(text)
  return { ...data, department: DEPARTMENTS[data.type] || 'General Crimes Division' }
}

async function generateFIRDraft(complaint) {
  const model  = getModel()
  const prompt = `Generate a formal FIR draft for Indian police:

ID: ${complaint.id}, Type: ${complaint.type}, Date: ${complaint.date || 'Unknown'}
Location: ${complaint.location || 'Unknown'}, Severity: ${complaint.severity}
Description: ${complaint.description}

Write a professional FIR in English with: station details (blank), complainant section (blank), incident description, applicable IPC/BNS sections, and action requested. Under 400 words.`

  const result = await model.generateContent(prompt)
  return result.response.text()
}

module.exports = { chat, processComplaint, generateFIRDraft, DEPARTMENTS }
