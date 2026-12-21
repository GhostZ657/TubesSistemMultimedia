/**
 * Pure-JS Baseline JPEG Encoder (Tanpa API kompresi bawaan browser).
 *
 * Tahapan algoritma yang diimplementasikan secara eksplisit:
 * 1. Bilinear Downsampling (jika dimensi melebihi batas maksimum)
 * 2. Konversi Ruang Warna RGB -> YCbCr (ITU-R BT.601) + level shift (-128)
 * 3. 2D Discrete Cosine Transform (DCT) per blok 8x8 piksel
 * 4. Kuantisasi menggunakan Matriks Kuantisasi Luminance (QY) & Chrominance (QC)
 * 5. Zig-Zag Scan + DPCM (selisih DC) + Run-Length Encoding (RLE) + Huffman Coding
 * 6. Pembentukan berkas biner JFIF (.jpg) standar
 */

// Zig-Zag scan order untuk blok 8x8 (64 koefisien)
const ZIGZAG = new Uint8Array([
  0, 1, 5, 6, 14, 15, 27, 28,
  2, 4, 7, 13, 16, 26, 29, 42,
  3, 8, 12, 17, 25, 30, 41, 43,
  9, 11, 18, 24, 31, 40, 44, 53,
  10, 19, 23, 32, 39, 45, 52, 54,
  20, 22, 33, 38, 46, 51, 55, 60,
  21, 34, 37, 47, 50, 56, 59, 61,
  35, 36, 48, 49, 57, 58, 62, 63,
])

// Matriks Kuantisasi Standar JPEG (Annex K.1)
const BASE_Y_QUANT = [
  16, 11, 10, 16, 24, 40, 51, 61,
  12, 12, 14, 19, 26, 58, 60, 55,
  14, 13, 16, 24, 40, 57, 69, 56,
  14, 17, 22, 29, 51, 87, 80, 62,
  18, 22, 37, 56, 68, 109, 103, 77,
  24, 35, 55, 64, 81, 104, 113, 92,
  49, 64, 78, 87, 103, 121, 120, 101,
  72, 92, 95, 98, 112, 100, 103, 99,
]

const BASE_UV_QUANT = [
  17, 18, 24, 47, 99, 99, 99, 99,
  18, 21, 26, 66, 99, 99, 99, 99,
  24, 26, 56, 99, 99, 99, 99, 99,
  47, 66, 99, 99, 99, 99, 99, 99,
  99, 99, 99, 99, 99, 99, 99, 99,
  99, 99, 99, 99, 99, 99, 99, 99,
  99, 99, 99, 99, 99, 99, 99, 99,
  99, 99, 99, 99, 99, 99, 99, 99,
]

// Tabel Huffman Standar JPEG (Annex K.3)
const STD_DC_LUM_NRCODES = [0, 0, 1, 5, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0]
const STD_DC_LUM_VALUES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]

const STD_AC_LUM_NRCODES = [0, 0, 2, 1, 3, 3, 2, 4, 3, 5, 5, 4, 4, 0, 0, 1, 0x7d]
const STD_AC_LUM_VALUES = [
  0x01, 0x02, 0x03, 0x00, 0x04, 0x11, 0x05, 0x12,
  0x21, 0x31, 0x41, 0x06, 0x13, 0x51, 0x61, 0x07,
  0x22, 0x71, 0x14, 0x32, 0x81, 0x91, 0xa1, 0x08,
  0x23, 0x42, 0xb1, 0xc1, 0x15, 0x52, 0xd1, 0xf0,
  0x24, 0x33, 0x62, 0x72, 0x82, 0x09, 0x0a, 0x16,
  0x17, 0x18, 0x19, 0x1a, 0x25, 0x26, 0x27, 0x28,
  0x29, 0x2a, 0x34, 0x35, 0x36, 0x37, 0x38, 0x39,
  0x3a, 0x43, 0x44, 0x45, 0x46, 0x47, 0x48, 0x49,
  0x4a, 0x53, 0x54, 0x55, 0x56, 0x57, 0x58, 0x59,
  0x5a, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69,
  0x6a, 0x73, 0x74, 0x75, 0x76, 0x77, 0x78, 0x79,
  0x7a, 0x83, 0x84, 0x85, 0x86, 0x87, 0x88, 0x89,
  0x8a, 0x92, 0x93, 0x94, 0x95, 0x96, 0x97, 0x98,
  0x99, 0x9a, 0xa2, 0xa3, 0xa4, 0xa5, 0xa6, 0xa7,
  0xa8, 0xa9, 0xaa, 0xb2, 0xb3, 0xb4, 0xb5, 0xb6,
  0xb7, 0xb8, 0xb9, 0xba, 0xc2, 0xc3, 0xc4, 0xc5,
  0xc6, 0xc7, 0xc8, 0xc9, 0xca, 0xd2, 0xd3, 0xd4,
  0xd5, 0xd6, 0xd7, 0xd8, 0xd9, 0xda, 0xe1, 0xe2,
  0xe3, 0xe4, 0xe5, 0xe6, 0xe7, 0xe8, 0xe9, 0xea,
  0xf1, 0xf2, 0xf3, 0xf4, 0xf5, 0xf6, 0xf7, 0xf8,
  0xf9, 0xfa,
]

