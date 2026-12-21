import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '../utils/format'
import { Chip } from './ui'

/**
 * Pemutar Video Contoh Pertolongan Pertama (P3K):
 * 1. Jika file video asli (.mp4/.webm) tersedia di `guide.videoUrl` (mis. /videos/p3k-cpr.mp4),
 *    otomatis menampilkan pemutar <video controls> native.
 * 2. Jika belum ada file MP4 eksternal (atau offline), otomatis menjalankan Video Demonstrasi
 *    Animasi Interaktif (HTML5 Canvas + Panduan Langkah + Metronom CPR 110 BPM + Suara TTS Indonesia).
 */
export default function FirstAidVideoPlayer({ guide, autoPlay = false, compact = false }) {
  const [nativeVideoReady, setNativeVideoReady] = useState(false)
  const [playing, setPlaying] = useState(autoPlay)
  const [stepIdx, setStepIdx] = useState(0)
  const [stepProgress, setStepProgress] = useState(0)
  const [voiceGuide, setVoiceGuide] = useState(false)
  const canvasRef = useRef(null)
  const animRef = useRef(null)
  const lastTickRef = useRef(0)

  const steps = guide?.steps || []
  const STEP_DURATION_MS = 5500

  // Reset saat panduan berubah
  useEffect(() => {
    setStepIdx(0)
    setStepProgress(0)
    setPlaying(autoPlay)
    setNativeVideoReady(false)
  }, [guide?.id, autoPlay])

  // Optional Indonesian TTS voice narration per step
  useEffect(() => {
    if (!voiceGuide || !playing || nativeVideoReady || typeof window === 'undefined' || !window.speechSynthesis) {
      return
    }
    try {
      window.speechSynthesis.cancel()
      const text = steps[stepIdx]
      if (text) {
        const utter = new SpeechSynthesisUtterance(`Langkah ${stepIdx + 1}. ${text}`)
        utter.lang = 'id-ID'
        utter.rate = 1.02
        window.speechSynthesis.speak(utter)
      }
    } catch { /* abaikan jika TTS tidak didukung */ }
    return () => {
      try {
        window.speechSynthesis?.cancel()
      } catch { /* abaikan */ }
    }
  }, [stepIdx, voiceGuide, playing, nativeVideoReady, steps])

  // Render animasi medis di Canvas
  useEffect(() => {
    if (nativeVideoReady) return
    let active = true

    const render = (now) => {
      if (!active) return
      if (!lastTickRef.current) lastTickRef.current = now
      const dt = now - lastTickRef.current
      lastTickRef.current = now

      if (playing && steps.length > 0) {
        setStepProgress((prev) => {
          const next = prev + dt / STEP_DURATION_MS
          if (next >= 1) {
            setStepIdx((s) => (s + 1) % steps.length)
            return 0
          }
          return next
        })
      }

      const canvas = canvasRef.current
      if (canvas) {
        const ctx = canvas.getContext('2d')
        drawScene(ctx, canvas.width, canvas.height, guide?.animType || 'cpr', now / 1000, stepIdx, steps.length)
      }
      animRef.current = requestAnimationFrame(render)
    }

    animRef.current = requestAnimationFrame(render)
    return () => {
      active = false
      if (animRef.current) cancelAnimationFrame(animRef.current)
    }
  }, [nativeVideoReady, playing, guide?.animType, stepIdx, steps.length])

  if (!guide) return null

  return (
    <div className="overflow-hidden rounded-2xl border border-mist2 bg-ink text-white shadow-card">
      {/* Header label */}
      <div className="flex items-center justify-between gap-2 bg-slate-900/90 px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <Video className="h-4 w-4 shrink-0 text-siaga-bright" aria-hidden="true" />
          <p className="truncate text-xs font-extrabold tracking-wide">
            VIDEO CONTOH PENANGANAN: {guide.title.toUpperCase()}
          </p>
        </div>
        <Chip tone="red" className="shrink-0 py-0.5 text-[10px]">
          {guide.videoDuration || '00:40'}
        </Chip>
      </div>

      {/* Probe native MP4 video silently; if present, show native video player */}
      {guide.videoUrl && (
        <video
          src={guide.videoUrl}
          controls
          playsInline
          preload="metadata"
          onLoadedData={() => setNativeVideoReady(true)}
          onError={() => setNativeVideoReady(false)}
          className={cn('w-full bg-black', nativeVideoReady ? 'block max-h-60' : 'hidden')}
        />
      )}

      {/* Interactive Animated Demonstration Player (fallback / offline ready) */}
      {!nativeVideoReady && (
        <div>
          <div className="relative bg-gradient-to-b from-slate-900 to-ink">
            <canvas
              ref={canvasRef}
              width={640}
              height={compact ? 250 : 290}
              className="block w-full"
              aria-label={`Demonstrasi visual pertolongan pertama untuk ${guide.title}`}
            />

            {/* Overlay caption langkah aktif */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/75 to-transparent px-4 pb-3 pt-8">
              <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-amber-300">
                <span>
                  LANGKAH {stepIdx + 1} DARI {steps.length}
                </span>
                {guide.keyMetric && <span className="truncate pl-2 text-white/80">{guide.keyMetric}</span>}
              </div>
              <p className="text-sm font-semibold leading-snug text-white">
                {steps[stepIdx]}
              </p>
            </div>
          </div>

          {/* Progress segments */}
          <div className="grid gap-1 bg-slate-900 px-3 pt-2" style={{ gridTemplateColumns: `repeat(${Math.max(1, steps.length)}, minmax(0, 1fr))` }}>
            {steps.map((_, idx) => {
              const fill = idx < stepIdx ? 100 : idx === stepIdx ? Math.round(stepProgress * 100) : 0
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setStepIdx(idx)
                    setStepProgress(0)
                  }}
                  aria-label={`Lompat ke langkah ${idx + 1}`}
                  className="h-1.5 overflow-hidden rounded-full bg-white/20"
                >
                  <div className="h-full bg-siaga-bright transition-all duration-100" style={{ width: `${fill}%` }} />
                </button>
              )
            })}
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between gap-2 bg-slate-900 px-3.5 py-2.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setStepIdx((s) => (s - 1 + steps.length) % steps.length)
                  setStepProgress(0)
                }}
                aria-label="Langkah sebelumnya"
                className="grid h-8 w-8 place-items-center rounded-lg bg-white/10 hover:bg-white/20"
              >
                <SkipBack className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="flex h-8 items-center gap-1.5 rounded-lg bg-siaga px-3 text-xs font-extrabold text-white hover:bg-siaga-dark"
              >
                {playing ? (
                  <>
                    <Pause className="h-3.5 w-3.5" /> Jeda
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" /> Putar Demo
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setStepIdx((s) => (s + 1) % steps.length)
                  setStepProgress(0)
                }}
                aria-label="Langkah berikutnya"
                className="grid h-8 w-8 place-items-center rounded-lg bg-white/10 hover:bg-white/20"
              >
                <SkipForward className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setVoiceGuide((v) => !v)}
              className={cn(
                'flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold',
                voiceGuide ? 'bg-ok text-white' : 'bg-white/10 text-white/80 hover:bg-white/20',
              )}
            >
              {voiceGuide ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              {voiceGuide ? 'Suara Aktif' : 'Panduan Suara'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function drawScene(ctx, w, h, animType, t, stepIdx) {
  ctx.clearRect(0, 0, w, h)

  // Subtle grid background
  ctx.strokeStyle = 'rgba(255,255,255,0.05)'
  ctx.lineWidth = 1
  for (let x = 0; x < w; x += 32) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
    ctx.stroke()
  }
  for (let y = 0; y < h; y += 32) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
    ctx.stroke()
  }

  const cx = w / 2
  const groundY = h * 0.64

  // Ground surface
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(80, groundY)
  ctx.lineTo(w - 80, groundY)
  ctx.stroke()

  if (animType === 'cpr') {
    // 110 BPM = 1.833 Hz
    const beat = Math.sin(t * Math.PI * 2 * 1.83)
    const press = Math.max(0, beat) * 14

    // Supine victim body
    ctx.fillStyle = '#38bdf8'
    ctx.beginPath()
    ctx.arc(cx - 115, groundY - 18, 18, 0, Math.PI * 2)
    ctx.fill()

    // Torso
    ctx.fillStyle = '#0ea5e9'
    ctx.beginPath()
    ctx.roundRect(cx - 90, groundY - 30 + press * 0.45, 110, 28 - press * 0.45, 12)
    ctx.fill()

    // Legs
    ctx.fillStyle = '#0284c7'
    ctx.beginPath()
    ctx.roundRect(cx + 24, groundY - 22, 115, 20, 10)
    ctx.fill()

    // Rescuer hands compressing center of chest
    const handY = groundY - 68 + press
    ctx.strokeStyle = '#fbbf24'
    ctx.lineWidth = 6
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(cx - 55, handY - 42)
    ctx.lineTo(cx - 35, handY)
    ctx.stroke()

    ctx.fillStyle = '#fbbf24'
    ctx.beginPath()
    ctx.roundRect(cx - 48, handY - 4, 26, 12, 6)
    ctx.fill()

    // Pulse ring on sternum
    ctx.strokeStyle = `rgba(239, 68, 68, ${0.4 + Math.max(0, beat) * 0.6})`
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(cx - 35, groundY - 22 + press * 0.4, 14 + Math.max(0, beat) * 10, 0, Math.PI * 2)
    ctx.stroke()

    drawBadge(ctx, cx + 120, 38, 'RITME 110 BPM', '#ef4444')
  } else if (animType === 'faint') {
    const lift = Math.sin(t * 1.5) * 4
    // Head & torso flat
    ctx.fillStyle = '#38bdf8'
    ctx.beginPath()
    ctx.arc(cx - 115, groundY - 18, 18, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#0ea5e9'
    ctx.beginPath()
    ctx.roundRect(cx - 92, groundY - 26, 105, 24, 10)
    ctx.fill()

    // Elevated legs (~30 cm)
    ctx.save()
    ctx.translate(cx + 12, groundY - 14)
    ctx.rotate((-24 * Math.PI) / 180)
    ctx.fillStyle = '#22c55e'
    ctx.beginPath()
    ctx.roundRect(0, -10 + lift * 0.3, 115, 20, 10)
    ctx.fill()
    ctx.restore()

    drawBadge(ctx, cx + 115, 38, 'TINGGIKAN KAKI ±30 CM', '#22c55e')
  } else if (animType === 'bleeding') {
    const pulse = Math.abs(Math.sin(t * 2.5))
    // Injured arm/limb
    ctx.fillStyle = '#0ea5e9'
    ctx.beginPath()
    ctx.roundRect(cx - 110, groundY - 36, 220, 26, 12)
    ctx.fill()

    // Clean sterile cloth pad
    ctx.fillStyle = '#f8fafc'
    ctx.beginPath()
    ctx.roundRect(cx - 26, groundY - 44, 52, 16, 6)
    ctx.fill()

    // Direct pressure arrow
    const arrowOffset = pulse * 10
    ctx.strokeStyle = '#ef4444'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(cx, groundY - 96 + arrowOffset)
    ctx.lineTo(cx, groundY - 52 + arrowOffset)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(cx - 10, groundY - 62 + arrowOffset)
    ctx.lineTo(cx, groundY - 50 + arrowOffset)
    ctx.lineTo(cx + 10, groundY - 62 + arrowOffset)
    ctx.stroke()

    drawBadge(ctx, cx + 110, 38, 'TEKAN LANGSUNG LUKA', '#ef4444')
  } else if (animType === 'choking') {
    const thrust = Math.max(0, Math.sin(t * 3.2)) * 12
    // Victim leaning slightly forward
    ctx.fillStyle = '#38bdf8'
    ctx.beginPath()
    ctx.arc(cx - 25, groundY - 118, 16, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#0ea5e9'
    ctx.beginPath()
    ctx.roundRect(cx - 34, groundY - 98, 28, 72, 12)
    ctx.fill()

    // Rescuer behind performing back blow / Heimlich
    ctx.fillStyle = '#fbbf24'
    ctx.beginPath()
    ctx.arc(cx + 30 - thrust * 0.4, groundY - 122, 16, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.roundRect(cx + 16 - thrust * 0.4, groundY - 102, 28, 76, 12)
    ctx.fill()

    drawBadge(ctx, cx + 110, 38, stepIdx % 2 === 0 ? '5 TEPUKAN PUNGGUNG' : '5 HENTAKAN PERUT', '#f59e0b')
  } else if (animType === 'burn') {
    // Arm under cool running water
    ctx.fillStyle = '#0ea5e9'
    ctx.beginPath()
    ctx.roundRect(cx - 95, groundY - 30, 190, 22, 10)
    ctx.fill()

    // Water droplets
    ctx.fillStyle = '#38bdf8'
    for (let i = 0; i < 6; i++) {
      const dy = ((t * 90 + i * 18) % 65)
      ctx.beginPath()
      ctx.arc(cx - 25 + i * 10, groundY - 98 + dy, 4, 0, Math.PI * 2)
      ctx.fill()
    }
    drawBadge(ctx, cx + 110, 38, 'ALIRI AIR ±20 MENIT', '#0ea5e9')
  } else if (animType === 'fracture') {
    // Limb + rigid splint + straps
    ctx.fillStyle = '#0ea5e9'
    ctx.beginPath()
    ctx.roundRect(cx - 105, groundY - 38, 210, 24, 10)
    ctx.fill()
    ctx.fillStyle = '#fbbf24'
    ctx.beginPath()
    ctx.roundRect(cx - 95, groundY - 14, 190, 10, 4)
    ctx.fill()
    // Straps
    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(cx - 60, groundY - 40, 10, 38)
    ctx.fillRect(cx + 50, groundY - 40, 10, 38)

    drawBadge(ctx, cx + 110, 38, 'PASANG BIDAI PENOPANG', '#f59e0b')
  } else if (animType === 'fire') {
    // Smoke layer at top
    ctx.fillStyle = 'rgba(148, 163, 184, 0.32)'
    ctx.fillRect(60, 16, w - 120, 42)
    // Low-crawling person moving toward exit
    const crawlX = cx - 80 + ((t * 45) % 130)
    ctx.fillStyle = '#22c55e'
    ctx.beginPath()
    ctx.roundRect(crawlX, groundY - 22, 68, 18, 9)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(crawlX + 74, groundY - 16, 11, 0, Math.PI * 2)
    ctx.fill()

    drawBadge(ctx, cx + 105, 38, 'MERUNDUK DI BAWAH ASAP', '#ef4444')
  } else {
    // Quake: Drop, Cover, Hold On under sturdy desk
    const shake = Math.sin(t * 24) * 3
    // Desk
    ctx.fillStyle = '#94a3b8'
    ctx.fillRect(cx - 75 + shake, groundY - 78, 150, 12)
    ctx.fillRect(cx - 68 + shake, groundY - 66, 10, 66)
    ctx.fillRect(cx + 58 + shake, groundY - 66, 10, 66)

    // Person crouching under desk
    ctx.fillStyle = '#22c55e'
    ctx.beginPath()
    ctx.arc(cx - 12, groundY - 38, 13, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.roundRect(cx - 28, groundY - 26, 46, 24, 10)
    ctx.fill()

    drawBadge(ctx, cx + 100, 38, 'DROP • COVER • HOLD ON', '#38bdf8')
  }
}

function drawBadge(ctx, x, y, text, color) {
  ctx.font = 'bold 11px sans-serif'
  const pad = 10
  const tw = ctx.measureText(text).width
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.roundRect(x - tw / 2 - pad, y - 12, tw + pad * 2, 24, 12)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x, y)
}
