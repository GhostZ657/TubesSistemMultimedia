'use strict'
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const { execFileSync, execFile } = require('child_process')

let ffmpegAvailable = false
try {
  execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' })
  ffmpegAvailable = true
} catch {
  ffmpegAvailable = false
}

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    execFile('ffmpeg', args, { timeout: 60000 }, (err, stdout, stderr) => {
      if (err) return reject(err)
      resolve({ stdout, stderr })
    })
  })
}

function safeUnlink(filePath) {
  if (!filePath) return
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath)
  } catch { /* abaikan error hapus file sementara */ }
}

function calcSavedPercent(originalSize, finalSize) {
  if (!originalSize || originalSize <= 0 || finalSize >= originalSize) return 0
  return Math.max(0, Math.round(((originalSize - finalSize) / originalSize) * 100))
}

/**
 * Optimasi & kompresi pasca-unggah di server:
 * - Jika FFmpeg tersedia di server, video dikompresi ke H.264 MP4 (max 720p, CRF 28, audio AAC 48k)
 *   dan voice note ke Opus OGG/WebM (24 kbps mono 16kHz), lalu file mentah dihapus.
 * - Jika FFmpeg tidak terpasang, file terkompresi dari browser tetap dipertahankan tanpa error.
 */
async function processSingleMedia(file, kind, uploadDir, clientStat = {}) {
  if (!file) return { filename: '', meta: null }

  const inputPath = file.path
  const uploadedSize = file.size || (fs.existsSync(inputPath) ? fs.statSync(inputPath).size : 0)
  const originalSize = Number(clientStat?.originalSize) > 0 ? Number(clientStat.originalSize) : uploadedSize

  let finalFilename = file.filename
  let finalSize = uploadedSize
  let codec = clientStat?.codec || file.mimetype || kind
  let pipeline = clientStat?.compressedBy ? [clientStat.compressedBy] : []

  const isManualClientCodec = String(clientStat?.compressedBy || '').startsWith('manual-')

  if (!isManualClientCodec && ffmpegAvailable && kind === 'video') {
    const outName = `${Date.now()}-${crypto.randomUUID()}.mp4`
    const outPath = path.join(uploadDir, outName)
    try {
      await runFfmpeg([
        '-y', '-i', inputPath,
        '-vf', "scale='min(720,iw)':-2",
        '-c:v', 'libx264',
        '-crf', '28',
        '-preset', 'veryfast',
        '-c:a', 'aac',
        '-b:a', '48k',
        '-ac', '1',
        '-movflags', '+faststart',
        outPath,
      ])
      if (fs.existsSync(outPath)) {
        const outStat = fs.statSync(outPath)
        if (outStat.size > 0 && outStat.size < uploadedSize) {
          safeUnlink(inputPath)
          finalFilename = outName
          finalSize = outStat.size
          codec = 'H.264 / AAC (Server)'
          pipeline.push('server-ffmpeg')
        } else {
          safeUnlink(outPath)
        }
      }
    } catch {
      safeUnlink(outPath)
    }
  } else if (!isManualClientCodec && ffmpegAvailable && kind === 'audio') {
    const outName = `${Date.now()}-${crypto.randomUUID()}.ogg`
    const outPath = path.join(uploadDir, outName)
    try {
      await runFfmpeg([
        '-y', '-i', inputPath,
        '-vn',
        '-c:a', 'libopus',
        '-b:a', '24k',
        '-ac', '1',
        '-ar', '16000',
        outPath,
      ])
      if (fs.existsSync(outPath)) {
        const outStat = fs.statSync(outPath)
        if (outStat.size > 0 && outStat.size < uploadedSize) {
          safeUnlink(inputPath)
          finalFilename = outName
          finalSize = outStat.size
          codec = 'Opus 24kbps (Server)'
          pipeline.push('server-ffmpeg')
        } else {
          safeUnlink(outPath)
        }
      }
    } catch {
      safeUnlink(outPath)
    }
  }

  if (pipeline.length === 0) pipeline.push('direct')

  return {
    filename: finalFilename,
    meta: {
      originalSize,
      compressedSize: finalSize,
      savedPercent: calcSavedPercent(originalSize, finalSize),
      codec,
      pipeline: pipeline.join('+'),
    },
  }
}

async function processUploadedMedia(files = {}, uploadDir, clientMediaMeta = {}) {
  const photoFile = files.photo?.[0] || null
  const audioFile = files.audio?.[0] || null
  const videoFile = files.video?.[0] || null

  const [photoRes, audioRes, videoRes] = await Promise.all([
    processSingleMedia(photoFile, 'photo', uploadDir, clientMediaMeta.photo),
    processSingleMedia(audioFile, 'audio', uploadDir, clientMediaMeta.audio),
    processSingleMedia(videoFile, 'video', uploadDir, clientMediaMeta.video),
  ])

  const meta = {}
  if (photoRes.meta) meta.photo = photoRes.meta
  if (audioRes.meta) meta.audio = audioRes.meta
  if (videoRes.meta) meta.video = videoRes.meta

  return {
    photoName: photoRes.filename,
    audioName: audioRes.filename,
    videoName: videoRes.filename,
    mediaMeta: meta,
    ffmpegAvailable,
  }
}

function cleanupUploadedFiles(files = {}) {
  for (const field of ['photo', 'audio', 'video']) {
    const f = files[field]?.[0]
    if (f?.path) safeUnlink(f.path)
  }
}

function deleteReportMedia(row, uploadDir) {
  if (!row) return
  for (const col of ['photo_name', 'audio_name', 'video_name']) {
    const fname = row[col]
    if (fname) {
      safeUnlink(path.join(uploadDir, path.basename(fname)))
    }
  }
}

module.exports = {
  ffmpegAvailable,
  processUploadedMedia,
  cleanupUploadedFiles,
  deleteReportMedia,
}
