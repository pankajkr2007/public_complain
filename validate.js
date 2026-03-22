/**
 * Validation & sanitization middleware
 */

function sanitize(str, max = 5000) {
  if (typeof str !== 'string') return ''
  return str.replace(/<[^>]*>/g, '').replace(/[<>]/g, '').trim().slice(0, max)
}

function validateComplaint(req, res, next) {
  const { rawText, language } = req.body
  if (!rawText) return res.status(400).json({ error: 'rawText is required.' })
  const clean = sanitize(rawText)
  if (clean.length < 10) return res.status(400).json({ error: 'Complaint must be at least 10 characters.' })
  if (language && !['en','hi','te'].includes(language))
    return res.status(400).json({ error: 'language must be en, hi, or te.' })
  req.body.rawText  = clean
  req.body.language = language || 'en'
  next()
}

function validateChat(req, res, next) {
  const { message } = req.body
  if (!message) return res.status(400).json({ error: 'message is required.' })
  const clean = sanitize(message, 2000)
  if (!clean) return res.status(400).json({ error: 'Message cannot be empty.' })
  req.body.message = clean
  next()
}

function validateStatus(req, res, next) {
  const VALID = ['Pending','In Progress','Under Investigation','Resolved','Closed']
  if (!VALID.includes(req.body.status))
    return res.status(400).json({ error: `status must be one of: ${VALID.join(', ')}` })
  next()
}

module.exports = { validateComplaint, validateChat, validateStatus, sanitize }