const STD_DC_CHROM_NRCODES = [0, 0, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0]
const STD_DC_CHROM_VALUES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]

const STD_AC_CHROM_NRCODES = [0, 0, 2, 1, 2, 4, 4, 3, 4, 7, 5, 4, 4, 0, 1, 2, 0x77]
const STD_AC_CHROM_VALUES = [
  0x00, 0x01, 0x02, 0x03, 0x11, 0x04, 0x05, 0x21,
  0x31, 0x06, 0x12, 0x41, 0x51, 0x07, 0x61, 0x71,
  0x13, 0x22, 0x32, 0x81, 0x08, 0x14, 0x42, 0x91,
  0xa1, 0xb1, 0xc1, 0x09, 0x23, 0x33, 0x52, 0xf0,
  0x15, 0x62, 0x72, 0xd1, 0x0a, 0x16, 0x24, 0x34,
  0xe1, 0x25, 0xf1, 0x17, 0x18, 0x19, 0x1a, 0x26,
  0x27, 0x28, 0x29, 0x2a, 0x35, 0x36, 0x37, 0x38,
  0x39, 0x3a, 0x43, 0x44, 0x45, 0x46, 0x47, 0x48,
  0x49, 0x4a, 0x53, 0x54, 0x55, 0x56, 0x57, 0x58,
  0x59, 0x5a, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68,
  0x69, 0x6a, 0x73, 0x74, 0x75, 0x76, 0x77, 0x78,
  0x79, 0x7a, 0x82, 0x83, 0x84, 0x85, 0x86, 0x87,
  0x88, 0x89, 0x8a, 0x92, 0x93, 0x94, 0x95, 0x96,
  0x97, 0x98, 0x99, 0x9a, 0xa2, 0xa3, 0xa4, 0xa5,
  0xa6, 0xa7, 0xa8, 0xa9, 0xaa, 0xb2, 0xb3, 0xb4,
  0xb5, 0xb6, 0xb7, 0xb8, 0xb9, 0xba, 0xc2, 0xc3,
  0xc4, 0xc5, 0xc6, 0xc7, 0xc8, 0xc9, 0xca, 0xd2,
  0xd3, 0xd4, 0xd5, 0xd6, 0xd7, 0xd8, 0xd9, 0xda,
  0xe2, 0xe3, 0xe4, 0xe5, 0xe6, 0xe7, 0xe8, 0xe9,
  0xea, 0xf2, 0xf3, 0xf4, 0xf5, 0xf6, 0xf7, 0xf8,
  0xf9, 0xfa,
]

// Precompute tabel kosinus DCT 8x8: C[u][x] = alpha(u) * cos((2x + 1) * u * pi / 16)
const DCT_COS = Array.from({ length: 8 }, (_, u) => {
  const alpha = u === 0 ? 1 / Math.sqrt(2) : 1
  return Array.from({ length: 8 }, (_, x) =>
    0.5 * alpha * Math.cos(((2 * x + 1) * u * Math.PI) / 16),
  )
})

function computeHuffmanTable(nrcodes, stdValues) {
  const table = []
  let codeValue = 0
  let pos = 0
  for (let k = 1; k <= 16; k++) {
    for (let j = 1; j <= nrcodes[k]; j++) {
      table[stdValues[pos]] = [codeValue, k]
      pos++
      codeValue++
    }
    codeValue *= 2
  }
  return table
}

