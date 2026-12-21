import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { decodeVideoKsVid } from '../utils/codecs/videoDeltaCodec'

/**
 * Pemutar video universal:
 * - Jika berkas berformat .ksvid (hasil kompresi manual Temporal Delta + RGB444 + RLE),
 *   men-decode frame dan memutarnya di <canvas>.
 * - Jika format standar (.mp4 / .webm), menggunakan elemen <video> HTML5.
 */
export default function CompressedVideoPlayer({ src, fileName = '', className = '' }) {
  const isKsVid = /\.ksvid(\?|$)/i.test(fileName) || /\.ksvid(\?|$)/i.test(src) || src.startsWith('blob:') && fileName.endsWith('.ksvid')
  const canvasRef = useRef(null)
  const [decoded, setDecoded] = useState(null)
  const [playing, setPlaying] = useState(false)
  const [frameIdx, setFrameIdx] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isKsVid || !src) return
    let cancelled = false
    setError('')
    setDecoded(null)
    setFrameIdx(0)
    setPlaying(false)

    fetch(src)
      .then((res) => res.arrayBuffer())
      .then((buf) => {
        if (cancelled) return
        const data = decodeVideoKsVid(buf)
        setDecoded(data)
      })
      .catch(() => {
        if (!cancelled) setError('Gagal memutar video KSVID.')
      })

    return () => {
      cancelled = true
    }
  }, [isKsVid, src])

  useEffect(() => {
    if (!decoded || !canvasRef.current) return
    const ctx = canvasRef.current.getContext('2d')
    const frame = decoded.frames[frameIdx]
    if (frame) {
      ctx.putImageData(frame, 0, 0)
    }
  }, [decoded, frameIdx])

  useEffect(() => {
    if (!playing || !decoded || decoded.frames.length === 0) return
    const intervalMs = Math.max(40, Math.round(1000 / decoded.fps))
    const id = setInterval(() => {
      setFrameIdx((prev) => {
        if (prev + 1 >= decoded.frames.length) {
          setPlaying(false)
          return 0
        }
        return prev + 1
      })
    }, intervalMs)
    return () => clearInterval(id)
  }, [playing, decoded])

  if (!isKsVid) {
    return (
      <video
        controls
        playsInline
        src={src}
        preload="metadata"
        className={className || 'max-h-60 w-full rounded-xl bg-ink object-contain'}
      />
    )
  }

  if (error) {
    return <p className="rounded-lg bg-siaga-soft p-2 text-xs font-semibold text-siaga">{error}</p>
  }

  if (!decoded) {
    return (
      <div className="flex h-36 items-center justify-center rounded-xl bg-ink text-xs font-semibold text-white">
        Mendekode frame KSVID1…
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl bg-ink text-white">
      <canvas
        ref={canvasRef}
        width={decoded.width}
        height={decoded.height}
        className="mx-auto max-h-56 w-full object-contain"
      />
      <div className="flex items-center gap-2.5 bg-black/60 px-3 py-2">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? 'Jeda video' : 'Putar video'}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-ink hover:bg-mist"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" />}
        </button>
        <input
          type="range"
          min={0}
          max={Math.max(0, decoded.frames.length - 1)}
          value={frameIdx}
          onChange={(e) => {
            setPlaying(false)
            setFrameIdx(Number(e.target.value))
          }}
          className="h-1.5 flex-1 cursor-pointer accent-siaga"
        />
        <span className="shrink-0 font-mono text-[11px] font-semibold">
          {frameIdx + 1}/{decoded.frames.length}f ({decoded.fps}fps)
        </span>
      </div>
    </div>
  )
}
