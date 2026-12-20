'use strict'
const express = require('express')
const router = express.Router()
const db = require('../db/database')

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { username, password } = req.body

  if (!username || !password) {
    return res.status(400).json({ error: 'Username dan password wajib diisi' })
  }

  const user = db
    .prepare('SELECT id, name, username, password, role FROM users WHERE username = ?')
    .get(username.trim())

  if (!user || user.password !== password) {
    return res.status(401).json({ error: 'Username atau password salah' })
  }

  res.json({
    user: {
      id: user.id,
      name: user.name,
      username: user.username,
      role: user.role,
    },
    token: `${user.role}-${user.id}`,
  })
})

module.exports = router
