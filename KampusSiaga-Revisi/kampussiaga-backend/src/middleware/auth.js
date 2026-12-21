'use strict'
const db = require('../db/database')

function parseUserFromHeader(req) {
  const authHeader = req.headers.authorization || ''
  if (!authHeader.startsWith('Bearer ')) return null

  const token = authHeader.slice(7).trim() // format: "<role>-<id>"
  const parts = token.split('-')
  if (parts.length !== 2) return null

  const [role, idStr] = parts
  const id = Number(idStr)
  if (!Number.isInteger(id)) return null

  const user = db
    .prepare('SELECT id, name, username, role FROM users WHERE id = ? AND role = ?')
    .get(id, role)

  return user || null
}

function requireAuth(req, res, next) {
  const user = parseUserFromHeader(req)
  if (!user) {
    return res.status(401).json({ error: 'Silakan login terlebih dahulu' })
  }
  req.user = user
  next()
}

function requireAdmin(req, res, next) {
  const user = parseUserFromHeader(req)
  if (!user) {
    return res.status(401).json({ error: 'Silakan login terlebih dahulu' })
  }
  if (user.role !== 'admin') {
    return res.status(403).json({ error: 'Akses ditolak: khusus admin' })
  }
  req.user = user
  next()
}

module.exports = { requireAuth, requireAdmin }
