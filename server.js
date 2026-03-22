/**
 * AI Complaint Portal — Backend Server
 * Powered by Google Gemini (Free Tier)
 */
require('dotenv').config()

const express    = require('express')
const cors       = require('cors')
const helmet     = require('helmet')
const rateLimit  = require('express-rate-limit')

const complaintsRouter = require('./routes/complaints')
const chatRouter       = require('./routes/chat')

const app = express()

// ── Security ─────────────────────────────────────────────────────
app.use(helmet())
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    'http://127.0.0.1:5500',   // Live Server
    'http://localhost:5500',
    'null',                    // file:// protocol
  ],
  credentials: true,
}))
app.use(express.json({ limit: '10kb' }))

// ── Rate limiting ─────────────────────────────────────────────────
app.use('/api/', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests. Try again in 15 minutes.' },
}))

// ── Routes ────────────────────────────────────────────────────────
app.use('/api/complaints', complaintsRouter)
app.use('/api/chat',       chatRouter)

// ── Health check ──────────────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({
  status:    'ok',
  timestamp: new Date().toISOString(),
  version:   '2.0.0',
  ai:        process.env.GEMINI_API_KEY ? 'Gemini connected' : '⚠️  Missing GEMINI_API_KEY',
  provider:  'Google Gemini (Free Tier)',
}))

// ── 404 ───────────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ error: 'Route not found.' }))

// ── Error handler ─────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('[ERROR]', err.message)
  res.status(500).json({ error: 'Internal server error.' })
})

// ── Start ─────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`\n🚀  AI Complaint Portal API  v2.0  (Gemini)`)
  console.log(`    ► http://localhost:${PORT}/api/health`)
  console.log(`    ► AI: ${process.env.GEMINI_API_KEY ? '✅ Gemini API connected' : '❌ Set GEMINI_API_KEY in .env'}\n`)
})

module.exports = app