const YDC_HT = computeHuffmanTable(STD_DC_LUM_NRCODES, STD_DC_LUM_VALUES)
const YAC_HT = computeHuffmanTable(STD_AC_LUM_NRCODES, STD_AC_LUM_VALUES)
const UVDC_HT = computeHuffmanTable(STD_DC_CHROM_NRCODES, STD_DC_CHROM_VALUES)
const UVAC_HT = computeHuffmanTable(STD_AC_CHROM_NRCODES, STD_AC_CHROM_VALUES)

// Tabel kategori bit-length untuk nilai koefisien DCT (-2047..2047)
const BIT_CATEGORY = new Int32Array(65535)
const BIT_CODE = new Int32Array(65535)
;(function initCategoryTables() {
  let nrLower = 1
  let nrUpper = 2
  for (let cat = 1; cat <= 15; cat++) {
    for (let nr = nrLower; nr < nrUpper; nr++) {
      BIT_CATEGORY[32767 + nr] = cat
      BIT_CODE[32767 + nr] = nr
    }
    for (let nr = -(nrUpper - 1); nr <= -nrLower; nr++) {
      BIT_CATEGORY[32767 + nr] = cat
      BIT_CODE[32767 + nr] = nrUpper - 1 + nr
    }
    nrLower <<= 1
    nrUpper <<= 1
  }
})()

/**
 * 1. Bilinear Interpolation Downsampling pada buffer RGBA mentah.
 * Rumus: P(x,y) = (1-dx)(1-dy)P00 + dx(1-dy)P10 + (1-dx)dy P01 + dx*dy P11
 */
export function downsampleRGBA(src, srcW, srcH, dstW, dstH) {
  if (srcW === dstW && srcH === dstH) return src
  const dst = new Uint8ClampedArray(dstW * dstH * 4)
  const xRatio = srcW / dstW
  const yRatio = srcH / dstH

  for (let y = 0; y < dstH; y++) {
    const sy = Math.min(srcH - 1, y * yRatio)
    const y0 = Math.floor(sy)
    const y1 = Math.min(srcH - 1, y0 + 1)
    const dy = sy - y0

    for (let x = 0; x < dstW; x++) {
      const sx = Math.min(srcW - 1, x * xRatio)
      const x0 = Math.floor(sx)
      const x1 = Math.min(srcW - 1, x0 + 1)
      const dx = sx - x0

      const w00 = (1 - dx) * (1 - dy)
      const w10 = dx * (1 - dy)
      const w01 = (1 - dx) * dy
      const w11 = dx * dy

      const i00 = (y0 * srcW + x0) * 4
      const i10 = (y0 * srcW + x1) * 4
      const i01 = (y1 * srcW + x0) * 4
      const i11 = (y1 * srcW + x1) * 4
      const outIdx = (y * dstW + x) * 4

      dst[outIdx] = Math.round(src[i00] * w00 + src[i10] * w10 + src[i01] * w01 + src[i11] * w11)
      dst[outIdx + 1] = Math.round(src[i00 + 1] * w00 + src[i10 + 1] * w10 + src[i01 + 1] * w01 + src[i11 + 1] * w11)
      dst[outIdx + 2] = Math.round(src[i00 + 2] * w00 + src[i10 + 2] * w10 + src[i01 + 2] * w01 + src[i11 + 2] * w11)
      dst[outIdx + 3] = 255
    }
  }
  return dst
}

/**
 * 2. Bangun Matriks Kuantisasi berdasarkan faktor kualitas (1..100).
 * Rumus skala JPEG: S = (q < 50) ? 5000 / q : 200 - 2 * q
 */
function buildQuantTables(quality) {
  const q = Math.max(1, Math.min(100, Math.round(quality)))
  const scale = q < 50 ? Math.floor(5000 / q) : 200 - 2 * q
  const yTable = new Uint8Array(64)
  const uvTable = new Uint8Array(64)

  for (let i = 0; i < 64; i++) {
    const zy = Math.floor((BASE_Y_QUANT[i] * scale + 50) / 100)
    const zuv = Math.floor((BASE_UV_QUANT[i] * scale + 50) / 100)
    yTable[ZIGZAG[i]] = Math.max(1, Math.min(255, zy))
    uvTable[ZIGZAG[i]] = Math.max(1, Math.min(255, zuv))
  }
  return { yTable, uvTable }
}

