'use strict'
const express = require('express')
const db = require('../db/database')

const router = express.Router()

function rowToAlert(r) {
  return { id: r.id, kind: r.kind, title: r.title, body: r.body, time: r.time, read: r.read === 1 }
}

// GET /api/alerts
router.get('/', (_req, res) => {
  const rows = db.prepare('SELECT * FROM alerts ORDER BY rowid ASC').all()
  res.json(rows.map(rowToAlert))
})

// PATCH /api/alerts/:id — tandai baca
router.patch('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM alerts WHERE id = ?').get(req.params.id)
  if (!row) return res.status(404).json({ error: 'Alert tidak ditemukan' })
  const read = req.body.read === false ? 0 : 1
  db.prepare('UPDATE alerts SET read = ? WHERE id = ?').run(read, req.params.id)
  const updated = db.prepare('SELECT * FROM alerts WHERE id = ?').get(req.params.id)
  res.json(rowToAlert(updated))
})

// PATCH /api/alerts — tandai semua baca
router.patch('/', (_req, res) => {
  db.prepare('UPDATE alerts SET read = 1').run()
  const rows = db.prepare('SELECT * FROM alerts ORDER BY rowid ASC').all()
  res.json(rows.map(rowToAlert))
})

// POST /api/alerts — buat alert baru (opsional, untuk admin)
router.post('/', (req, res) => {
  const { id, kind, title, body, time } = req.body
  if (!kind || !title || !body) return res.status(400).json({ error: 'kind, title, dan body wajib diisi' })
  const alertId = id || `a${Date.now()}`
  db.prepare('INSERT INTO alerts (id,kind,title,body,time,read) VALUES (?,?,?,?,?,0)')
    .run(alertId, kind, title, body, time || 'Baru saja')
  const created = db.prepare('SELECT * FROM alerts WHERE id = ?').get(alertId)
  res.status(201).json(rowToAlert(created))
})

module.exports = router
