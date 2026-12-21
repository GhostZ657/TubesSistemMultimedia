/**
 * Pure-JS Video Compression Codec (Tanpa MediaRecorder / captureStream).
 *
 * Algoritma kompresi video eksplisit:
 * 1. Spatial Downsampling (Bilinear) ke resolusi hemat kuota (maks 320px).
 * 2. Color Bit-Depth Quantization (24-bit RGB -> 12-bit RGB):
 *    q_c = floor(c / 16), c' = q_c * 17
 * 3. Temporal Frame Differencing (Inter-frame Delta Encoding):
 *    - Setiap N frame (GOP = 10) disimpan sebagai Keyframe (I-Frame).
 *    - Frame di antaranya (P-Frame) membandingkan |R - R_prev| + |G - G_prev| + |B - B_prev| <= threshold.
 *      Piksel yang perubahannya kecil ditandai sebagai 0xFFFF (skip/unchanged).
 * 4. Run-Length Encoding (RLE):
 *    Rangkaian nilai 16-bit yang sama dikompresi menjadi pasangan [count, value].
 * 5. Dikemas dalam kontainer biner KSVID1 (.ksvid) yang bisa di-decode langsung ke <canvas>.
 */

import { downsampleRGBA } from './imageJpegCodec.js'

const MAGIC = [0x4b, 0x53, 0x56, 0x31] // "KSV1"
const GOP_SIZE = 10
const DELTA_THRESHOLD = 18

/**
 * Kuantisasi warna 8-bit -> 4-bit per kanal (RGB444 -> 12-bit dalam uint16).
 */
function quantizeRGB444(r, g, b) {
  const rq = r >> 4
  const gq = g >> 4
  const bq = b >> 4
  return (rq << 8) | (gq << 4) | bq
}

/**
 * Run-Length Encoding untuk array uint16.
 * Format tiap run: [count (uint16), value (uint16)]
 */
function encodeRLE16(data) {
  const out = []
  let i = 0
  while (i < data.length) {
    const val = data[i]
    let count = 1
    while (i + count < data.length && data[i + count] === val && count < 65535) {
      count++
    }
    out.push(count, val)
    i += count
  }
  const buf = new Uint16Array(out)
  return new Uint8Array(buf.buffer)
}

/**
 * Dekode RLE uint16 kembali menjadi array piksel sepanjang pixelCount.
 */
function decodeRLE16(bytes, pixelCount) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const out = new Uint16Array(pixelCount)
  let outIdx = 0
  for (let i = 0; i + 3 < bytes.byteLength && outIdx < pixelCount; i += 4) {
    const count = view.getUint16(i, true)
    const val = view.getUint16(i + 2, true)
    const end = Math.min(pixelCount, outIdx + count)
    while (outIdx < end) {
      out[outIdx++] = val
    }
  }
  return out
}

/**
 * Encode kumpulan frame RGBA mentah menjadi berkas biner KSVID1 (.ksvid).
 * @param {Array<{data: Uint8ClampedArray, width: number, height: number}>} frames
 * @param {number} fps
 * @param {number} maxDim
 */
