import { BriefcaseMedical, Clock, ExternalLink, Hash, Home, MapPin, ShieldCheck, Timer, Asterisk } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import FirstAidVideoPlayer from '../components/FirstAidVideoPlayer'
import LocationMap from '../components/LocationMap'
import { PageHeader } from '../components/Header'
import { Button, Card, Chip } from '../components/ui'
import { useApp } from '../context/AppContext'
import { conditions, getRecommendedGuides } from '../data/mock'
import { describeLocation, mapsUrl } from '../utils/location'
import { cn, fmtDateTime } from '../utils/format'

export default function Success() {
  const { reports } = useApp()
  const { state } = useLocation()
  const report = reports.find((r) => r.id === state?.id) ?? reports[0]
  const recommendedGuides = getRecommendedGuides(report?.condition)
  const [selectedGuideId, setSelectedGuideId] = useState(recommendedGuides[0]?.id || 'g1')

  if (!report) return <Navigate to="/" replace />
  const loc = describeLocation(report)
  const cond = conditions.find((c) => c.key === report.condition)
  const activeGuide = recommendedGuides.find((g) => g.id === selectedGuideId) || recommendedGuides[0]

  return (
    <>
      <PageHeader title="Laporan Berhasil" to="/" />
      <div className="space-y-5 px-5 pb-8 pt-8 text-center">
        <div className="relative mx-auto grid h-28 w-28 place-items-center">
          <span className="animate-sos absolute inset-0 rounded-full bg-ok/25" aria-hidden="true" />
          <span className="animate-pop grid h-24 w-24 place-items-center rounded-full bg-ok text-white shadow-lg"><svg viewBox="0 0 24 24" className="h-12 w-12" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
        </div>
        <div>
          <h1 className="text-3xl font-extrabold">Laporan Terkirim!</h1>
          <p className="mx-auto mt-2 max-w-xs text-[15px] text-mute">Laporan kamu berhasil dicatat dalam sistem dan diteruskan ke tim tanggap.</p>
        </div>
        <p className="mx-auto inline-flex items-center gap-2 rounded-full bg-ok-soft px-4 py-2 text-xs font-extrabold text-ok"><span className="h-2 w-2 rounded-full bg-ok" aria-hidden="true" /> STATUS: TIM MELUNCUR</p>

        {/* Video Contoh Pertolongan Pertama agar pelapor bisa langsung menolong korban */}
        <Card className="space-y-3 border-2 border-ok/30 p-4 text-left">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-ok">
                <BriefcaseMedical className="h-4 w-4" aria-hidden="true" />
                Tindakan Sambil Menunggu Tim
              </p>
              <h2 className="mt-0.5 text-base font-extrabold text-ink">
                Video Contoh Pertolongan Pertama
              </h2>
            </div>
            <Chip tone="green" className="shrink-0">P3K Cepat</Chip>
          </div>
          <p className="text-sm leading-snug text-mute">
            Ikuti demonstrasi video di bawah ini untuk memberikan pertolongan pertama yang aman sebelum petugas tiba:
          </p>

          {recommendedGuides.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {recommendedGuides.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSelectedGuideId(g.id)}
                  className={cn(
                    'rounded-xl px-3 py-1.5 text-xs font-bold transition',
                    activeGuide?.id === g.id
                      ? 'bg-siaga text-white'
                      : 'bg-mist text-ink hover:bg-mist2',
                  )}
                >
                  {g.title}
                </button>
              ))}
            </div>
          )}

          <FirstAidVideoPlayer guide={activeGuide} autoPlay compact />

          {activeGuide?.steps?.length > 0 && (
            <ol className="list-decimal space-y-1.5 rounded-xl bg-mist p-3 pl-7 text-xs font-medium leading-snug text-ink marker:font-bold marker:text-siaga">
              {activeGuide.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          )}
        </Card>

        <Card className="space-y-4 p-4 text-left">
          <div className="flex items-center justify-between rounded-xl bg-mist p-3">
            <span className="flex items-center gap-2 font-semibold text-mute"><Hash className="h-4 w-4" aria-hidden="true" />ID Laporan</span>
            <span className="rounded-lg bg-white px-3 py-1 font-mono text-sm font-bold">{report.id}</span>
          </div>
          <dl className="space-y-3 px-1 text-[15px]">
            <div className="flex items-center justify-between gap-3"><dt className="flex items-center gap-2 text-mute"><Clock className="h-4 w-4" aria-hidden="true" />Waktu</dt><dd className="text-right font-bold">{fmtDateTime(report.createdAt)}</dd></div>
            <div className="flex items-center justify-between gap-3"><dt className="flex items-center gap-2 text-mute"><Asterisk className="h-4 w-4" aria-hidden="true" />Tim Ditugaskan</dt><dd className="text-right font-bold">{cond?.unit}</dd></div>
            <div className="flex items-center justify-between gap-3"><dt className="flex items-center gap-2 text-mute"><Timer className="h-4 w-4" aria-hidden="true" />Estimasi Tiba</dt><dd className="text-lg font-extrabold text-siaga">3 - 5 <span className="text-sm text-ink">Menit</span></dd></div>
          </dl>
          <div className="rounded-xl bg-mist p-3">
            <div className="mb-2 flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-siaga" aria-hidden="true" />LOKASI SIAGA</span>
              <span className="flex items-center gap-1.5 text-ok"><span className="h-2 w-2 rounded-full bg-ok" aria-hidden="true" />Terhubung GPS</span>
            </div>
            <LocationMap loc={loc} className="h-36" interactive={false} label={`Peta lokasi: ${loc.name}`} />
            <p className="mt-2 text-sm text-mute">{loc.name}{loc.live ? ` • ${loc.detail}` : ''}</p>
            {loc.live && <a href={mapsUrl(loc.lat, loc.lng)} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-brand underline underline-offset-2">Buka di Google Maps <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /></a>}
          </div>
        </Card>

        <div className="flex gap-3 rounded-2xl bg-brand-soft p-4 text-left">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-siaga" aria-hidden="true" />
          <div><p className="font-bold">Instruksi Lapangan</p><p className="text-sm leading-snug text-mute">Tetap tenang dan dampingi korban jika situasi aman. Jangan tinggalkan lokasi sebelum petugas mengonfirmasi kehadiran.</p></div>
        </div>

        <div className="space-y-3">
          <Button as={Link} to="/" className="w-full"><Home className="h-5 w-5" aria-hidden="true" />Kembali ke Beranda</Button>
          <Link to={`/laporan/${report.id}`} className="block py-2 font-bold text-siaga underline-offset-4 hover:underline">Lihat Detail Laporan Saya</Link>
        </div>
      </div>
    </>
  )
}
