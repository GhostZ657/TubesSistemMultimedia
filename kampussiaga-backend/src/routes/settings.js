'use strict'
const express = require('express')
const db = require('../db/database')

const router = express.Router()

function rowToSettings(r) {
  return {
    name: r.name,
    nim: r.nim || '',
    notif: r.notif === 1,
    preciseLocation: r.precise_location === 1,
    simulateFailure: r.simulate_failure === 1,
    safeAt: r.safe_at || null,
  }
}

// GET /api/settings
router.get('/', (_req, res) => {
  const row = db.prepare("SELECT * FROM settings WHERE id = 'user'").get()
  res.json(rowToSettings(row))
})

// PATCH /api/settings
router.patch('/', (req, res) => {
  const row = db.prepare("SELECT * FROM settings WHERE id = 'user'").get()
  const {
    name = row.name,
    nim = row.nim,
    notif = row.notif,
    preciseLocation = row.precise_location,
    simulateFailure = row.simulate_failure,
  } = req.body

  db.prepare(`
    UPDATE settings SET name=?, nim=?, notif=?, precise_location=?, simulate_failure=? WHERE id='user'
  `).run(
    String(name).slice(0, 40),
    String(nim || '').slice(0, 20),
    notif ? 1 : 0,
    preciseLocation ? 1 : 0,
    simulateFailure ? 1 : 0,
  )

  const updated = db.prepare("SELECT * FROM settings WHERE id = 'user'").get()
  res.json(rowToSettings(updated))
})

module.exports = router
