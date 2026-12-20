export function formatBytes(bytes) {
  const n = Number(bytes) || 0
  if (n <= 0) return '0 B'
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / (1024 * 1024)).toFixed(2)} MB`
}

export function formatDuration(seconds) {
  const s = Math.max(0, Math.round(Number(seconds) || 0))
  const mins = Math.floor(s / 60)
  const secs = s % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export function getSupportedAudioMime() {
  if (typeof MediaRecorder === 'undefined') return ''
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4',
  ]
  return candidates.find((m) => MediaRecorder.isTypeSupported(m)) || ''
}

export function getSupportedVideoMime() {
  if (typeof MediaRecorder === 'undefined') return ''
  const candidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
    'video/mp4',
  ]
  return candidates.find((m) => MediaRecorder.isTypeSupported(m)) || ''
}

function calcSavedPercent(originalSize, compressedSize) {
  if (!originalSize || compressedSize >= originalSize) return 0
  return Math.max(0, Math.round(((originalSize - compressedSize) / originalSize) * 100))
}

/**
 * Kompresi gambar di sisi klien menggunakan Canvas (resize max 1280px + kualitas 0.72).
 */
export function compressImageFile(file, { maxDimension = 1280, quality = 0.72 } = {}) {
  return new Promise((resolve) => {
    if (!file || !file.type?.startsWith('image/')) {
      resolve({ file, meta: null })
      return
    }

    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      try {
        let { width, height } = img
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width)
            width = maxDimension
          } else {
            width = Math.round((width * maxDimension) / height)
            height = maxDimension
          }
        }

        const canvas = document.createElement('canvas')
        canvas.width = Math.max(2, width)
        canvas.height = Math.max(2, height)
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

        const targetMime = 'image/webp'
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(url)
            if (blob && blob.size > 0 && blob.size < file.size) {
              const ext = blob.type === 'image/webp' ? '.webp' : '.jpg'
              const baseName = file.name.replace(/\.[^.]+$/, '')
              const outFile = new File([blob], `${baseName}-compressed${ext}`, {
                type: blob.type,
                lastModified: Date.now(),
              })
              resolve({
                file: outFile,
                meta: {
                  originalSize: file.size,
                  compressedSize: outFile.size,
                  savedPercent: calcSavedPercent(file.size, outFile.size),
                  codec: blob.type,
                  compressedBy: 'browser-canvas',
                },
              })
            } else {
              resolve({
                file,
                meta: {
                  originalSize: file.size,
                  compressedSize: file.size,
                  savedPercent: 0,
                  codec: file.type,
                  compressedBy: 'browser-original',
                },
              })
            }
          },
          targetMime,
          quality,
        )
      } catch {
        URL.revokeObjectURL(url)
        resolve({
          file,
          meta: {
            originalSize: file.size,
            compressedSize: file.size,
            savedPercent: 0,
            codec: file.type,
            compressedBy: 'browser-original',
          },
        })
      }
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      resolve({ file, meta: null })
    }
    img.src = url
  })
}

/**
 * Kompresi video di sisi klien menggunakan Canvas + MediaRecorder bitrate rendah (450 kbps, max 640px, 24 fps).
 * Jika browser tidak mendukung captureStream atau hasil lebih besar dari file asli, tetap memakai file asli.
 */
export function compressVideoFile(
  file,
  {
    maxDimension = 640,
    videoBitsPerSecond = 450000,
    audioBitsPerSecond = 32000,
    fps = 24,
    onProgress,
  } = {},
) {
  return new Promise((resolve) => {
    if (!file || !file.type?.startsWith('video/')) {
      resolve({ file, duration: 0, meta: null })
      return
    }

    const mimeType = getSupportedVideoMime()
    const url = URL.createObjectURL(file)
    const video = document.createElement('video')
    video.preload = 'metadata'
    video.playsInline = true
    video.muted = false
    video.src = url

    let cleaned = false
    const cleanup = () => {
      if (cleaned) return
      cleaned = true
      try {
        video.pause()
        video.removeAttribute('src')
        video.load()
      } catch { /* abaikan */ }
      URL.revokeObjectURL(url)
    }

    video.onerror = () => {
      cleanup()
      resolve({
        file,
        duration: 0,
        meta: {
          originalSize: file.size,
          compressedSize: file.size,
          savedPercent: 0,
          codec: file.type,
          compressedBy: 'browser-original',
        },
      })
    }

    video.onloadedmetadata = async () => {
      const duration = Number.isFinite(video.duration) ? Math.round(video.duration) : 0

      // Jika file sudah sangat kecil (< 900 KB) atau MediaRecorder/captureStream tidak tersedia, lewati transcode
      if (
        file.size < 900 * 1024 ||
        !mimeType ||
        typeof HTMLCanvasElement.prototype.captureStream !== 'function'
      ) {
        onProgress?.(100)
        cleanup()
        resolve({
          file,
          duration,
          meta: {
            originalSize: file.size,
            compressedSize: file.size,
            savedPercent: 0,
            codec: file.type,
            compressedBy: 'browser-direct',
          },
        })
        return
      }

      try {
        let width = video.videoWidth || 640
        let height = video.videoHeight || 360
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width)
            width = maxDimension
          } else {
            width = Math.round((width * maxDimension) / height)
            height = maxDimension
          }
        }
        // Pastikan dimensi genap untuk kompatibilitas encoder
        width = Math.max(2, width - (width % 2))
        height = Math.max(2, height - (height % 2))

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')

        const canvasStream = canvas.captureStream(fps)
        const tracks = [...canvasStream.getVideoTracks()]

        let audioCtx = null
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext
          if (AudioCtx) {
            audioCtx = new AudioCtx()
            const source = audioCtx.createMediaElementSource(video)
            const dest = audioCtx.createMediaStreamDestination()
            source.connect(dest)
            tracks.push(...dest.stream.getAudioTracks())
          }
        } catch {
          // Video tanpa audio atau AudioContext dibatasi — lanjut video-only
        }

        const combinedStream = new MediaStream(tracks)
        const chunks = []
        const recorder = new MediaRecorder(combinedStream, {
          mimeType,
          videoBitsPerSecond,
          audioBitsPerSecond,
        })

        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunks.push(e.data)
        }

        recorder.onstop = () => {
          if (audioCtx) {
            audioCtx.close().catch(() => {})
          }
          const blob = new Blob(chunks, { type: mimeType })
          cleanup()
          onProgress?.(100)

          if (blob.size > 0 && blob.size < file.size) {
            const ext = mimeType.includes('mp4') ? '.mp4' : '.webm'
            const baseName = file.name.replace(/\.[^.]+$/, '')
            const compressedFile = new File([blob], `${baseName}-compressed${ext}`, {
              type: mimeType,
              lastModified: Date.now(),
            })
            resolve({
              file: compressedFile,
              duration,
              meta: {
                originalSize: file.size,
                compressedSize: compressedFile.size,
                savedPercent: calcSavedPercent(file.size, compressedFile.size),
                codec: mimeType,
                compressedBy: 'browser-mediarecorder',
              },
            })
          } else {
            resolve({
              file,
              duration,
              meta: {
                originalSize: file.size,
                compressedSize: file.size,
                savedPercent: 0,
                codec: file.type,
                compressedBy: 'browser-original',
              },
            })
          }
        }

        let rafId = null
        const drawFrame = () => {
          if (video.paused || video.ended) return
          ctx.drawImage(video, 0, 0, width, height)
          if (video.duration > 0 && onProgress) {
            onProgress(Math.min(99, Math.round((video.currentTime / video.duration) * 100)))
          }
          rafId = requestAnimationFrame(drawFrame)
        }

        video.onended = () => {
          if (rafId) cancelAnimationFrame(rafId)
          if (recorder.state !== 'inactive') recorder.stop()
        }

        recorder.start(250)
        await video.play()
        drawFrame()
      } catch {
        cleanup()
        resolve({
          file,
          duration,
          meta: {
            originalSize: file.size,
            compressedSize: file.size,
            savedPercent: 0,
            codec: file.type,
            compressedBy: 'browser-original',
          },
        })
      }
    }
  })
}