export function encodeVideoKsVid(frames, fps = 8, maxDim = 320) {
  if (!frames || frames.length === 0) return null

  const srcW = frames[0].width
  const srcH = frames[0].height
  let width = srcW
  let height = srcH
  if (width > maxDim || height > maxDim) {
    if (width >= height) {
      height = Math.max(2, Math.round((height * maxDim) / width))
      width = maxDim
    } else {
      width = Math.max(2, Math.round((width * maxDim) / height))
      height = maxDim
    }
  }
  width = Math.max(2, width - (width % 2))
  height = Math.max(2, height - (height % 2))

  const pixelCount = width * height
  let prevRGBA = null
  const encodedFrames = []
  let totalRawBytes = 0

  for (let f = 0; f < frames.length; f++) {
    const raw = downsampleRGBA(frames[f].data, frames[f].width, frames[f].height, width, height)
    totalRawBytes += frames[f].data.byteLength

    const isKeyframe = f % GOP_SIZE === 0 || !prevRGBA
    const symbols = new Uint16Array(pixelCount)

    for (let p = 0; p < pixelCount; p++) {
      const idx = p * 4
      const r = raw[idx]
      const g = raw[idx + 1]
      const b = raw[idx + 2]

      if (!isKeyframe) {
        const diff =
          Math.abs(r - prevRGBA[idx]) +
          Math.abs(g - prevRGBA[idx + 1]) +
          Math.abs(b - prevRGBA[idx + 2])
        if (diff <= DELTA_THRESHOLD) {
          symbols[p] = 0xffff // Penanda piksel tidak berubah (Temporal Skip)
          continue
        }
      }
      symbols[p] = quantizeRGB444(r, g, b)
    }

    prevRGBA = raw
    const rleBytes = encodeRLE16(symbols)
    encodedFrames.push({ isKeyframe: isKeyframe ? 1 : 0, payload: rleBytes })
  }

  // Hitung ukuran total kontainer biner:
  // Header 14 byte: Magic(4) + Width(2) + Height(2) + FPS(2) + FrameCount(4)
  // Tiap frame: Flags(1) + PayloadLen(4) + Payload
  let totalSize = 14
  for (const ef of encodedFrames) {
    totalSize += 5 + ef.payload.byteLength
  }

  const out = new Uint8Array(totalSize)
  const view = new DataView(out.buffer)
  out.set(MAGIC, 0)
  view.setUint16(4, width, true)
  view.setUint16(6, height, true)
  view.setUint16(8, fps, true)
  view.setUint32(10, encodedFrames.length, true)

  let offset = 14
  for (const ef of encodedFrames) {
    view.setUint8(offset, ef.isKeyframe)
    view.setUint32(offset + 1, ef.payload.byteLength, true)
    out.set(ef.payload, offset + 5)
    offset += 5 + ef.payload.byteLength
  }

  return {
    bytes: out,
    width,
    height,
    fps,
    frameCount: encodedFrames.length,
    totalRawBytes,
  }
}

/**
 * Dekode berkas biner KSVID1 (.ksvid) menjadi array ImageData untuk diputar di <canvas>.
 */
export function decodeVideoKsVid(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer)
  if (
    bytes.length < 14 ||
    bytes[0] !== MAGIC[0] ||
    bytes[1] !== MAGIC[1] ||
    bytes[2] !== MAGIC[2] ||
    bytes[3] !== MAGIC[3]
  ) {
    throw new Error('Format KSVID tidak valid')
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const width = view.getUint16(4, true)
  const height = view.getUint16(6, true)
  const fps = Math.max(1, view.getUint16(8, true))
  const frameCount = view.getUint32(10, true)
  const pixelCount = width * height

  const frames = []
  let prevRGBA = new Uint8ClampedArray(pixelCount * 4)
  let offset = 14

  for (let f = 0; f < frameCount && offset + 5 <= bytes.length; f++) {
    const isKeyframe = view.getUint8(offset) === 1
    const payloadLen = view.getUint32(offset + 1, true)
    offset += 5
    const payload = bytes.subarray(offset, offset + payloadLen)
    offset += payloadLen

    const symbols = decodeRLE16(payload, pixelCount)
    const rgba = new Uint8ClampedArray(pixelCount * 4)

    for (let p = 0; p < pixelCount; p++) {
      const sym = symbols[p]
      const idx = p * 4
      if (!isKeyframe && sym === 0xffff) {
        rgba[idx] = prevRGBA[idx]
        rgba[idx + 1] = prevRGBA[idx + 1]
        rgba[idx + 2] = prevRGBA[idx + 2]
        rgba[idx + 3] = 255
      } else {
        // Rekonstruksi 4-bit -> 8-bit: (q * 17)
        rgba[idx] = ((sym >> 8) & 0x0f) * 17
        rgba[idx + 1] = ((sym >> 4) & 0x0f) * 17
        rgba[idx + 2] = (sym & 0x0f) * 17
        rgba[idx + 3] = 255
      }
    }

    prevRGBA = rgba
    frames.push(new ImageData(rgba, width, height))
  }

  return { width, height, fps, frames }
}