/**
 * 3. Forward 2D DCT 8x8 (Separable Row + Column) + Kuantisasi.
 * Rumus: F(u,v) = 1/4 * C(u)*C(v) * sum_x sum_y f(x,y) * cos((2x+1)u*pi/16) * cos((2y+1)v*pi/16)
 */
function forwardDCTAndQuantize(block, quantZigzag, temp, outDCT, outZigzag) {
  // DCT 1D per baris
  for (let y = 0; y < 8; y++) {
    const rowOff = y * 8
    for (let u = 0; u < 8; u++) {
      let sum = 0
      const cu = DCT_COS[u]
      for (let x = 0; x < 8; x++) {
        sum += block[rowOff + x] * cu[x]
      }
      temp[rowOff + u] = sum
    }
  }

  // DCT 1D per kolom
  for (let v = 0; v < 8; v++) {
    const cv = DCT_COS[v]
    for (let u = 0; u < 8; u++) {
      let sum = 0
      for (let y = 0; y < 8; y++) {
        sum += temp[y * 8 + u] * cv[y]
      }
      outDCT[v * 8 + u] = sum
    }
  }

  // Zig-Zag + Kuantisasi: Q(i) = round(F(i) / M(i))
  for (let i = 0; i < 64; i++) {
    const zz = ZIGZAG[i]
    outZigzag[zz] = Math.round(outDCT[i] / quantZigzag[zz])
  }
}

/**
 * Encode RGBA buffer menjadi berkas JPEG JFIF valid secara manual.
 * @param {Uint8ClampedArray} rgbaData - piksel RGBA mentah
 * @param {number} width
 * @param {number} height
 * @param {number} quality - 1..100 (default 72)
 * @returns {Uint8Array} biner file .jpg
 */
