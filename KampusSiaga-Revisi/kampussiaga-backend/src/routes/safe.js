'use strict'
const express = require('express')
const db = require('../db/database')

const router = express.Router()

// POST /api/safe — konfirmasi pengguna aman
router.post('/', (_req, res) => {
  const safeAt = new Date().toISOString()
  db.prepare("UPDATE settings SET safe_at = ? WHERE id = 'user'").run(safeAt)
  res.json({ safeAt })
})

// GET /api/safe — cek status aman terakhir
router.get('/', (_req, res) => {
  const row = db.prepare("SELECT safe_at FROM settings WHERE id = 'user'").get()
  res.json({ safeAt: row?.safe_at || null })
})

module.exports = router
