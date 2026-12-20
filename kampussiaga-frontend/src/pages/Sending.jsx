import { Check, LockKeyhole, Navigation, RadioTower, RefreshCw, ShieldCheck, X, Circle } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import Toast from '../components/Toast'
import { Chip } from '../components/ui'
import { useApp } from '../context/AppContext'
import { conditions } from '../data/mock'
import { describeLocation } from '../utils/location'
import { cn } from '../utils/format'

const CANCEL_MS = 5000
const TOTAL_MS = 6500

export default function Sending() {
  const { draft, addReport, consumeFailure, notify } = useApp()
  const navigate = useNavigate()
  const [elapsed, setElapsed] = useState(0)
  const draftRef = useRef(draft)

  useEffect(() => {
    const start = Date.now()
    const tick = setInterval(() => setElapsed(Date.now() - start), 100)
    const finish = setTimeout(async () => {
      if (consumeFailure()) { navigate('/laporan/gagal', { replace: true }); return }
      const report = await addReport(draftRef.current)
      navigate('/laporan/berhasil', { replace: true, state: { id: report.id } })
    }, TOTAL_MS)
    return () => { clearInterval(tick); clearTimeout(finish) }
  }, [addReport, consumeFailure, navigate])

  const d = draftRef.current
  if (!d.condition) return <Navigate to="/laporan/baru" replace />

  const cond = conditions.find((c) => c.key === d.condition)
  const loc = describeLocation(d)
  const cancellable = elapsed < CANCEL_MS
  const secs = Math.max(0, Math.ceil((CANCEL_MS - elapsed) / 1000))
  const progress = Math.min(1, elapsed / TOTAL_MS)
  const step = elapsed < 1000 ? 1 : elapsed < CANCEL_MS ? 2 : 3
  const R = 78
  const C = 2 * Math.PI * R

  const cancel = () => {
    notify('Pengiriman dibatalkan. Draf laporan Anda tetap tersimpan.')
    navigate('/laporan/baru', { replace: true })
  }

  const steps = [
    { title: 'Membaca koordinat GPS kampus', sub: `Akurasi ±${loc.live ? Math.round(loc.accuracy) : 3} meter • Selesai`, badge: '100%' },
    { title: `Menghubungkan ke ${cond.team}`, sub: 'Sedang berlangsung...', badge: 'AKTIF' },
    { title: 'Konfirmasi penerimaan posko', sub: 'Menunggu respons posko', badge: 'Antre' },
  ]

  return (
    <>
      <header className="flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-siaga text-white"><ShieldCheck className="h-5 w-5" aria-hidden="true" /></span>
          <div className="leading-tight"><p className="font-extrabold">KampusSiaga</p><p className="text-[11px] font-bold tracking-wide text-mute">UNIVERSITAS TERPADU</p></div>
        </div>
        <Chip tone="blue" className="text-[11px]"><span className="h-2 w-2 rounded-full bg-siaga" aria-hidden="true" /> ENKRIPSI AES-256</Chip>
      </header>

      <div className="space-y-5 px-5 pb-8" aria-busy="true">
        <section className="rounded-3xl bg-white p-5 shadow-card">
          <div className="relative mx-auto mt-3 grid h-52 w-52 place-items-center" role="progressbar" aria-label="Kemajuan pengiriman laporan" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
            <span className="animate-sos absolute inset-3 rounded-full bg-siaga/20" aria-hidden="true" />
            <svg viewBox="0 0 180 180" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
              <circle cx="90" cy="90" r={R} fill="none" stroke="#e8eefc" strokeWidth="6" />
              <circle cx="90" cy="90" r={R} fill="none" stroke="#111d3b" strokeWidth="6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - progress)} />
            </svg>
            <div className="grid h-32 w-32 place-items-center rounded-full bg-siaga text-white shadow-lg">
              <span className="flex flex-col items-center gap-1"><RadioTower className="h-9 w-9" aria-hidden="true" /><span className="text-xs font-extrabold tracking-wide">TX LIVE</span></span>
            </div>
          </div>
          <h1 className="mt-4 text-center text-2xl font-extrabold">Mengirim Laporan...</h1>
          <p className="mx-auto mt-1 max-w-xs text-center text-sm text-mute">Mohon tunggu, laporan sedang diproses dan dienkripsi ke Posko Siaga Kampus.</p>

          <ol className="mt-5 space-y-3 rounded-2xl bg-mist p-4">
            {steps.map((s, i) => {
              const n = i + 1
              const state = n < step ? 'done' : n === step ? 'active' : 'wait'
              return (
                <li key={s.title} className={cn('flex items-center gap-3', state === 'wait' && 'opacity-60')}>
                  <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-full', state === 'done' && 'bg-mist2 text-ink', state === 'active' && 'bg-siaga text-white', state === 'wait' && 'border-2 border-slate-300 text-slate-400')}>
                    {state === 'done' ? <Check className="h-4 w-4" aria-hidden="true" /> : state === 'active' ? <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Circle className="h-3 w-3" aria-hidden="true" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-bold leading-tight">{s.title}</p>
                    <p className={cn('text-xs', state === 'active' ? 'font-semibold text-siaga' : 'text-mute')}>{state === 'wait' ? s.sub : n === 1 ? s.sub : state === 'done' ? 'Terhubung' : s.sub}</p>
                  </div>
                  <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-bold', state === 'active' ? 'bg-siaga-soft text-siaga' : 'bg-mist2 text-mute')}>
                    {state === 'done' ? '100%' : state === 'active' ? 'AKTIF' : 'Antre'}
                  </span>
                </li>
              )
            })}
            <li className="flex items-center gap-2 border-t border-mist2 pt-3 text-xs font-medium text-mute">
              <Navigation className="h-4 w-4" aria-hidden="true" />
              <span className="flex-1 truncate">{loc.name}</span>
              <span className="font-bold text-siaga">RADAR-ON</span>
            </li>
          </ol>

          <button type="button" onClick={cancel} disabled={!cancellable} className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-brand-soft font-bold text-ink hover:bg-mist2">
            <X className="h-4 w-4" aria-hidden="true" />
            {cancellable ? `Batalkan Pengiriman (${secs}s)` : 'Laporan sedang diteruskan...'}
          </button>
        </section>

        <p className="flex items-start gap-3 text-sm text-mute">
          <LockKeyhole className="mt-0.5 h-5 w-5 shrink-0 text-siaga" aria-hidden="true" />
          Harap jangan menutup aplikasi saat proses transmisi berlangsung. Tim darurat kampus sedang dialihkan ke titik pancar Anda.
        </p>
        <p className="sr-only" role="status">Langkah {step} dari 3</p>
      </div>
      <Toast />
    </>
  )
}