export function encodeJpegFromRGBA(rgbaData, width, height, quality = 72) {
  const { yTable, uvTable } = buildQuantTables(quality)
  const out = []
  let byteNew = 0
  let bytePos = 7

  const writeByte = (b) => out.push(b & 0xff)
  const writeWord = (w) => {
    out.push((w >> 8) & 0xff, w & 0xff)
  }

  const writeBits = (bs) => {
    const value = bs[0]
    let posval = bs[1] - 1
    while (posval >= 0) {
      if (value & (1 << posval)) {
        byteNew |= 1 << bytePos
      }
      posval--
      bytePos--
      if (bytePos < 0) {
        if (byteNew === 0xff) {
          writeByte(0xff)
          writeByte(0x00) // Byte stuffing JPEG
        } else {
          writeByte(byteNew)
        }
        bytePos = 7
        byteNew = 0
      }
    }
  }

  const flushBits = () => {
    if (bytePos < 7) {
      writeBits([0x7f, bytePos + 1])
    }
  }

  const writeDHT = (htInfo, nrcodes, values) => {
    let len = 17
    for (let i = 1; i <= 16; i++) len += nrcodes[i]
    writeWord(0xffc4)
    writeWord(len + 2)
    writeByte(htInfo)
    for (let i = 1; i <= 16; i++) writeByte(nrcodes[i])
    for (let i = 0; i < values.length; i++) writeByte(values[i])
  }

  // Header JFIF
  writeWord(0xffd8) // SOI
  writeWord(0xffe0) // APP0
  writeWord(16)
  writeByte(0x4a); writeByte(0x46); writeByte(0x49); writeByte(0x46); writeByte(0x00) // "JFIF\0"
  writeByte(1); writeByte(1) // v1.1
  writeByte(0); writeWord(1); writeWord(1); writeByte(0); writeByte(0)

  // DQT (Quantization Tables)
  writeWord(0xffdb)
  writeWord(132)
  writeByte(0)
  for (let i = 0; i < 64; i++) writeByte(yTable[i])
  writeByte(1)
  for (let i = 0; i < 64; i++) writeByte(uvTable[i])

  // SOF0 (Baseline DCT)
  writeWord(0xffc0)
  writeWord(17)
  writeByte(8) // 8-bit precision
  writeWord(height)
  writeWord(width)
  writeByte(3) // 3 komponen: Y, Cb, Cr
  writeByte(1); writeByte(0x11); writeByte(0)
  writeByte(2); writeByte(0x11); writeByte(1)
  writeByte(3); writeByte(0x11); writeByte(1)

  // DHT (Huffman Tables)
  writeDHT(0x00, STD_DC_LUM_NRCODES, STD_DC_LUM_VALUES)
  writeDHT(0x10, STD_AC_LUM_NRCODES, STD_AC_LUM_VALUES)
  writeDHT(0x01, STD_DC_CHROM_NRCODES, STD_DC_CHROM_VALUES)
  writeDHT(0x11, STD_AC_CHROM_NRCODES, STD_AC_CHROM_VALUES)

  // SOS (Start of Scan)
  writeWord(0xffda)
  writeWord(12)
  writeByte(3)
  writeByte(1); writeByte(0x00)
  writeByte(2); writeByte(0x11)
  writeByte(3); writeByte(0x11)
  writeByte(0); writeByte(63); writeByte(0)

  const yBlock = new Float64Array(64)
  const cbBlock = new Float64Array(64)
  const crBlock = new Float64Array(64)
  const temp = new Float64Array(64)
  const outDCT = new Float64Array(64)
  const zz = new Int32Array(64)

  let dcY = 0
  let dcCb = 0
  let dcCr = 0

  const encodeMCU = (block, quantTable, prevDC, dcHT, acHT) => {
    forwardDCTAndQuantize(block, quantTable, temp, outDCT, zz)

    // DPCM pada koefisien DC
    const diff = zz[0] - prevDC
    if (diff === 0) {
      writeBits(dcHT[0])
    } else {
      const pos = 32767 + diff
      writeBits(dcHT[BIT_CATEGORY[pos]])
      writeBits([BIT_CODE[pos], BIT_CATEGORY[pos]])
    }

    // Run-Length Encoding (RLE) + Huffman pada koefisien AC (1..63)
    let endNonZero = 63
    while (endNonZero > 0 && zz[endNonZero] === 0) endNonZero--

    if (endNonZero === 0) {
      writeBits(acHT[0x00]) // EOB (End of Block)
      return zz[0]
    }

    let i = 1
    while (i <= endNonZero) {
      const startZero = i
      while (zz[i] === 0 && i <= endNonZero) i++
      let nrZeroes = i - startZero
      while (nrZeroes >= 16) {
        writeBits(acHT[0xf0]) // ZRL (16 zeroes)
        nrZeroes -= 16
      }
      const pos = 32767 + zz[i]
      const cat = BIT_CATEGORY[pos]
      writeBits(acHT[(nrZeroes << 4) | cat])
      writeBits([BIT_CODE[pos], cat])
      i++
    }

    if (endNonZero !== 63) {
      writeBits(acHT[0x00]) // EOB
    }
    return zz[0]
  }

  for (let yPos = 0; yPos < height; yPos += 8) {
    for (let xPos = 0; xPos < width; xPos += 8) {
      let idx = 0
      for (let dy = 0; dy < 8; dy++) {
        const sy = Math.min(height - 1, yPos + dy)
        for (let dx = 0; dx < 8; dx++) {
          const sx = Math.min(width - 1, xPos + dx)
          const p = (sy * width + sx) * 4
          const r = rgbaData[p]
          const g = rgbaData[p + 1]
          const b = rgbaData[p + 2]

          // Konversi RGB -> YCbCr (ITU-R BT.601) dengan level shift -128
          yBlock[idx] = 0.299 * r + 0.587 * g + 0.114 * b - 128
          cbBlock[idx] = -0.168736 * r - 0.331264 * g + 0.5 * b
          crBlock[idx] = 0.5 * r - 0.418688 * g - 0.081312 * b
          idx++
        }
      }

      dcY = encodeMCU(yBlock, yTable, dcY, YDC_HT, YAC_HT)
      dcCb = encodeMCU(cbBlock, uvTable, dcCb, UVDC_HT, UVAC_HT)
      dcCr = encodeMCU(crBlock, uvTable, dcCr, UVDC_HT, UVAC_HT)
    }
  }

  flushBits()
  writeWord(0xffd9) // EOI (End of Image)
  return new Uint8Array(out)
}
