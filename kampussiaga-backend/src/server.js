'use strict'
require('dotenv').config()
const express = require('express')
const cors = require('cors')
const path = require('path')
const fs = require('fs')
const db = require('./db/database')
const { seedDatabase } = require('./db/seed')

const app = express()
const PORT = process.env.PORT || 3001
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173'
const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || './uploads')

// Pastikan folder uploads ada
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true })

// Auto-seed jika tabel alerts kosong (startup pertama kali)
const alertCount = db.prepare('SELECT COUNT(*) AS cnt FROM alerts').get()
if (alertCount.cnt === 0) {
  seedDatabase(db)
  console.log('Database kosong terdeteksi — auto-seed data awal selesai.')
}

// Middleware
app.use(cors({ origin: FRONTEND_URL, credentials: true }))
app.use(express.json())
app.use('/uploads', express.static(UPLOAD_DIR))

// Routes
app.use('/api/auth', require('./routes/auth'))
app.use('/api/reports',    require('./routes/reports'))
app.use('/api/alerts',     require('./routes/alerts'))
app.use('/api/contacts',   require('./routes/contacts'))
app.use('/api/settings',   require('./routes/settings'))
app.use('/api/safe',       require('./routes/safe'))
app.use('/api/locations',  require('./routes/master').locationsRouter)
app.use('/api/conditions', require('./routes/master').conditionsRouter)
app.use('/api/directory',  require('./routes/master').directoryRouter)
app.use('/api/guides',     require('./routes/master').guidesRouter)

// Reset prototipe ke data awal
app.post('/api/reset', (_req, res) => {
  seedDatabase(db)
  res.json({ success: true })
})

// Health check
app.get('/api/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }))

// 404 fallback
app.use((_req, res) => res.status(404).json({ error: 'Endpoint tidak ditemukan' }))

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: err.message || 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`KampusSiaga Backend berjalan di http://localhost:${PORT}`)
})
