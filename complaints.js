/**
 * /api/complaints — Full CRUD with Gemini AI processing
 */
const express    = require('express')
const router     = express.Router()
const Complaint  = require('../models/complaint')
const AI         = require('../services/aiService')
const { validateComplaint, validateStatus } = require('../middleware/validate')

Complaint.seed()

// POST /api/complaints — file a new complaint
router.post('/', validateComplaint, async (req, res) => {
  try {
    const { rawText, language, userId, userEmail, userName, geoLocation } = req.body

    let aiData = {}
    try {
      aiData = await AI.processComplaint(rawText, language)
    } catch (e) {
      console.warn('[AI classify failed]', e.message)
      aiData = {
        type:        'Other',
        description: rawText,
        severity:    'Medium',
        sentiment:   'Calm',
        confidence:  40,
        department:  'General Crimes Division',
      }
    }

    const complaint = Complaint.create({
      rawText, language, userId, userEmail, userName, geoLocation, ...aiData,
    })

    res.status(201).json({
      success:     true,
      complaintId: complaint.id,
      message:     'Complaint filed successfully.',
      data:        complaint,
    })
  } catch (err) {
    console.error('[POST /complaints]', err)
    res.status(500).json({ error: 'Failed to file complaint.' })
  }
})

// GET /api/complaints — list all (filterable)
router.get('/', (req, res) => {
  try {
    res.json({ success: true, ...Complaint.findAll(req.query) })
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch complaints.' })
  }
})

// GET /api/complaints/:id
router.get('/:id', (req, res) => {
  const c = Complaint.findById(req.params.id)
  if (!c) return res.status(404).json({ error: 'Complaint not found.' })
  res.json({ success: true, data: c })
})

// PATCH /api/complaints/:id/status
router.patch('/:id/status', validateStatus, (req, res) => {
  const c = Complaint.updateStatus(req.params.id, req.body.status, req.body.note)
  if (!c) return res.status(404).json({ error: 'Complaint not found.' })
  res.json({ success: true, data: c, message: `Status updated to ${req.body.status}` })
})

// POST /api/complaints/:id/fir — generate FIR draft via Gemini
router.post('/:id/fir', async (req, res) => {
  try {
    const c = Complaint.findById(req.params.id)
    if (!c) return res.status(404).json({ error: 'Complaint not found.' })
    const firText = await AI.generateFIRDraft(c)
    res.json({ success: true, firText, complaintId: c.id })
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate FIR draft.' })
  }
})

// DELETE /api/complaints/:id
router.delete('/:id', (req, res) => {
  if (!Complaint.remove(req.params.id))
    return res.status(404).json({ error: 'Complaint not found.' })
  res.json({ success: true, message: 'Deleted.' })
})

module.exports = router
