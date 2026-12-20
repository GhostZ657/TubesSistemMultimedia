import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Film,
  Mic,
  Pause,
  Play,
  RefreshCw,
  Square,
  SwitchCamera,
  Upload,
  Video,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '../utils/format'
import {
  compressImageFile,
  compressVideoFile,
  formatBytes,
  formatDuration,
  getSupportedAudioMime,
  getSupportedVideoMime,
} from '../utils/mediaCompression'
import { Chip, IconBox } from './ui'

const MAX_AUDIO_SEC = 60
const MAX_VIDEO_SEC = 30

export default function MediaCapturePanel({
  draft,
  updateDraft,
  setPhotoFile,
  setAudioFile,
  setVideoFile,
}) {
  // ── Photo state ────────────────────────────────────────────────────────────
  const photoInputRef = useRef(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [photoBusy, setPhotoBusy] = useState(false)

  // ── Voice Note state ───────────────────────────────────────────────────────
  const audioInputRef = useRef(null)
  const audioRecorderRef = useRef(null)
  const audioStreamRef = useRef(null)
  const audioChunksRef = useRef([])
  const audioTimerRef = useRef(null)
  const audioSecRef = useRef(0)
  const [audioPreview, setAudioPreview] = useState('')
  const [isRecordingAudio, setIsRecordingAudio] = useState(false)
  const [audioElapsed, setAudioElapsed] = useState(0)
  const [audioError, setAudioError] = useState('')

  // ── Video state ────────────────────────────────────────────────────────────
  const videoInputRef = useRef(null)
  const liveVideoRef = useRef(null)
  const videoRecorderRef = useRef(null)
  const videoStreamRef = useRef(null)
  const videoChunksRef = useRef([])
  const videoTimerRef = useRef(null)
  const videoSecRef = useRef(0)
  const [videoPreview, setVideoPreview] = useState('')
  const [cameraOpen, setCameraOpen] = useState(false)
  const [facingMode, setFacingMode] = useState('environment')
  const [isRecordingVideo, setIsRecordingVideo] = useState(false)
  const [videoElapsed, setVideoElapsed] = useState(0)
  const [videoCompressPct, setVideoCompressPct] = useState(null)
  const [videoError, setVideoError] = useState('')

  // Cleanup URLs & active media streams on unmount
  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview)
      if (audioPreview) URL.revokeObjectURL(audioPreview)
      if (videoPreview) URL.revokeObjectURL(videoPreview)
      clearInterval(audioTimerRef.current)
      clearInterval(videoTimerRef.current)
      audioStreamRef.current?.getTracks().forEach((t) => t.stop())
      videoStreamRef.current?.getTracks().forEach((t) => t.stop())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Handlers: Photo ────────────────────────────────────────────────────────
  const handlePhotoChange = async (e) => {
    const raw = e.target.files?.[0]
    if (!raw) return
    setPhotoBusy(true)
    const { file: compressed, meta } = await compressImageFile(raw)
    if (photoPreview) URL.revokeObjectURL(photoPreview)
    setPhotoPreview(URL.createObjectURL(compressed))
    setPhotoFile(compressed)
    updateDraft((d) => ({
      photoName: compressed.name,
      mediaMeta: { ...(d.mediaMeta || {}), photo: meta },
    }))
    setPhotoBusy(false)
  }

  const removePhoto = () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview)
    setPhotoPreview('')
    setPhotoFile(null)
    updateDraft((d) => {
      const nextMeta = { ...(d.mediaMeta || {}) }
      delete nextMeta.photo
      return { photoName: '', mediaMeta: nextMeta }
    })
    if (photoInputRef.current) photoInputRef.current.value = ''
  }

  // ── Handlers: Voice Note ───────────────────────────────────────────────────
  const stopAudioStream = () => {
    clearInterval(audioTimerRef.current)
    audioStreamRef.current?.getTracks().forEach((t) => t.stop())
    audioStreamRef.current = null
  }

  const startAudioRecording = async () => {
    setAudioError('')
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setAudioError('Browser ini tidak mendukung perekaman suara langsung. Gunakan tombol Unggah Audio.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          channelCount: 1,
          sampleRate: 16000,
        },
      })
      audioStreamRef.current = stream
      audioChunksRef.current = []
      audioSecRef.current = 0
      setAudioElapsed(0)

      const mimeType = getSupportedAudioMime()
      const options = mimeType
        ? { mimeType, audioBitsPerSecond: 24000 }
        : { audioBitsPerSecond: 24000 }

      const recorder = new MediaRecorder(stream, options)
      audioRecorderRef.current = recorder

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) audioChunksRef.current.push(ev.data)
      }

      recorder.onstop = () => {
        stopAudioStream()
        setIsRecordingAudio(false)
        const finalType = recorder.mimeType || mimeType || 'audio/webm'
        const blob = new Blob(audioChunksRef.current, { type: finalType })
        const duration = Math.max(1, audioSecRef.current)
        if (blob.size > 0) {
          const ext = finalType.includes('mp4') ? '.m4a' : finalType.includes('ogg') ? '.ogg' : '.webm'
          const file = new File([blob], `voicenote-${Date.now()}${ext}`, {
            type: finalType,
            lastModified: Date.now(),
          })
          if (audioPreview) URL.revokeObjectURL(audioPreview)
          setAudioPreview(URL.createObjectURL(file))
          setAudioFile(file)
          updateDraft((d) => ({
            audioName: file.name,
            audioDuration: duration,
            mediaMeta: {
              ...(d.mediaMeta || {}),
              audio: {
                originalSize: file.size,
                compressedSize: file.size,
                savedPercent: 0,
                codec: 'Opus 24kbps (Terkompresi)',
                compressedBy: 'browser-opus-24k',
              },
            },
          }))
        }
      }

      recorder.start(250)
      setIsRecordingAudio(true)
      audioTimerRef.current = setInterval(() => {
        audioSecRef.current += 1
        setAudioElapsed(audioSecRef.current)
        if (audioSecRef.current >= MAX_AUDIO_SEC) {
          if (audioRecorderRef.current?.state === 'recording') {
            audioRecorderRef.current.stop()
          }
        }
      }, 1000)
    } catch {
      stopAudioStream()
      setIsRecordingAudio(false)
      setAudioError('Izin mikrofon ditolak atau perangkat tidak memiliki mikrofon.')
    }
  }

  const stopAudioRecording = () => {
    if (audioRecorderRef.current && audioRecorderRef.current.state === 'recording') {
      audioRecorderRef.current.stop()
    } else {
      stopAudioStream()
      setIsRecordingAudio(false)
    }
  }

  const handleAudioUpload = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    setAudioError('')
    const url = URL.createObjectURL(f)
    if (audioPreview) URL.revokeObjectURL(audioPreview)
    setAudioPreview(url)
    setAudioFile(f)

    const probe = new Audio(url)
    probe.onloadedmetadata = () => {
      const dur = Number.isFinite(probe.duration) ? Math.round(probe.duration) : 0
      updateDraft((d) => ({
        audioName: f.name,
        audioDuration: dur,
        mediaMeta: {
          ...(d.mediaMeta || {}),
          audio: {
            originalSize: f.size,
            compressedSize: f.size,
            savedPercent: 0,
            codec: f.type || 'audio',
            compressedBy: 'browser-direct',
          },
        },
      }))
    }
    probe.onerror = () => {
      updateDraft((d) => ({
        audioName: f.name,
        audioDuration: 0,
        mediaMeta: {
          ...(d.mediaMeta || {}),
          audio: {
            originalSize: f.size,
            compressedSize: f.size,
            savedPercent: 0,
            codec: f.type || 'audio',
            compressedBy: 'browser-direct',
          },
        },
      }))
    }
  }

  const removeAudio = () => {
    if (audioPreview) URL.revokeObjectURL(audioPreview)
    setAudioPreview('')
    setAudioFile(null)
    setAudioElapsed(0)
    updateDraft((d) => {
      const nextMeta = { ...(d.mediaMeta || {}) }
      delete nextMeta.audio
      return { audioName: '', audioDuration: 0, mediaMeta: nextMeta }
    })
    if (audioInputRef.current) audioInputRef.current.value = ''
  }

  // ── Handlers: Video ────────────────────────────────────────────────────────
  const closeCamera = () => {
    clearInterval(videoTimerRef.current)
    videoStreamRef.current?.getTracks().forEach((t) => t.stop())
    videoStreamRef.current = null
    setIsRecordingVideo(false)
    setCameraOpen(false)
  }

  const openCamera = async (mode = facingMode) => {
    setVideoError('')
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setVideoError('Browser ini tidak mendukung perekaman video langsung. Gunakan tombol Unggah Video.')
      return
    }
    try {
      videoStreamRef.current?.getTracks().forEach((t) => t.stop())
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: mode },
          width: { ideal: 640, max: 1280 },
          height: { ideal: 480, max: 720 },
          frameRate: { ideal: 24, max: 30 },
        },
        audio: { echoCancellation: true, noiseSuppression: true },
      })
      videoStreamRef.current = stream
      setCameraOpen(true)
      requestAnimationFrame(() => {
        if (liveVideoRef.current) {
          liveVideoRef.current.srcObject = stream
        }
      })
    } catch {
      closeCamera()
      setVideoError('Izin kamera ditolak atau kamera tidak tersedia.')
    }
  }

  const switchCamera = () => {
    const next = facingMode === 'environment' ? 'user' : 'environment'
    setFacingMode(next)
    if (cameraOpen && !isRecordingVideo) openCamera(next)
  }

  const startVideoRecording = () => {
    if (!videoStreamRef.current) return
    videoChunksRef.current = []
    videoSecRef.current = 0
    setVideoElapsed(0)

    const mimeType = getSupportedVideoMime()
    const options = mimeType
      ? { mimeType, videoBitsPerSecond: 450000, audioBitsPerSecond: 32000 }
      : { videoBitsPerSecond: 450000, audioBitsPerSecond: 32000 }

    const recorder = new MediaRecorder(videoStreamRef.current, options)
    videoRecorderRef.current = recorder

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) videoChunksRef.current.push(ev.data)
    }

    recorder.onstop = () => {
      const finalType = recorder.mimeType || mimeType || 'video/webm'
      const blob = new Blob(videoChunksRef.current, { type: finalType })
      const duration = Math.max(1, videoSecRef.current)
      closeCamera()
      if (blob.size > 0) {
        const ext = finalType.includes('mp4') ? '.mp4' : '.webm'
        const file = new File([blob], `video-darurat-${Date.now()}${ext}`, {
          type: finalType,
          lastModified: Date.now(),
        })
        if (videoPreview) URL.revokeObjectURL(videoPreview)
        setVideoPreview(URL.createObjectURL(file))
        setVideoFile(file)
        updateDraft((d) => ({
          videoName: file.name,
          videoDuration: duration,
          mediaMeta: {
            ...(d.mediaMeta || {}),
            video: {
              originalSize: file.size,
              compressedSize: file.size,
              savedPercent: 0,
              codec: '480p 450kbps (Hemat Kuota)',
              compressedBy: 'browser-live-450k',
            },
          },
        }))
      }
    }

    recorder.start(250)
    setIsRecordingVideo(true)
    videoTimerRef.current = setInterval(() => {
      videoSecRef.current += 1
      setVideoElapsed(videoSecRef.current)
      if (videoSecRef.current >= MAX_VIDEO_SEC) {
        if (videoRecorderRef.current?.state === 'recording') {
          videoRecorderRef.current.stop()
        }
      }
    }, 1000)
  }

  const stopVideoRecording = () => {
    if (videoRecorderRef.current && videoRecorderRef.current.state === 'recording') {
      videoRecorderRef.current.stop()
    }
  }

  const handleVideoUpload = async (e) => {
    const raw = e.target.files?.[0]
    if (!raw) return
    setVideoError('')
    setVideoCompressPct(1)
    const { file: compressed, duration, meta } = await compressVideoFile(raw, {
      onProgress: (pct) => setVideoCompressPct(pct),
    })
    setVideoCompressPct(null)
    if (videoPreview) URL.revokeObjectURL(videoPreview)
    setVideoPreview(URL.createObjectURL(compressed))
    setVideoFile(compressed)
    updateDraft((d) => ({
      videoName: compressed.name,
      videoDuration: duration,
      mediaMeta: { ...(d.mediaMeta || {}), video: meta },
    }))
  }

  const removeVideo = () => {
    if (videoPreview) URL.revokeObjectURL(videoPreview)
    setVideoPreview('')
    setVideoFile(null)
    setVideoElapsed(0)
    updateDraft((d) => {
      const nextMeta = { ...(d.mediaMeta || {}) }
      delete nextMeta.video
      return { videoName: '', videoDuration: 0, mediaMeta: nextMeta }
    })
    if (videoInputRef.current) videoInputRef.current.value = ''
  }

  const photoMeta = draft.mediaMeta?.photo
  const audioMeta = draft.mediaMeta?.audio
  const videoMeta = draft.mediaMeta?.video

  return (
    <div className="space-y-3 border-t border-mist pt-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-extrabold uppercase tracking-wide text-mute">
          Bukti Multimedia (Kompresi Otomatis)
        </p>
        <Chip tone="green" className="text-[10px]">
          Hemat Penyimpanan
        </Chip>
      </div>

      {/* 1. FOTO KEJADIAN */}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoChange}
        className="sr-only"
        id="foto"
      />
      {draft.photoName ? (
        <div className="flex items-center gap-3 rounded-xl bg-mist p-2.5">
          {photoPreview ? (
            <img
              src={photoPreview}
              alt="Pratinjau foto kejadian"
              className="h-12 w-12 shrink-0 rounded-lg object-cover"
            />
          ) : (
            <IconBox icon={Camera} tone="slate" />
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{draft.photoName}</p>
            {photoMeta && (
              <p className="text-xs text-ok font-semibold">
                {formatBytes(photoMeta.compressedSize)}
                {photoMeta.savedPercent > 0 &&
                  ` (dari ${formatBytes(photoMeta.originalSize)} • hemat ${photoMeta.savedPercent}%)`}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={removePhoto}
            aria-label="Hapus foto"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-mist2"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <label
          htmlFor="foto"
          className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-mist px-3 text-sm font-bold text-ink hover:bg-mist2"
        >
          <Camera className={cn('h-4 w-4 text-siaga', photoBusy && 'animate-spin')} aria-hidden="true" />
          {photoBusy ? 'Mengompresi foto…' : '+ Lampirkan Foto Kejadian'}
        </label>
      )}

      {/* 2. VOICE NOTE */}
      <input
        ref={audioInputRef}
        type="file"
        accept="audio/*"
        onChange={handleAudioUpload}
        className="sr-only"
        id="voicenote-file"
      />
      {draft.audioName ? (
        <div className="space-y-2 rounded-xl bg-mist p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-siaga-soft text-siaga">
                <Mic className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">
                  Voice Note ({formatDuration(draft.audioDuration)})
                </p>
                <p className="text-xs font-semibold text-ok">
                  {audioMeta ? `${formatBytes(audioMeta.compressedSize)} • ${audioMeta.codec}` : draft.audioName}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={removeAudio}
              aria-label="Hapus voice note"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-mist2"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {audioPreview && (
            <audio controls src={audioPreview} className="h-9 w-full" preload="metadata" />
          )}
        </div>
      ) : isRecordingAudio ? (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-siaga-soft p-3 ring-2 ring-siaga">
          <div className="flex items-center gap-2.5">
            <span className="h-3 w-3 animate-ping rounded-full bg-siaga" aria-hidden="true" />
            <div>
              <p className="text-sm font-extrabold text-siaga">
                Merekam Suara… {formatDuration(audioElapsed)} / {formatDuration(MAX_AUDIO_SEC)}
              </p>
              <p className="text-xs text-siaga-dark">Kompresi Opus 24kbps aktif</p>
            </div>
          </div>
          <button
            type="button"
            onClick={stopAudioRecording}
            className="flex min-h-10 items-center gap-1.5 rounded-xl bg-siaga px-3.5 text-xs font-extrabold text-white hover:bg-siaga-dark"
          >
            <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" /> Selesai
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={startAudioRecording}
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-siaga-soft px-3 text-sm font-bold text-siaga hover:bg-siaga/15"
          >
            <Mic className="h-4 w-4" aria-hidden="true" /> Rekam Voice Note
          </button>
          <label
            htmlFor="voicenote-file"
            className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-mist px-3 text-sm font-bold text-ink hover:bg-mist2"
          >
            <Upload className="h-4 w-4 text-mute" aria-hidden="true" /> Unggah Audio
          </label>
        </div>
      )}
      {audioError && (
        <p role="status" className="flex items-start gap-1.5 text-xs font-semibold text-siaga">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {audioError}
        </p>
      )}

      {/* 3. VIDEO KEJADIAN */}
      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        onChange={handleVideoUpload}
        className="sr-only"
        id="video-file"
      />
      {draft.videoName ? (
        <div className="space-y-2 rounded-xl bg-mist p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                <Film className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">
                  Video Kejadian {draft.videoDuration > 0 ? `(${formatDuration(draft.videoDuration)})` : ''}
                </p>
                {videoMeta && (
                  <p className="text-xs font-semibold text-ok">
                    {formatBytes(videoMeta.compressedSize)}
                    {videoMeta.savedPercent > 0 &&
                      ` (dari ${formatBytes(videoMeta.originalSize)} • hemat ${videoMeta.savedPercent}%)`}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={removeVideo}
              aria-label="Hapus video"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-mist2"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {videoPreview && (
            <video
              controls
              playsInline
              src={videoPreview}
              className="max-h-48 w-full rounded-lg bg-ink object-contain"
            />
          )}
        </div>
      ) : cameraOpen ? (
        <div className="space-y-2.5 overflow-hidden rounded-xl bg-ink p-3 text-white">
          <div className="relative overflow-hidden rounded-lg bg-black">
            <video
              ref={liveVideoRef}
              autoPlay
              muted
              playsInline
              className="h-48 w-full object-cover"
            />
            <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-full bg-black/70 px-2.5 py-1 text-xs font-bold">
              <span
                className={cn(
                  'h-2 w-2 rounded-full',
                  isRecordingVideo ? 'animate-ping bg-siaga' : 'bg-ok',
                )}
              />
              {isRecordingVideo
                ? `REC ${formatDuration(videoElapsed)} / ${formatDuration(MAX_VIDEO_SEC)}`
                : 'Kamera Siap (480p Terkompresi)'}
            </div>
            {!isRecordingVideo && (
              <button
                type="button"
                onClick={switchCamera}
                aria-label="Ganti kamera"
                className="absolute right-2.5 top-2.5 grid h-9 w-9 place-items-center rounded-full bg-black/70 text-white hover:bg-black"
              >
                <SwitchCamera className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={closeCamera}
              className="min-h-10 rounded-xl bg-white/15 px-3.5 text-xs font-bold hover:bg-white/25"
            >
              Batal
            </button>
            {isRecordingVideo ? (
              <button
                type="button"
                onClick={stopVideoRecording}
                className="flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-siaga px-4 text-xs font-extrabold text-white"
              >
                <Square className="h-3.5 w-3.5 fill-current" /> Hentikan & Simpan Video
              </button>
            ) : (
              <button
                type="button"
                onClick={startVideoRecording}
                className="flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-siaga px-4 text-xs font-extrabold text-white"
              >
                <Video className="h-4 w-4" /> Mulai Rekam (Maks {MAX_VIDEO_SEC}d)
              </button>
            )}
          </div>
        </div>
      ) : videoCompressPct !== null ? (
        <div className="space-y-2 rounded-xl bg-brand-soft p-3">
          <div className="flex items-center justify-between text-xs font-bold text-brand">
            <span className="flex items-center gap-1.5">
              <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Mengompresi video agar hemat penyimpanan…
            </span>
            <span>{videoCompressPct}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white">
            <div
              className="h-full rounded-full bg-brand transition-all duration-200"
              style={{ width: `${videoCompressPct}%` }}
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => openCamera(facingMode)}
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-soft px-3 text-sm font-bold text-brand hover:bg-mist2"
          >
            <Video className="h-4 w-4" aria-hidden="true" /> Rekam Video Langsung
          </button>
          <label
            htmlFor="video-file"
            className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-mist px-3 text-sm font-bold text-ink hover:bg-mist2"
          >
            <Film className="h-4 w-4 text-mute" aria-hidden="true" /> Unggah Video
          </label>
        </div>
      )}
      {videoError && (
        <p role="status" className="flex items-start gap-1.5 text-xs font-semibold text-siaga">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {videoError}
        </p>
      )}
    </div>
  )
}
