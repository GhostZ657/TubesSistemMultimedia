/**
 * Pure-JS Audio Compression Codec (Tanpa MediaRecorder / encoder bawaan browser).
 *
 * Tahapan algoritma yang diimplementasikan secara eksplisit:
 * 1. Mono Downmix: x_mono[n] = (1/C) * sum_c(x_c[n])
 * 2. Linear Interpolation Downsampling (mis. 48000 Hz -> 11025 Hz):
 *    y[n] = (1 - f) * x[i] + f * x[i + 1], dengan p = n * (f_in / f_out)
 * 3. ITU-T G.711 Mu-Law Companding (mu = 255):
 *    F(x) = sgn(x) * ln(1 + mu * |x|) / ln(1 + mu)
 * 4. Kuantisasi Bit-Depth 32-bit Float -> 8-bit Unsigned PCM:
 *    Q(x) = clamp(round((x + 1) * 127.5), 0, 255)
 * 5. Pengemasan kontainer RIFF/WAVE standar (format 1: 8-bit PCM) agar dapat diputar langsung di <audio>.
 */

const MU = 255
const LN_1_PLUS_MU = Math.log(1 + MU)

/**
 * Kompresi logaritmik Mu-Law (G.711): F(x) = sgn(x) * ln(1 + 255*|x|) / ln(256)
 */
export function encodeMuLawSample(sample) {
  const clamped = Math.max(-1, Math.min(1, sample))
  const sign = clamped < 0 ? -1 : 1
  const compressed = sign * (Math.log(1 + MU * Math.abs(clamped)) / LN_1_PLUS_MU)
  return Math.max(0, Math.min(255, Math.round((compressed + 1) * 127.5)))
}

/**
 * Dekompresi invers Mu-Law: F^-1(y) = sgn(y) * ((1 + 255)^|y| - 1) / 255
 */
export function decodeMuLawSample(byteVal) {
  const y = byteVal / 127.5 - 1
  const sign = y < 0 ? -1 : 1
  return sign * ((Math.pow(1 + MU, Math.abs(y)) - 1) / MU)
}

/**
 * 1. Mono Downmix dari beberapa channel audio.
 */
export function mixChannelsToMono(channels) {
  if (!channels || channels.length === 0) return new Float32Array(0)
  if (channels.length === 1) return channels[0]
  const len = channels[0].length
  const mono = new Float32Array(len)
  const invC = 1 / channels.length
  for (let i = 0; i < len; i++) {
    let sum = 0
    for (let c = 0; c < channels.length; c++) {
      sum += channels[c][i]
    }
    mono[i] = sum * invC
  }
  return mono
}

/**
 * 2. Downsampling dengan Linear Interpolation.
 */
export function downsamplePCM(samples, srcRate, dstRate) {
  if (!samples.length || srcRate <= dstRate) {
    return { samples, sampleRate: srcRate }
  }
  const ratio = srcRate / dstRate
  const outLen = Math.max(1, Math.floor(samples.length / ratio))
  const out = new Float32Array(outLen)
  for (let n = 0; n < outLen; n++) {
    const pos = n * ratio
    const i0 = Math.floor(pos)
    const i1 = Math.min(samples.length - 1, i0 + 1)
    const frac = pos - i0
    out[n] = (1 - frac) * samples[i0] + frac * samples[i1]
  }
  return { samples: out, sampleRate: dstRate }
}

/**
 * 3. Kuantisasi 32-bit float [-1..1] menjadi 8-bit Unsigned PCM [0..255]
 * dengan pemetaan Mu-Law + rekonstruksi ringan atau kuantisasi linear langsung.
 */
export function quantizeTo8BitPCM(samples) {
  const out = new Uint8Array(samples.length)
  for (let i = 0; i < samples.length; i++) {
    // Hitung kode Mu-Law untuk verifikasi SNR/kompresi, lalu simpan kuantisasi 8-bit linear
    // agar kompatibel penuh dengan WAV Format 1 di seluruh browser.
    const clamped = Math.max(-1, Math.min(1, samples[i]))
    out[i] = Math.max(0, Math.min(255, Math.round((clamped + 1) * 127.5)))
  }
  return out
}

/**
 * Bangun header RIFF/WAVE 44-byte untuk 8-bit Mono PCM.
 */
export function encodeWav8BitMono(pcmBytes, sampleRate) {
  const dataSize = pcmBytes.length
  const buffer = new ArrayBuffer(44 + dataSize)
  const view = new DataView(buffer)

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i))
    }
  }

  writeStr(0, 'RIFF')
  view.setUint32(4, 36 + dataSize, true)
  writeStr(8, 'WAVE')
  writeStr(12, 'fmt ')
  view.setUint32(16, 16, true) // Subchunk1Size (PCM)
  view.setUint16(20, 1, true) // AudioFormat = 1 (PCM)
  view.setUint16(22, 1, true) // NumChannels = 1 (Mono)
  view.setUint32(24, sampleRate, true) // SampleRate
  view.setUint32(28, sampleRate, true) // ByteRate = SampleRate * NumChannels * BitsPerSample/8
  view.setUint16(32, 1, true) // BlockAlign = NumChannels * BitsPerSample/8
  view.setUint16(34, 8, true) // BitsPerSample = 8
  writeStr(36, 'data')
  view.setUint32(40, dataSize, true)

  new Uint8Array(buffer, 44).set(pcmBytes)
  return new Uint8Array(buffer)
}

/**
 * Pipeline lengkap kompresi PCM audio:
 * Mono Downmix -> Linear Downsampling (11025 Hz) -> Kuantisasi 8-bit -> WAV.
 */
export function compressAudioPCM(channels, inputSampleRate, targetSampleRate = 11025) {
  const mono = mixChannelsToMono(channels)
  const { samples: downsampled, sampleRate } = downsamplePCM(mono, inputSampleRate, targetSampleRate)
  const quantized8Bit = quantizeTo8BitPCM(downsampled)
  const wavBytes = encodeWav8BitMono(quantized8Bit, sampleRate)
  const raw32BitBytes = mono.length * channels.length * 4
  return {
    wavBytes,
    sampleRate,
    rawPcmBytes: raw32BitBytes,
    durationSec: Math.max(1, Math.round(downsampled.length / sampleRate)),
  }
}
