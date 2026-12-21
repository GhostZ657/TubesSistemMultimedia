import { downsampleRGBA, encodeJpegFromRGBA } from './codecs/imageJpegCodec'
import { compressAudioPCM } from './codecs/audioPcmCodec'
import { encodeVideoKsVid } from './codecs/videoDeltaCodec'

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

function calcSavedPercent(originalSize, compressedSize) {
  if (!originalSize || compressedSize >= originalSize) return 0
  return Math.max(0, Math.round(((originalSize - compressedSize) / originalSize) * 100))
}

/**
 * Kompresi gambar manual (Tanpa canvas.toBlob / WebP bawaan browser):
 * 1. Baca piksel RGBA mentah dari gambar
 * 2. Bilinear Interpolation Downsampling (maks 1280px)
 * 3. RGB -> YCbCr -> 2D DCT 8x8 -> Kuantisasi -> Zig-Zag + RLE + Huffman -> JPEG (.jpg)
 */
export function compressImageFile(file, { maxDimension = 1280, quality = 72 } = {}) {
  return new Promise((resolve) => {
    if (!file || !file.type?.startsWith('image/')) {
      resolve({ file, meta: null })
      return
    }

    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      try {
        const srcW = img.naturalWidth || img.width
        const srcH = img.naturalHeight || img.height
        let dstW = srcW
        let dstH = srcH

        if (dstW > maxDimension || dstH > maxDimension) {
          if (dstW >= dstH) {
            dstH = Math.max(2, Math.round((dstH * maxDimension) / dstW))
            dstW = maxDimension
          } else {
            dstW = Math.max(2, Math.round((dstW * maxDimension) / dstH))
            dstH = maxDimension
          }
        }

        // Canvas hanya dipakai untuk membaca buffer piksel RGBA mentah (uncompressed)
        const canvas = document.createElement('canvas')
        canvas.width = srcW
        canvas.height = srcH
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, srcW, srcH)
        const rawRGBA = ctx.getImageData(0, 0, srcW, srcH).data
        URL.revokeObjectURL(url)

        // 1. Bilinear Downsampling manual
        const resizedRGBA = downsampleRGBA(rawRGBA, srcW, srcH, dstW, dstH)

        // 2. Manual DCT + Quantization + Zig-Zag + RLE + Huffman -> JFIF .jpg
        const jpegBytes = encodeJpegFromRGBA(resizedRGBA, dstW, dstH, quality)
        const blob = new Blob([jpegBytes], { type: 'image/jpeg' })
        const baseName = file.name.replace(/\.[^.]+$/, '')
        const outFile = new File([blob], `${baseName}-dct.jpg`, {
          type: 'image/jpeg',
          lastModified: Date.now(),
        })

        const baselineSize = Math.max(file.size, resizedRGBA.byteLength)
        resolve({
          file: outFile,
          meta: {
            originalSize: file.size,
            compressedSize: outFile.size,
            savedPercent: calcSavedPercent(file.size, outFile.size) || calcSavedPercent(baselineSize, outFile.size),
            codec: 'JPEG Manual (DCT 8x8 + Kuantisasi + Huffman)',
            compressedBy: 'manual-dct-quant-huffman',
          },
        })
      } catch {
        URL.revokeObjectURL(url)
        resolve({
          file,
          meta: {
            originalSize: file.size,
            compressedSize: file.size,
            savedPercent: 0,
            codec: file.type,
            compressedBy: 'manual-fallback-original',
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
 * Kompresi array PCM mentah (hasil rekaman mikrofon atau decode file audio):
 * Mono Downmix -> Linear Interpolation Downsampling (11025 Hz) -> Kuantisasi 8-bit -> WAV.
 */
export function compressAudioPCMBuffer(channels, inputSampleRate, originalByteSize = 0, targetSampleRate = 11025) {
  const { wavBytes, rawPcmBytes, durationSec } = compressAudioPCM(channels, inputSampleRate, targetSampleRate)
  const blob = new Blob([wavBytes], { type: 'audio/wav' })
  const outFile = new File([blob], `voicenote-${Date.now()}-pcm8.wav`, {
    type: 'audio/wav',
    lastModified: Date.now(),
  })
  const refSize = originalByteSize > 0 ? originalByteSize : rawPcmBytes

  return {
    file: outFile,
    duration: durationSec,
    meta: {
      originalSize: refSize,
      compressedSize: outFile.size,
      savedPercent: calcSavedPercent(refSize, outFile.size),
      codec: `WAV 8-bit Mono ${targetSampleRate}Hz (Downsample + Kuantisasi)`,
      compressedBy: 'manual-pcm-downsample-8bit',
    },
  }
}

/**
 * Kompresi berkas audio yang diunggah user menggunakan algoritma PCM manual.
 */
export async function compressAudioFile(file, { targetSampleRate = 11025 } = {}) {
  if (!file || !file.type?.startsWith('audio/')) {
    return { file, duration: 0, meta: null }
  }
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) {
    return {
      file,
      duration: 0,
      meta: {
        originalSize: file.size,
        compressedSize: file.size,
        savedPercent: 0,
        codec: file.type || 'audio',
        compressedBy: 'manual-fallback-original',
      },
    }
  }

  let audioCtx = null
  try {
    audioCtx = new AudioCtx()
    const buf = await file.arrayBuffer()
    const decoded = await audioCtx.decodeAudioData(buf)
    const channels = []
    for (let c = 0; c < decoded.numberOfChannels; c++) {
      channels.push(decoded.getChannelData(c))
    }
    const res = compressAudioPCMBuffer(channels, decoded.sampleRate, file.size, targetSampleRate)
    const baseName = file.name.replace(/\.[^.]+$/, '')
    const renamed = new File([res.file], `${baseName}-pcm8.wav`, {
      type: 'audio/wav',
      lastModified: Date.now(),
    })
    return {
      file: renamed,
      duration: Math.max(1, Math.round(decoded.duration)),
      meta: {
        ...res.meta,
        originalSize: file.size,
        compressedSize: renamed.size,
        savedPercent: calcSavedPercent(file.size, renamed.size),
      },
    }
  } catch {
    return {
      file,
      duration: 0,
      meta: {
        originalSize: file.size,
        compressedSize: file.size,
        savedPercent: 0,
        codec: file.type || 'audio',
        compressedBy: 'manual-fallback-original',
      },
    }
  } finally {
    if (audioCtx) audioCtx.close().catch(() => {})
  }
}

/**
 * Kompresi array frame video RGBA menjadi kontainer KSVID1 (.ksvid)
 * menggunakan Spatial Downsampling + RGB444 Quantization + Temporal Delta + RLE.
 */
export function compressVideoFrames(frames, { fps = 8, maxDimension = 320, originalSize = 0, duration = 0 } = {}) {
  const encoded = encodeVideoKsVid(frames, fps, maxDimension)
  if (!encoded) return null

  const blob = new Blob([encoded.bytes], { type: 'video/x-ksvid' })
  const outFile = new File([blob], `video-darurat-${Date.now()}.ksvid`, {
    type: 'video/x-ksvid',
    lastModified: Date.now(),
  })
  const refSize = originalSize > 0 ? originalSize : encoded.totalRawBytes

  return {
    file: outFile,
    duration: duration || Math.max(1, Math.round(frames.length / fps)),
    meta: {
      originalSize: refSize,
      compressedSize: outFile.size,
      savedPercent: calcSavedPercent(refSize, outFile.size),
      codec: `KSVID1 ${encoded.width}x${encoded.height} ${fps}fps (Delta + RGB444 + RLE)`,
      compressedBy: 'manual-delta-rle',
    },
  }
}

/**
 * Kompresi video unggahan secara manual (Tanpa MediaRecorder / captureStream).
 * Mengekstrak frame per interval 1/fps ke buffer RGBA, lalu mengompresinya dengan KSVID1.
 */
export function compressVideoFile(
  file,
  { maxDimension = 320, fps = 8, maxDurationSec = 15, onProgress } = {},
) {
  return new Promise((resolve) => {
    if (!file || !file.type?.startsWith('video/')) {
      resolve({ file, duration: 0, meta: null })
      return
    }

    const url = URL.createObjectURL(file)
    const video = document.createElement('video')
    video.preload = 'auto'
    video.playsInline = true
    video.muted = true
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
          compressedBy: 'manual-fallback-original',
        },
      })
    }

    video.onloadedmetadata = async () => {
      const rawDuration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 1
      const targetDur = Math.min(rawDuration, maxDurationSec)
      const totalFrames = Math.max(1, Math.floor(targetDur * fps))
      const srcW = video.videoWidth || 320
      const srcH = video.videoHeight || 240

      const canvas = document.createElement('canvas')
      canvas.width = srcW
      canvas.height = srcH
      const ctx = canvas.getContext('2d', { willReadFrequently: true })

      const frames = []
      const seekTo = (t) =>
        new Promise((res) => {
          const onSeeked = () => {
            video.removeEventListener('seeked', onSeeked)
            res()
          }
          video.addEventListener('seeked', onSeeked)
          video.currentTime = t
        })

      try {
        for (let i = 0; i < totalFrames; i++) {
          const t = Math.min(rawDuration - 0.01, i / fps)
          await seekTo(Math.max(0, t))
          ctx.drawImage(video, 0, 0, srcW, srcH)
          const imgData = ctx.getImageData(0, 0, srcW, srcH)
          frames.push({ data: imgData.data, width: srcW, height: srcH })
          onProgress?.(Math.min(95, Math.round(((i + 1) / totalFrames) * 95)))
        }

        const result = compressVideoFrames(frames, {
          fps,
          maxDimension,
          originalSize: file.size,
          duration: Math.round(rawDuration),
        })
        onProgress?.(100)
        cleanup()

        if (result) {
          const baseName = file.name.replace(/\.[^.]+$/, '')
          const renamed = new File([result.file], `${baseName}.ksvid`, {
            type: 'video/x-ksvid',
            lastModified: Date.now(),
          })
          resolve({
            file: renamed,
            duration: result.duration,
            meta: {
              ...result.meta,
              compressedSize: renamed.size,
              savedPercent: calcSavedPercent(file.size, renamed.size),
            },
          })
        } else {
          resolve({
            file,
            duration: Math.round(rawDuration),
            meta: {
              originalSize: file.size,
              compressedSize: file.size,
              savedPercent: 0,
              codec: file.type,
              compressedBy: 'manual-fallback-original',
            },
          })
        }
      } catch {
        cleanup()
        resolve({
          file,
          duration: Math.round(rawDuration),
          meta: {
            originalSize: file.size,
            compressedSize: file.size,
            savedPercent: 0,
            codec: file.type,
            compressedBy: 'manual-fallback-original',
          },
        })
      }
    }
  })
}
