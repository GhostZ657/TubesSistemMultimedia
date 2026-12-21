'use strict'
const express = require('express')
const db = require('../db/database')

const router = express.Router()

// GET /api/contacts
router.get('/', (_req, res) => {
  const rows = db.prepare('SELECT * FROM contacts ORDER BY rowid ASC').all()
  res.json(rows)
})

// POST /api/contacts
router.post('/', (req, res) => {
  const { name, relation, phone } = req.body
  if (!name || !phone) return res.status(400).json({ error: 'name dan phone wajib diisi' })
  const id = `c${Date.now()}`
  db.prepare('INSERT INTO contacts (id,name,relation,phone) VALUES (?,?,?,?)')
    .run(id, name.trim(), (relation || 'Kontak darurat').trim(), phone.trim())
  const created = db.prepare('SELECT * FROM contacts WHERE id = ?').get(id)
  res.status(201).json(created)
})

// DELETE /api/contacts/:id
router.delete('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM contacts WHERE id = ?').get(req.params.id)
  if (!row) return res.status(404).json({ error: 'Kontak tidak ditemukan' })
  db.prepare('DELETE FROM contacts WHERE id = ?').run(req.params.id)
  res.json({ success: true, id: req.params.id })
})

module.exports = router
