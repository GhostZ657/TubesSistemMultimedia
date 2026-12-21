import { AlignLeft, BadgeCheck, Bell, BriefcaseMedical, Camera, Clock, Download, ExternalLink, FileText, Film, Trash2, IdCard, LockKeyhole, MapPin, Mic, Navigation, Phone, RefreshCw, Share2, TrendingUp, User, Users, HeartPulse, Target, Search } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ConfirmDelete from '../components/ConfirmDelete'
import CompressedVideoPlayer from '../components/CompressedVideoPlayer'
import FirstAidVideoPlayer from '../components/FirstAidVideoPlayer'
import LocationMap from '../components/LocationMap'
import { PageHeader } from '../components/Header'
import { Button, Card, Chip, EmptyState, IconBox } from '../components/ui'
import { useApp } from '../context/AppContext'
import { conditions, getRecommendedGuides, victims } from '../data/mock'
import { describeLocation, mapsUrl } from '../utils/location'
import { cn, fmtDateTime, fmtTime, plusMin, telHref } from '../utils/format'
import { formatBytes, formatDuration } from '../utils/mediaCompression'

const API_BASE = import.meta.env.VITE_API_URL || ''

export default function ReportDetail() {
  const { id } = useParams()
  const { reports, notify, removeReport } = useApp()
  const navigate = useNavigate()
  const [confirmDel, setConfirmDel] = useState(false)
  const report = reports.find((r) => r.id === id)

  if (!report) {
    return (
      <>
        <PageHeader title="Detail Laporan" to="/laporan" />
        <div className="px-5 pt-8">
          <EmptyState icon={Search} title="Laporan tidak ditemukan" text={`Tidak ada laporan dengan ID ${id}. Periksa kembali atau lihat riwayat laporan Anda.`} action={<Button as={Link} to="/laporan" variant="soft">Lihat riwayat laporan</Button>} />
        </div>
      </>
    )
  }

  const loc = describeLocation(report)
  const cond = conditions.find((c) => c.key === report.condition) ?? conditions[0]
  const victim = victims.find((v) => v.key === report.victim)
  const done = report.stage >= 3
  const recommendedGuides = getRecommendedGuides(report.condition)

  const photoSrc = report.localPhotoUrl || (report.photoName ? `${API_BASE}/uploads/${encodeURIComponent(report.photoName)}` : '')
  const audioSrc = report.localAudioUrl || (report.audioName ? `${API_BASE}/uploads/${encodeURIComponent(report.audioName)}` : '')
  const videoSrc = report.localVideoUrl || (report.videoName ? `${API_BASE}/uploads/${encodeURIComponent(report.videoName)}` : '')
  const hasAnyMedia = !!(photoSrc || audioSrc || videoSrc)

  const photoMeta = report.mediaMeta?.photo
  const audioMeta = report.mediaMeta?.audio
  const videoMeta = report.mediaMeta?.video

  const stages = [
    { title: 'Laporan Diterima Sistem', text: 'Telemetri sensor & bukti pelapor berhasil dicatat oleh Sentra Komando.', time: fmtTime(report.createdAt), state: 'done' },
    { title: `${cond.team.replace(' Terdekat', '')} Meluncur ke Gedung`, text: `${cond.unit} sedang dalam perjalanan dengan perlengkapan ${cond.key === 'kebakaran' ? 'pemadam portabel' : cond.key === 'keamanan' ? 'komunikasi lengkap' : 'tabung O2 portable'}.`, time: fmtTime(plusMin(report.createdAt, 1)), state: done ? 'done' : 'active', note: done ? null : 'Estimasi tiba: ~2 menit' },
    { title: 'Penanganan Selesai di Lokasi', text: 'Evakuasi lanjutan & penutupan status keselamatan pelapor.', time: done ? fmtTime(plusMin(report.createdAt, 12)) : '--:--', state: done ? 'done' : 'wait' },
  ]

  const share = async () => {
    const text = `Laporan ${report.id} — ${cond.title} di ${loc.name}. Status: ${done ? 'Selesai' : 'Diproses oleh Posko 1'}.`
    try {
      if (navigator.share) { await navigator.share({ title: `Laporan ${report.id}`, text }); return }
      await navigator.clipboard.writeText(text)
      notify('Ringkasan laporan disalin ke papan klip.')
    } catch { notify('Berbagi dibatalkan atau tidak tersedia di perangkat ini.') }
  }

  const download = () => {
    const body = [
      `LAPORAN KAMPUSSIAGA — ${report.id}`,
      `Waktu: ${fmtDateTime(report.createdAt)}`,
      `Lokasi: ${loc.name} (${loc.detail})`,
      ...(loc.live ? [`Koordinat: ${loc.lat.toFixed(6)}, ${loc.lng.toFixed(6)} (±${Math.round(loc.accuracy)} m)`] : []),
      `Korban: ${victim?.summary}`,
      `Kondisi: ${cond.title} (${cond.triage})`,
      `Keterangan: ${report.notes || '-'}`,
      `Lampiran Foto: ${report.photoName || '-'}`,
      `Lampiran Voice Note: ${report.audioName ? `${report.audioName} (${formatDuration(report.audioDuration)})` : '-'}`,
      `Lampiran Video: ${report.videoName ? `${report.videoName} (${formatDuration(report.videoDuration)})` : '-'}`,
      `Status: ${done ? 'Selesai' : 'Diproses oleh Posko 1'}`,
    ].join('\n')
    const url = URL.createObjectURL(new Blob([body], { type: 'text/plain;charset=utf-8' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: `${report.id}.txt` })
    a.click()
    URL.revokeObjectURL(url)
    notify('Laporan diunduh sebagai berkas teks.')
  }

  return (
    <>
      <PageHeader title="Detail Laporan Saya" to="/laporan" />
      <div className="space-y-4 px-5 pb-6 pt-4">
        <div className="flex items-center justify-between rounded-2xl bg-mist p-3">
          <p className={cn('flex items-center gap-2 text-xs font-bold', done ? 'text-ok' : 'text-ink')}><span className={cn('h-2.5 w-2.5 rounded-full', done ? 'bg-ok' : 'bg-siaga')} aria-hidden="true" />{done ? 'RIWAYAT SELESAI' : 'STATUS PELACAKAN AKTIF'}</p>
          <div className="flex gap-2">
            <button type="button" onClick={share} aria-label="Bagikan laporan" className="grid h-10 w-10 place-items-center rounded-xl bg-white shadow-card hover:bg-mist2"><Share2 className="h-4 w-4" /></button>
            <button type="button" onClick={download} aria-label="Unduh laporan" className="grid h-10 w-10 place-items-center rounded-xl bg-white shadow-card hover:bg-mist2"><Download className="h-4 w-4" /></button>
          </div>
        </div>

        <Card className="border-l-4 border-brand p-4">
          <div className="flex flex-wrap gap-2">
            <Chip tone="blue"><BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />Terkirim</Chip>
            <Chip tone="blue" className="bg-mist2">{done ? 'Selesai ditangani' : 'Diproses oleh Posko 1'}</Chip>
          </div>
          <p className="mt-3 text-[11px] font-bold tracking-wide text-mute">IDENTIFIKASI TIKET</p>
          <p className="text-2xl font-extrabold leading-tight">ID Laporan: <span className="font-mono">{report.id}</span></p>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-mute"><Clock className="h-4 w-4" aria-hidden="true" />{fmtDateTime(report.createdAt)}<span className="font-bold text-siaga">• Prioritas Darurat</span></p>
        </Card>

        {!done && recommendedGuides[0] && (
          <Card className="space-y-3 p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-bold">
                <BriefcaseMedical className="h-5 w-5 text-ok" aria-hidden="true" />
                Video Contoh Pertolongan Pertama
              </h2>
              <Chip tone="green">P3K Aktif</Chip>
            </div>
            <FirstAidVideoPlayer guide={recommendedGuides[0]} compact />
          </Card>
        )}

        <Card className="p-4">
          <div className="flex items-start gap-3">
            <IconBox icon={TrendingUp} tone="red" />
            <div className="flex-1"><h2 className="font-bold leading-tight">Progres Penanganan Darurat</h2><p className="text-sm text-mute">Pembaruan waktu nyata dari lapangan</p></div>
            <Chip tone="blue" className="shrink-0">Tahap {done ? 3 : 2} / 3</Chip>
          </div>
          <ol className="relative mt-4 space-y-3 pl-9">
            <span className="absolute bottom-4 left-[11px] top-4 w-0.5 bg-mist2" aria-hidden="true" />
            {stages.map((s) => (
              <li key={s.title} className={cn('relative rounded-xl bg-mist p-3', s.state === 'wait' && 'opacity-60')}>
                <span className={cn('absolute -left-9 top-3 grid h-6 w-6 place-items-center rounded-full ring-4 ring-white', s.state === 'done' && 'bg-siaga text-white', s.state === 'active' && 'bg-white ring-siaga/30', s.state === 'wait' && 'border-2 border-slate-300 bg-white')} aria-hidden="true">
                  {s.state === 'done' && <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>}
                  {s.state === 'active' && <span className="h-3 w-3 rounded-full bg-siaga" />}
                </span>
                <div className="flex items-start justify-between gap-2">
                  <p className={cn('text-[15px] font-bold leading-tight', s.state === 'active' && 'text-siaga')}>{s.title}</p>
                  <time className="shrink-0 text-xs font-bold text-mute">{s.time} WIB</time>
                </div>
                <p className="mt-1 text-sm leading-snug text-mute">{s.text}</p>
                {s.note && <p className="mt-1.5 flex items-center gap-1.5 text-xs font-bold text-brand"><RefreshCw className="h-3 w-3" aria-hidden="true" />{s.note}</p>}
              </li>
            ))}
          </ol>
        </Card>

        {hasAnyMedia && (
          <Card className="space-y-3 p-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-bold">
                <Film className="h-5 w-5 text-siaga" aria-hidden="true" />
                Lampiran Bukti Kejadian
              </h2>
              <Chip tone="green" className="text-[11px]">Terkompresi</Chip>
            </div>

            {photoSrc && (
              <div className="space-y-2 rounded-xl bg-mist p-3">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="flex items-center gap-1.5 text-ink"><Camera className="h-4 w-4 text-siaga" /> Foto Kejadian</span>
                  {photoMeta && (
                    <span className="text-ok">
                      {formatBytes(photoMeta.compressedSize)}
                      {photoMeta.savedPercent > 0 ? ` • hemat ${photoMeta.savedPercent}%` : ''}
                    </span>
                  )}
                </div>
                <img src={photoSrc} alt="Lampiran foto kejadian" className="max-h-56 w-full rounded-xl object-cover" />
              </div>
            )}

            {audioSrc && (
              <div className="space-y-2 rounded-xl bg-mist p-3">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="flex items-center gap-1.5 text-ink">
                    <Mic className="h-4 w-4 text-siaga" /> Voice Note {report.audioDuration > 0 ? `(${formatDuration(report.audioDuration)})` : ''}
                  </span>
                  {audioMeta && (
                    <span className="text-ok">
                      {formatBytes(audioMeta.compressedSize)}
                      {audioMeta.savedPercent > 0 ? ` • hemat ${audioMeta.savedPercent}%` : ''}
                    </span>
                  )}
                </div>
                <audio controls src={audioSrc} className="h-10 w-full" preload="metadata" />
              </div>
            )}

            {videoSrc && (
              <div className="space-y-2 rounded-xl bg-mist p-3">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="flex items-center gap-1.5 text-ink">
                    <Film className="h-4 w-4 text-brand" /> Video Kejadian {report.videoDuration > 0 ? `(${formatDuration(report.videoDuration)})` : ''}
                  </span>
                  {videoMeta && (
                    <span className="text-ok">
                      {formatBytes(videoMeta.compressedSize)}
                      {videoMeta.savedPercent > 0 ? ` • hemat ${videoMeta.savedPercent}%` : ''}
                    </span>
                  )}
                </div>
                <CompressedVideoPlayer src={videoSrc} fileName={report.videoName} className="max-h-60 w-full rounded-xl bg-ink object-contain" />
              </div>
            )}
          </Card>
        )}

        <Card className="overflow-hidden p-4">
          <div className="mb-3 flex items-center justify-between text-sm font-bold"><span className="flex items-center gap-2"><Target className="h-4 w-4 text-siaga" aria-hidden="true" />Titik Peta Operasional</span><span className="text-xs text-mute">Akurasi GPS ±{loc.live ? Math.round(loc.accuracy) : 3}m</span></div>
          <LocationMap loc={loc} className="h-40" label={`Peta operasional: ${loc.name}`}>
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-ink/70 to-transparent p-3 text-xs font-bold text-white">
              <span className="flex min-w-0 items-center gap-1.5"><span className="h-2 w-2 shrink-0 rounded-full bg-siaga" aria-hidden="true" /><span className="truncate">{loc.detail.toUpperCase()}</span></span>
              <span className="ml-2 shrink-0 rounded bg-ink/80 px-2 py-0.5">{loc.zone}</span>
            </div>
          </LocationMap>
        </Card>

        <Card className="p-4">
          <h2 className="mb-3 flex items-center gap-2 font-bold"><FileText className="h-5 w-5 text-siaga" aria-hidden="true" />Rincian Informasi Laporan</h2>
          <dl className="space-y-3">
            <Info icon={MapPin} label="Lokasi kejadian" title={loc.live ? loc.name : `${loc.name} (${loc.detail})`} sub={loc.live ? <span className="block">{loc.detail}<a href={mapsUrl(loc.lat, loc.lng)} target="_blank" rel="noreferrer" className="mt-1 flex items-center gap-1 font-bold text-brand underline underline-offset-2">Buka di Google Maps <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /></a></span> : <span className="flex items-center gap-1"><Navigation className="h-3 w-3" aria-hidden="true" />Dekat tangga darurat sektor barat</span>} />
            <Info icon={report.victim === 'other' ? Users : User} label="Subjek terpapar" title={victim?.summary} sub={report.victim === 'other' ? 'Korban di sekitar lokasi' : 'Pelapor sendiri'} />
            <Info icon={HeartPulse} label="Kondisi klinis awal" title={cond.title} badge={<Chip tone={cond.triage === 'Triage Merah' ? 'red' : 'amber'} className="shrink-0">{cond.triage}</Chip>} />
            <Info icon={AlignLeft} label="Keterangan tambahan" title={null} sub={<span className="mt-1 block rounded-xl bg-white p-3 text-[15px] italic text-ink">“{report.notes || 'Tidak ada keterangan tambahan.'}”</span>} />
          </dl>
        </Card>

        <Card className="p-4">
          <div className="mb-3 flex items-center justify-between"><h2 className="flex items-center gap-2 font-bold"><IdCard className="h-5 w-5 text-siaga" aria-hidden="true" />Petugas Penanggung Jawab</h2><Chip tone="blue">Unit Reaksi Cepat</Chip></div>
          <ul className="space-y-3">
            {cond.responders.map((r) => (
              <li key={r.name} className="flex items-center gap-3 rounded-xl bg-mist p-3">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-sm font-extrabold text-brand">{r.name.replace('dr. ', '').split(' ').slice(0, 2).map((w) => w[0]).join('')}</span>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-1.5 font-bold leading-tight">{r.name}{r.verified && <BadgeCheck className="h-4 w-4 text-brand" aria-label="Terverifikasi" />}{r.badge && <Chip tone="slate" className="bg-white py-0.5 text-[11px]">{r.badge}</Chip>}</p>
                  <p className="text-sm text-mute">{r.role}</p>
                </div>
                <a href={telHref(r.phone)} aria-label={`Telepon ${r.name}`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-siaga shadow-card hover:bg-siaga-soft"><Phone className="h-4 w-4" /></a>
              </li>
            ))}
          </ul>
        </Card>

        <Button as={Link} to="/laporan/baru" variant="soft" className="w-full text-siaga"><Bell className="h-5 w-5" aria-hidden="true" />Kirim Laporan Baru</Button>
        <Button variant="soft" onClick={() => setConfirmDel(true)} className="w-full text-siaga"><Trash2 className="h-5 w-5" aria-hidden="true" />{done ? 'Hapus Laporan' : 'Batalkan & Hapus Laporan'}</Button>
      </div>

      <div className="sticky bottom-0 z-20 bg-gradient-to-t from-page via-page/95 to-transparent px-5 pb-4 pt-5">
        <Button as="a" href={telHref('021-888-701')} className="w-full"><Phone className="h-5 w-5" aria-hidden="true" />Hubungi Posko Terkait (Bantuan Cepat)</Button>
        <p className="mt-2 flex items-center justify-center gap-1.5 text-xs font-medium text-mute"><LockKeyhole className="h-3 w-3" aria-hidden="true" />Data laporan terenkripsi • Layanan Posko 24 Jam</p>
      </div>
      <ConfirmDelete report={confirmDel ? report : null} onClose={() => setConfirmDel(false)} onConfirm={() => { removeReport(report.id); notify('Laporan dihapus.'); navigate('/laporan', { replace: true }) }} />
    </>
  )
}

function Info({ icon: Icon, label, title, sub, badge }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-mist p-3">
      <IconBox icon={Icon} tone="blue" className="h-10 w-10 bg-white" iconClass="h-5 w-5" />
      <div className="min-w-0 flex-1">
        <dt className="text-[11px] font-bold uppercase tracking-wide text-mute">{label}</dt>
        <dd>
          <div className="flex items-start justify-between gap-2">{title && <p className="font-bold leading-snug">{title}</p>}{badge}</div>
          {sub && <div className="text-sm text-mute">{sub}</div>}
        </dd>
      </div>
    </div>
  )
}
