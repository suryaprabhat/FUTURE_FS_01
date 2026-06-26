const express = require('express');
const router = express.Router();
const db = require('../db');
const authMiddleware = require('../middleware/authMiddleware');

// Public route to submit lead (from landing page contact form)
router.post('/', (req, res) => {
  const { name, email, phone, company, source, value, message } = req.body;

  if (!name || !email) {
    return res.status(400).json({ message: 'Name and email are required fields.' });
  }

  const newLead = db.createLead({
    name,
    email,
    phone,
    company,
    source: source || 'Website Form',
    status: 'New',
    value: Number(value) || 0,
    message
  });

  // Broadcast real-time event to any active CRM admin dashboard
  const io = req.app.get('io');
  if (io) {
    io.emit('new_lead', newLead);
  }

  res.status(201).json(newLead);
});

// Protect all remaining routes below with authentication
router.use(authMiddleware);

// GET /api/leads - List all leads
router.get('/', (req, res) => {
  const leads = db.getLeads();
  res.json(leads);
});

// GET /api/leads/:id - Get a lead details with its notes
router.get('/:id', (req, res) => {
  const lead = db.getLeadById(req.params.id);
  if (!lead) {
    return res.status(404).json({ message: 'Lead not found.' });
  }
  const notes = db.getNotesByLeadId(req.params.id);
  res.json({ ...lead, notes });
});

// PATCH /api/leads/:id - Update lead details or status
router.patch('/:id', (req, res) => {
  const lead = db.getLeadById(req.params.id);
  if (!lead) {
    return res.status(404).json({ message: 'Lead not found.' });
  }

  const updatedLead = db.updateLead(req.params.id, req.body);
  
  // Broadcast update event in case status or details changed
  const io = req.app.get('io');
  if (io) {
    io.emit('update_lead', updatedLead);
  }

  res.json(updatedLead);
});

// DELETE /api/leads/:id - Remove lead and associated notes
router.delete('/:id', (req, res) => {
  const lead = db.getLeadById(req.params.id);
  if (!lead) {
    return res.status(404).json({ message: 'Lead not found.' });
  }

  db.deleteLead(req.params.id);
  
  // Broadcast delete event
  const io = req.app.get('io');
  if (io) {
    io.emit('delete_lead', { id: req.params.id });
  }

  res.json({ success: true, message: 'Lead successfully deleted.' });
});

// GET /api/leads/:id/notes - Get notes for a lead
router.get('/:id/notes', (req, res) => {
  const notes = db.getNotesByLeadId(req.params.id);
  res.json(notes);
});

// POST /api/leads/:id/notes - Add a note to a lead
router.post('/:id/notes', (req, res) => {
  const { content } = req.body;
  if (!content || !content.trim()) {
    return res.status(400).json({ message: 'Note content cannot be empty.' });
  }

  const lead = db.getLeadById(req.params.id);
  if (!lead) {
    return res.status(404).json({ message: 'Lead not found.' });
  }

  const newNote = db.createNote(req.params.id, content);
  
  // Update the lead's updatedAt timestamp
  db.updateLead(req.params.id, {});

  // Broadcast note addition
  const io = req.app.get('io');
  if (io) {
    io.emit('new_note', { leadId: req.params.id, note: newNote });
  }

  res.status(201).json(newNote);
});

module.exports = router;
