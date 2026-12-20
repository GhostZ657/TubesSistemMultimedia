'use strict'
const express = require('express')
const path = require('path')
const crypto = require('crypto')
const multer = require('multer')
const db = require('../db/database')
const { requireAuth, requireAdmin } = require('../middleware/auth')
const {
  processUploadedMedia,
  cleanupUploadedFiles,
  deleteReportMedia,
} = require('../utils/mediaCompressor')

const router = express.Router()
const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || './uploads')

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.bin'
    cb(null, `${Date.now()}-${crypto.randomUUID()}${ext}`)
  },
})

const allowedPrefix = /^(image|audio|video)\//
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (allowedPrefix.test(file.mimetype)) return cb(null, true)
    cb(new Error(`Format berkas tidak didukung (${file.mimetype})`))
  },
})

const uploadMediaFields = upload.fields([
  { name: 'photo', maxCount: 1 },
  { name: 'audio', maxCount: 1 },
  { name: 'video', maxCount: 1 },
])

function handleMediaUpload(req, res, next) {
  uploadMediaFields(req, res, (err) => {
    if (!err) return next()
    if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: 'Ukuran file terlalu besar (maksimal 50 MB per media).' })
    }
    return res.status(400).json({ error: err.message || 'Gagal memproses lampiran media.' })
  })
}

function safeJsonParse(str, fallback) {
  if (!str) return fallback
  if (typeof str === 'object') return str
  try {
    return JSON.parse(str)
  } catch {
    return fallback
  }
}

function rowToReport(r) {
  return {
    id: r.id,
    createdAt: r.created_at,
    createdBy: r.created_by || 'user',
    locationId: r.location_id,
    geo: r.geo_lat != null ? {
      lat: r.geo_lat, lng: r.geo_lng,
      accuracy: r.geo_accuracy, address: r.geo_address || ''
    } : null,
    locationNote: r.location_note || '',
    locationMode: r.location_mode || 'manual',
    victim: r.victim,
    condition: r.condition,
    notes: r.notes || '',
    photoName: r.photo_name || '',
    audioName: r.audio_name || '',
    audioDuration: Number(r.audio_duration) || 0,
    videoName: r.video_name || '',
    videoDuration: Number(r.video_duration) || 0,
    mediaMeta: safeJsonParse(r.media_meta, {}),
    status: r.status,
    stage: r.stage,
  }
}

function nextId() {
  const y = new Date().getFullYear()
  const last = db.prepare(`
    SELECT id FROM reports WHERE id LIKE ? ORDER BY id DESC LIMIT 1
  `).get(`KS-${y}-%`)
  const n = last ? (parseInt(last.id.split('-')[2], 10) || 0) + 1 : 1
  return `KS-${y}-${String(n).padStart(3, '0')}`
}

// GET /api/reports — admin: semua laporan | user: hanya laporan miliknya
router.get('/', requireAuth, (req, res) => {
  const rows = req.user.role === 'admin'
    ? db.prepare('SELECT * FROM reports ORDER BY created_at DESC').all()
    : db.prepare('SELECT * FROM reports WHERE created_by = ? ORDER BY created_at DESC').all(req.user.username)
  res.json(rows.map(rowToReport))
})

// GET /api/reports/:id — detail laporan
router.get('/:id', requireAuth, (req, res) => {
  const row = db.prepare('SELECT * FROM reports WHERE id = ?').get(req.params.id)
  if (!row) return res.status(404).json({ error: 'Laporan tidak ditemukan' })
  if (req.user.role !== 'admin' && (row.created_by || 'user') !== req.user.username) {
    return res.status(403).json({ error: 'Akses ditolak' })
  }
  res.json(rowToReport(row))
})

// POST /api/reports — buat laporan baru
router.post('/', requireAuth, handleMediaUpload, async (req, res) => {
  try {
    const body = req.body
    const condition = body.condition
    if (!condition) {
      cleanupUploadedFiles(req.files)
      return res.status(400).json({ error: 'Field condition wajib diisi' })
    }

    const locationId = body.locationId || 'gedung-a-l2'
    const victim = body.victim || 'other'
    const geo = body.geo ? safeJsonParse(body.geo, null) : null

    const dup = db.prepare(`
      SELECT * FROM reports WHERE status != 'selesai' AND condition = ? AND location_id = ?
    `).get(condition, geo ? 'GPS' : locationId)

    if (dup) {
      cleanupUploadedFiles(req.files)
      return res.status(409).json({ error: 'Laporan duplikat', existing: rowToReport(dup) })
    }

    const id = nextId()
    const clientMediaMeta = safeJsonParse(body.clientMediaMeta, {})
    const processed = await processUploadedMedia(req.files, UPLOAD_DIR, clientMediaMeta)

    const photoName = processed.photoName || body.photoName || ''
    const audioName = processed.audioName || body.audioName || ''
    const videoName = processed.videoName || body.videoName || ''
    const audioDuration = Math.max(0, Math.round(Number(body.audioDuration) || 0))
    const videoDuration = Math.max(0, Math.round(Number(body.videoDuration) || 0))
    const mediaMetaStr = JSON.stringify(processed.mediaMeta || clientMediaMeta || {})

    db.prepare(`
      INSERT INTO reports
      (id,created_at,created_by,location_id,geo_lat,geo_lng,geo_accuracy,geo_address,location_note,location_mode,victim,condition,notes,photo_name,audio_name,audio_duration,video_name,video_duration,media_meta,status,stage)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(
      id,
      new Date().toISOString(),
      req.user.username,
      locationId,
      geo?.lat ?? null,
      geo?.lng ?? null,
      geo?.accuracy ?? null,
      geo?.address ?? '',
      body.locationNote || '',
      body.locationMode || (geo ? 'auto' : 'manual'),
      victim,
      condition,
      body.notes || '',
      photoName,
      audioName,
      audioDuration,
      videoName,
      videoDuration,
      mediaMetaStr,
      'diproses',
      2
    )

    const report = db.prepare('SELECT * FROM reports WHERE id = ?').get(id)
    res.status(201).json(rowToReport(report))
  } catch (err) {
    cleanupUploadedFiles(req.files)
    console.error(err)
    res.status(500).json({ error: err.message })
  }
})

// PATCH /api/reports/:id — KHUSUS ADMIN: update status/stage laporan
router.patch('/:id', requireAdmin, (req, res) => {
  const row = db.prepare('SELECT * FROM reports WHERE id = ?').get(req.params.id)
  if (!row) return res.status(404).json({ error: 'Laporan tidak ditemukan' })

  const { status, stage } = req.body
  const newStatus = status ?? row.status
  const newStage = stage ?? row.stage
  db.prepare('UPDATE reports SET status=?, stage=? WHERE id=?').run(newStatus, newStage, req.params.id)
  const updated = db.prepare('SELECT * FROM reports WHERE id = ?').get(req.params.id)
  res.json(rowToReport(updated))
})

// DELETE /api/reports/:id — KHUSUS ADMIN: hapus laporan
router.delete('/:id', requireAdmin, (req, res) => {
  const row = db.prepare('SELECT * FROM reports WHERE id = ?').get(req.params.id)
  if (!row) return res.status(404).json({ error: 'Laporan tidak ditemukan' })
  deleteReportMedia(row, UPLOAD_DIR)
  db.prepare('DELETE FROM reports WHERE id = ?').run(req.params.id)
  res.json({ success: true, id: req.params.id })
})

module.exports = router
