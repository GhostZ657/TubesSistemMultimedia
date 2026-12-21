import { AlignLeft, AlertTriangle, Asterisk, BriefcaseMedical, Check, Film, Flame, HeartPulse, LocateFixed, Lock, MapPin, MapPinned, Navigation, Radio, RefreshCw, Send, ShieldAlert, ShieldCheck, Siren, User, Users } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import FirstAidVideoPlayer from '../components/FirstAidVideoPlayer'
import LocationMap from '../components/LocationMap'
import MediaCapturePanel from '../components/MediaCapturePanel'
import Modal from '../components/Modal'
import { PageHeader } from '../components/Header'
import { Button, Card, Chip, IconBox, SectionTitle } from '../components/ui'
import { useApp } from '../context/AppContext'
import { conditions, getRecommendedGuides, locations, victims } from '../data/mock'
import { cn, fmtDateTime } from '../utils/format'
import { describeLocation, geoErrorMessage, getPosition, reverseGeocode } from '../utils/location'
import { formatBytes, formatDuration } from '../utils/mediaCompression'

const conditionIcons = { medis: HeartPulse, kebakaran: Flame, kecelakaan: Asterisk, keamanan: ShieldAlert }
const victimIcons = { other: Users, self: User }

function ChoiceCard({ selected, onSelect, icon: Icon, title, desc }) {
  return (
    <button
      type="button" role="radio" aria-checked={selected} onClick={onSelect}
      className={cn('relative flex min-h-[8.5rem] flex-col justify-between rounded-2xl p-4 text-left transition', selected ? 'bg-white shadow-card ring-2 ring-siaga' : 'bg-mist hover:bg-mist2')}
    >
      {selected && <span className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-siaga text-white"><Check className="h-4 w-4" aria-hidden="true" /></span>}
      <IconBox icon={Icon} tone={selected ? 'red' : 'slate'} />
      <span>
        <span className="block font-bold leading-tight text-ink">{title}</span>
        <span className="mt-0.5 block text-[13px] leading-snug text-mute">{desc}</span>
      </span>
    </button>
  )
}

export default function ReportForm() {
  const { draft, updateDraft, setPhotoFile, setAudioFile, setVideoFile, findDuplicate, settings } = useApp()
  const navigate = useNavigate()
  const [confirm, setConfirm] = useState(false)
  const [picker, setPicker] = useState(false)
  const [firstAidModal, setFirstAidModal] = useState(false)
  const [dup, setDup] = useState(null)
  const [error, setError] = useState('')
  const condRef = useRef(null)

  const [geo, setGeo] = useState({ status: 'idle', error: '' })
  const autoRef = useRef(false)
  const loc = describeLocation(draft)
  const cond = conditions.find((c) => c.key === draft.condition)
  const victim = victims.find((v) => v.key === draft.victim)
  const recommendedGuides = getRecommendedGuides(draft.condition)

  const locate = useCallback(async () => {
    setGeo({ status: 'locating', error: '' })
    try {
      const p = await getPosition()
      updateDraft({ geo: { lat: p.lat, lng: p.lng, accuracy: p.accuracy, address: '' }, locationMode: 'auto' })
      setGeo({ status: 'ok', error: '' })
      const address = await reverseGeocode(p.lat, p.lng)
      if (address) updateDraft((d) => (d.geo && d.geo.lat === p.lat && d.geo.lng === p.lng ? { geo: { ...d.geo, address } } : {}))
    } catch (e) {
      setGeo({ status: 'error', error: geoErrorMessage(e) })
    }
  }, [updateDraft])

  // Otomatis meminta lokasi terkini saat formulir dibuka (kecuali dimatikan di Pengaturan atau dipilih manual).
  useEffect(() => {
    if (autoRef.current) return
    autoRef.current = true
    if (settings.preciseLocation && draft.locationMode !== 'manual') locate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pickManual = (id) => {
    updateDraft({ locationId: id, geo: null, locationNote: '', locationMode: 'manual' })
    setGeo({ status: 'idle', error: '' })
    setPicker(false)
  }

  const accuracyChip = () => {
    if (geo.status === 'locating') return <Chip tone="slate" className="text-[11px]"><RefreshCw className="h-3 w-3 animate-spin" aria-hidden="true" />Mencari GPS…</Chip>
    if (loc.live) return <Chip tone={loc.accuracy > 100 ? 'amber' : 'blue'} className="text-[11px]">GPS {loc.accuracy > 100 ? 'Kurang Akurat' : 'Akurat'} ±{Math.round(loc.accuracy)}m</Chip>
    return <Chip tone="slate" className="text-[11px]">Lokasi manual</Chip>
  }

  const review = () => {
    if (!draft.condition) {
      setError('Pilih salah satu kondisi darurat sebelum mengirim.')
      condRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'center' })
      return
    }
    setError('')
    setConfirm(true)
  }

  const send = () => {
    setConfirm(false)
    const existing = findDuplicate(draft)
    if (existing) { setDup(existing); return }
    navigate('/laporan/kirim')
  }

  const mediaSummary = () => {
    const items = []
    if (draft.photoName) {
      const sz = draft.mediaMeta?.photo?.compressedSize
      items.push(`Foto${sz ? ` (${formatBytes(sz)})` : ''}`)
    }
    if (draft.audioName) {
      const sz = draft.mediaMeta?.audio?.compressedSize
      items.push(`Voice Note ${formatDuration(draft.audioDuration)}${sz ? ` (${formatBytes(sz)})` : ''}`)
    }
    if (draft.videoName) {
      const sz = draft.mediaMeta?.video?.compressedSize
      items.push(`Video ${draft.videoDuration ? formatDuration(draft.videoDuration) : ''}${sz ? ` (${formatBytes(sz)})` : ''}`)
    }
    return items.length > 0 ? items.join(' • ') : 'Tidak ada lampiran media'
  }

  return (
    <>
      <PageHeader title="Laporan Darurat" to="/" />
      <div className="px-5 pt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
          <span className="text-mute">Langkah 1 dari 2</span>
          <span className="flex items-center gap-1.5 text-siaga"><span className="h-2 w-2 rounded-full bg-siaga" aria-hidden="true" /> SISTEM TANGGAP SIAGA</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-brand-soft" role="progressbar" aria-valuemin={0} aria-valuemax={2} aria-valuenow={1} aria-label="Langkah 1 dari 2">
          <div className="h-full w-1/2 rounded-full bg-siaga" />
        </div>
      </div>

      <div className="space-y-6 px-5 pb-6 pt-4">
        <div className="flex gap-3 rounded-2xl bg-siaga-soft p-4" role="note">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-siaga" aria-hidden="true" />
          <div>
            <p className="font-bold text-siaga">Peringatan Penting</p>
            <p className="text-sm leading-snug text-siaga-dark">Pastikan informasi yang kamu berikan sesuai dengan kondisi di lapangan agar tim penolong dapat bertindak cepat.</p>
          </div>
        </div>

        <section aria-labelledby="h-lokasi">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="h-lokasi" className="flex items-center gap-2 text-[17px] font-bold"><Navigation className="h-[18px] w-[18px] text-siaga" aria-hidden="true" />Lokasi Kejadian</h2>
            {accuracyChip()}
          </div>
          <Card className="space-y-3 p-4">
            <div className="flex items-center gap-3">
              <IconBox icon={MapPin} tone="red" className="bg-mist" />
              <div className="min-w-0">
                <p className="font-bold leading-tight">{loc.name}</p>
                <p className="text-sm text-mute">{loc.detail}</p>
              </div>
            </div>
            <LocationMap loc={loc} className="h-40" label={`Peta: ${loc.name}`}>
              <span className="absolute left-1/2 top-3 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-xs font-bold shadow-card">
                <MapPin className="mr-1 inline h-3.5 w-3.5 text-siaga" aria-hidden="true" />{loc.live ? 'Lokasi Terkini Anda' : draft.locationMode === 'manual' ? 'Titik Dipilih Manual' : 'Titik Ditandai Otomatis'}
              </span>
            </LocationMap>
            {geo.status === 'error' && (
              <p role="status" className="flex items-start gap-2 rounded-xl bg-siaga-soft p-3 text-sm font-medium text-siaga-dark"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{geo.error}</p>
            )}
            {loc.live && (
              <div>
                <label htmlFor="lok-detail" className="mb-1 block text-sm font-semibold">Detail lokasi <span className="font-normal text-mute">(opsional)</span></label>
                <input id="lok-detail" value={draft.locationNote} onChange={(e) => updateDraft({ locationNote: e.target.value })} maxLength={80} placeholder="Mis. Gedung A, Lantai 2, depan Lab Komputer 3" className="min-h-11 w-full rounded-xl bg-mist px-3.5 text-[15px] placeholder:text-slate-500 focus:bg-white" />
              </div>
            )}
            <div className="grid gap-2 sm:grid-cols-2">
              <button type="button" onClick={locate} disabled={geo.status === 'locating'} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-soft text-sm font-bold text-brand hover:bg-mist2 disabled:opacity-60">
                <LocateFixed className={cn('h-4 w-4', geo.status === 'locating' && 'animate-pulse')} aria-hidden="true" />{geo.status === 'locating' ? 'Mencari lokasi…' : 'Gunakan Lokasi Saya'}
              </button>
              <button type="button" onClick={() => setPicker(true)} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-mist text-sm font-bold hover:bg-mist2">
                <MapPinned className="h-4 w-4" aria-hidden="true" /> Ubah Titik Lokasi Manual
              </button>
            </div>
          </Card>
        </section>

        <section aria-labelledby="h-korban">
          <SectionTitle icon={User}><span id="h-korban">Korban yang Membutuhkan Pertolongan</span></SectionTitle>
          <div role="radiogroup" aria-labelledby="h-korban" className="grid grid-cols-2 gap-3">
            {victims.map((v) => (
              <ChoiceCard key={v.key} selected={draft.victim === v.key} onSelect={() => updateDraft({ victim: v.key })} icon={victimIcons[v.key]} title={v.title} desc={v.desc} />
            ))}
          </div>
        </section>

        <section aria-labelledby="h-kondisi" ref={condRef}>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id="h-kondisi" className="flex items-center gap-2 text-[17px] font-bold"><Siren className="h-[18px] w-[18px] text-siaga" aria-hidden="true" />Kondisi Darurat</h2>
            <span className="text-xs font-medium text-mute">Pilih yang paling sesuai</span>
          </div>
          <div role="radiogroup" aria-labelledby="h-kondisi" aria-invalid={!!error} className="grid grid-cols-2 gap-3">
            {conditions.map((c) => (
              <ChoiceCard key={c.key} selected={draft.condition === c.key} onSelect={() => { updateDraft({ condition: c.key }); setError('') }} icon={conditionIcons[c.key]} title={c.title} desc={c.desc} />
            ))}
          </div>
          {error && <p role="alert" className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-siaga"><AlertTriangle className="h-4 w-4" aria-hidden="true" />{error}</p>}

          {draft.condition && (
            <button
              type="button"
              onClick={() => setFirstAidModal(true)}
              className="mt-3 flex w-full items-center gap-3 rounded-2xl bg-ok-soft p-3.5 text-left transition hover:brightness-95"
            >
              <IconBox icon={BriefcaseMedical} tone="green" className="bg-white" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold uppercase tracking-wide text-ok">Video Panduan P3K Cepat</p>
                <p className="truncate text-sm font-bold text-ink">
                  Lihat video penanganan pertama untuk {cond?.title}
                </p>
              </div>
              <Chip tone="green" className="shrink-0">Tonton</Chip>
            </button>
          )}
        </section>

        <section aria-labelledby="h-ket">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="h-ket" className="flex items-center gap-2 text-[17px] font-bold"><AlignLeft className="h-[18px] w-[18px] text-mute" aria-hidden="true" />Keterangan & Bukti Kejadian</h2>
            <span className="text-xs font-bold text-mute">OPSIONAL</span>
          </div>
          <Card className="space-y-3 p-3">
            <textarea
              value={draft.notes} onChange={(e) => updateDraft({ notes: e.target.value })} maxLength={300} rows={3}
              aria-labelledby="h-ket" placeholder="Tulis keterangan kondisi korban, jumlah orang, atau petunjuk khusus untuk tim medis..."
              className="w-full resize-none rounded-xl bg-mist p-3 text-[15px] text-ink placeholder:text-slate-500 focus:bg-white focus:outline-brand"
            />
            <p className="text-right text-xs text-mute">{draft.notes.length}/300</p>

            <MediaCapturePanel
              draft={draft}
              updateDraft={updateDraft}
              setPhotoFile={setPhotoFile}
              setAudioFile={setAudioFile}
              setVideoFile={setVideoFile}
            />
          </Card>
        </section>

        <p className="flex items-start gap-2 text-sm text-mute"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />Panggilan darurat otomatis terhubung ke Posko Siaga Kampus Pusat.</p>
      </div>

      <div className="sticky bottom-0 z-20 bg-gradient-to-t from-page via-page/95 to-transparent px-5 pb-4 pt-6">
        <Button onClick={review} className="w-full">Konfirmasi & Kirim Laporan <Send className="h-4 w-4" aria-hidden="true" /></Button>
        <p className="mt-2 flex items-center justify-center gap-1.5 text-xs font-medium text-mute"><Lock className="h-3 w-3" aria-hidden="true" />Data dienkripsi langsung ke Pusat Tanggap Darurat</p>
      </div>

      {/* Modal konfirmasi */}
      <Modal open={confirm} onClose={() => setConfirm(false)} labelledBy="m-konfirmasi" className="max-w-sm">
        <div className="text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-siaga-soft text-siaga"><ShieldCheck className="h-7 w-7" aria-hidden="true" /></span>
          <h2 id="m-konfirmasi" className="mt-3 text-2xl font-extrabold">Kirim Laporan?</h2>
          <p className="mt-1 text-sm text-mute">Pastikan data yang kamu isi sudah benar agar tim tanggap darurat dapat segera meluncur.</p>
        </div>
        <dl className="mt-4 space-y-3 rounded-2xl bg-mist p-4 text-left">
          <Row icon={MapPin} label="Lokasi insiden" value={<>{loc.name}{loc.live && <span className="block text-sm font-normal text-mute">{loc.detail}</span>}</>} strong />
          <Row icon={User} label="Korban" value={victim?.summary} strong />
          <Row icon={HeartPulse} label="Kondisi korban" tone="red" value={<Chip tone="red"><span className="h-1.5 w-1.5 rounded-full bg-siaga" aria-hidden="true" />{cond?.title}</Chip>} />
          <Row icon={AlignLeft} label="Keterangan tambahan" value={draft.notes.trim() || 'Tidak ada keterangan'} />
          <Row icon={Film} label="Lampiran media" value={mediaSummary()} />
        </dl>
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-brand-soft p-3 text-sm text-ink">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-siaga" aria-hidden="true" />
          <p>Tim medis & satgas kampus terdekat <strong>(Posko Utara)</strong> akan menerima sinyal darurat ini.</p>
        </div>
        <div className="mt-4 flex gap-3">
          <Button variant="soft" onClick={() => setConfirm(false)} className="px-5">Batal</Button>
          <Button onClick={send} className="flex-1"><Send className="h-4 w-4" aria-hidden="true" /> Kirim Laporan</Button>
        </div>
      </Modal>

      {/* Modal pilih lokasi manual */}
      <Modal open={picker} onClose={() => setPicker(false)} labelledBy="m-lokasi">
        <h2 id="m-lokasi" className="text-xl font-extrabold">Pilih titik lokasi</h2>
        <p className="mt-1 text-sm text-mute">Gunakan jika lokasi GPS tidak tersedia atau kurang tepat.</p>
        <div role="radiogroup" aria-labelledby="m-lokasi" className="mt-3 space-y-2">
          {locations.map((l) => (
            <button key={l.id} type="button" role="radio" aria-checked={draft.locationMode === 'manual' && !draft.geo && draft.locationId === l.id} onClick={() => pickManual(l.id)}
              className={cn('flex w-full items-center gap-3 rounded-xl p-3 text-left', draft.locationMode === 'manual' && !draft.geo && draft.locationId === l.id ? 'bg-siaga-soft ring-2 ring-siaga' : 'bg-mist hover:bg-mist2')}>
              <MapPin className="h-5 w-5 shrink-0 text-siaga" aria-hidden="true" />
              <span className="min-w-0 flex-1"><span className="block font-bold leading-tight">{l.name}</span><span className="text-sm text-mute">{l.detail}</span></span>
              {draft.locationMode === 'manual' && !draft.geo && draft.locationId === l.id && <Check className="h-5 w-5 text-siaga" aria-hidden="true" />}
            </button>
          ))}
        </div>
      </Modal>

      {/* Modal Video Pertolongan Pertama Cepat */}
      <Modal open={firstAidModal} onClose={() => setFirstAidModal(false)} labelledBy="m-p3k-cepat" className="max-w-md">
        <h2 id="m-p3k-cepat" className="text-lg font-extrabold">Contoh Pertolongan Pertama</h2>
        <p className="mt-1 text-sm text-mute">Tonton langkah penanganan awal sambil menunggu petugas tiba di lokasi.</p>
        <div className="mt-3 space-y-4">
          {recommendedGuides.map((g) => (
            <FirstAidVideoPlayer key={g.id} guide={g} autoPlay={g.id === recommendedGuides[0]?.id} compact />
          ))}
        </div>
        <Button onClick={() => setFirstAidModal(false)} className="mt-4 w-full">Tutup Panduan Video</Button>
      </Modal>

      {/* Modal duplikasi */}
      <Modal open={!!dup} onClose={() => setDup(null)} labelledBy="m-dup">
        <div className="text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-soft text-brand"><Radio className="h-6 w-6" aria-hidden="true" /></span>
          <h2 id="m-dup" className="mt-3 text-xl font-extrabold">Laporan sudah dikirim</h2>
          {dup && (
            <p className="mt-2 text-sm leading-relaxed text-mute">
              Kamu sudah mengirim laporan dengan ID: <strong className="font-mono text-ink">{dup.id}</strong> pada <strong className="text-ink">{fmtDateTime(dup.createdAt)}</strong>. Laporan yang sama tidak akan dibuat lebih dari satu kali.
            </p>
          )}
          <p className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-mist p-3 text-sm font-bold text-brand"><span className="h-2 w-2 rounded-full bg-brand" aria-hidden="true" />Laporan Sedang Ditangani oleh {conditions.find((c) => c.key === dup?.condition)?.team ?? 'Tim Siaga'}</p>
          <Button onClick={() => setDup(null)} className="mt-4 w-full">OK, Mengerti</Button>
          <button type="button" onClick={() => navigate(`/laporan/${dup.id}`)} className="mt-3 text-sm font-bold text-mute underline underline-offset-4 hover:text-ink">Buka Detail Laporan</button>
        </div>
      </Modal>
    </>
  )
}

function Row({ icon: Icon, label, value, strong, tone = 'slate' }) {
  return (
    <div className="flex items-start gap-3">
      <IconBox icon={Icon} tone={tone === 'red' ? 'red' : 'blue'} className="h-9 w-9 bg-white" iconClass="h-4 w-4" />
      <div className="min-w-0">
        <dt className="text-[11px] font-bold uppercase tracking-wide text-mute">{label}</dt>
        <dd className={cn('text-[15px] leading-snug', strong && 'font-bold text-ink')}>{value}</dd>
      </div>
    </div>
  )
}
