/**
 * /api/chat — Gemini-powered conversational endpoint
 */
const express = require('express')
const router  = express.Router()
const AI      = require('../services/aiService')
const { validateChat } = require('../middleware/validate')

router.post('/', validateChat, async (req, res) => {
  try {
    const { message, history = [], language = 'en' } = req.body

    // Keep last 20 turns, sanitize content
    const safeHistory = (Array.isArray(history) ? history.slice(-20) : []).map(m => ({
      role:    m.role === 'user' ? 'user' : 'assistant',
      content: String(m.content || '').slice(0, 2000),
    }))

    const result = await AI.chat(message, safeHistory, language)

    if (result.complaintData) {
      const year = new Date().getFullYear()
      const id   = `CMP-${year}-${Math.floor(Math.random() * 9000 + 1000)}`
      result.complaintData.id     = id
      result.complaintData.status = 'Pending'
      result.complaintId          = id
    }

    res.json({
      success:       true,
      reply:         result.reply,
      complaintData: result.complaintData || null,
      complaintId:   result.complaintId   || null,
    })
  } catch (err) {
    console.error('[POST /chat]', err.message)
    if (err.message?.includes('API_KEY') || err.message?.includes('API key'))
      return res.status(401).json({ error: 'Invalid or missing GEMINI_API_KEY in .env' })
    if (err.message?.includes('quota') || err.message?.includes('RESOURCE_EXHAUSTED'))
      return res.status(429).json({ error: 'Gemini free tier quota reached. Try again in a minute.' })
    res.status(500).json({ error: 'AI service unavailable. Please try again.' })
  }
})

module.exports = router
