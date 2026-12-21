'use strict'
const path = require('path')
const fs = require('fs')
const { DatabaseSync } = require('node:sqlite')

const DB_PATH = path.resolve(process.env.DB_PATH || './data/kampussiaga.db')
const dataDir = path.dirname(DB_PATH)
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })

const db = new DatabaseSync(DB_PATH)
db.exec('PRAGMA journal_mode = WAL;')
db.exec('PRAGMA foreign_keys = ON;')

// ── Schema ───────────────────────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS reports (
    id             TEXT PRIMARY KEY,
    created_at     TEXT NOT NULL,
    location_id    TEXT NOT NULL,
    geo_lat        REAL,
    geo_lng        REAL,
    geo_accuracy   REAL,
    geo_address    TEXT,
    location_note  TEXT DEFAULT '',
    location_mode  TEXT DEFAULT 'manual',
    victim         TEXT NOT NULL DEFAULT 'other',
    condition      TEXT NOT NULL,
    notes          TEXT DEFAULT '',
    photo_name     TEXT DEFAULT '',
    audio_name     TEXT DEFAULT '',
    audio_duration INTEGER DEFAULT 0,
    video_name     TEXT DEFAULT '',
    video_duration INTEGER DEFAULT 0,
    media_meta     TEXT DEFAULT '{}',
    status         TEXT NOT NULL DEFAULT 'diproses',
    stage          INTEGER NOT NULL DEFAULT 2
  );

  CREATE TABLE IF NOT EXISTS alerts (
    id    TEXT PRIMARY KEY,
    kind  TEXT NOT NULL,
    title TEXT NOT NULL,
    body  TEXT NOT NULL,
    time  TEXT NOT NULL,
    read  INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS contacts (
    id       TEXT PRIMARY KEY,
    name     TEXT NOT NULL,
    relation TEXT NOT NULL DEFAULT 'Kontak darurat',
    phone    TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS settings (
    id               TEXT PRIMARY KEY DEFAULT 'user',
    name             TEXT NOT NULL DEFAULT 'Mahasiswa Siaga',
    nim              TEXT DEFAULT '',
    notif            INTEGER NOT NULL DEFAULT 1,
    precise_location INTEGER NOT NULL DEFAULT 1,
    simulate_failure INTEGER NOT NULL DEFAULT 0,
    safe_at          TEXT
  );
`)

// Migrasi aman untuk database lama agar kolom voice note, video, & metadata kompresi tersedia
function ensureColumn(table, column, definition) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all()
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition};`)
  }
}

ensureColumn('reports', 'audio_name', "TEXT DEFAULT ''")
ensureColumn('reports', 'audio_duration', 'INTEGER DEFAULT 0')
ensureColumn('reports', 'video_name', "TEXT DEFAULT ''")
ensureColumn('reports', 'video_duration', 'INTEGER DEFAULT 0')
ensureColumn('reports', 'media_meta', "TEXT DEFAULT '{}'")

// Pastikan row settings default ada
const hasSettings = db.prepare("SELECT id FROM settings WHERE id = 'user'").get()
if (!hasSettings) {
  db.prepare("INSERT INTO settings (id) VALUES ('user')").run()
}

// Tabel users (auto-create jika DB baru / di-reset)
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    name     TEXT NOT NULL,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role     TEXT NOT NULL CHECK(role IN ('user', 'admin'))
  );
`)

// Auto-seed akun demo jika tabel users masih kosong
const userCount = db.prepare('SELECT COUNT(*) AS cnt FROM users').get()
if (userCount.cnt === 0) {
  const insertUser = db.prepare(
    'INSERT INTO users (name, username, password, role) VALUES (?, ?, ?, ?)'
  )
  insertUser.run('Mahasiswa Demo', 'user', 'user123', 'user')
  insertUser.run('Admin Kampus', 'admin', 'admin123', 'admin')
}

// Migrasi aman: catat siapa pembuat laporan (laporan lama otomatis jadi milik 'user')
ensureColumn('reports', 'created_by', "TEXT DEFAULT 'user'")

module.exports = db
