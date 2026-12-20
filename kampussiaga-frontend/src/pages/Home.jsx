import { ArrowUpRight, BriefcaseMedical, ChevronRight, ClipboardList, Flame, Map, MapPin, Megaphone, Phone, Settings, ShieldCheck, Headset } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BrandHeader } from '../components/Header'
import { Card, Chip, IconBox } from '../components/ui'
import { useApp } from '../context/AppContext'
import { fmtTime, telHref } from '../utils/format'

const services = [
  { to: '/direktori', title: 'Direktori Kampus', text: 'Peta posko & jalur evakuasi', icon: Map, tone: 'blue' },
  { to: '/panduan', title: 'Panduan Medis', text: 'Pertolongan pertama & CPR', icon: BriefcaseMedical, tone: 'green' },
  { to: '/laporan', title: 'Laporan Kejadian', text: 'Riwayat & status laporan', icon: ClipboardList, tone: 'red' },
  { to: '/pengaturan', title: 'Pengaturan', text: 'Profil & kontak darurat', icon: Settings, tone: 'slate' },
]

export default function Home() {
  const { settings, alerts, safeAt, confirmSafe, notify } = useApp()
  const firstName = settings.name.trim().split(/\s+/).slice(0, 2).join(' ') || 'Mahasiswa Siaga'
  const latest = alerts[0]

  const onSafe = () => {
    confirmSafe()
    notify('Status keselamatan tercatat: Anda aman.')
  }

  return (
    <>
      <BrandHeader />
      <div className="space-y-5 px-5 pb-8 pt-5">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold tracking-tight">Halo, {firstName}</h1>
          <Chip tone="green"><span className="h-2 w-2 rounded-full bg-ok" aria-hidden="true" /> Aman</Chip>
        </div>

        <Link to="/direktori" className="flex items-center gap-2 rounded-xl bg-brand-soft px-3.5 py-3 text-sm font-semibold text-ink hover:bg-mist2">
          <MapPin className="h-4 w-4 shrink-0 text-siaga" aria-hidden="true" />
          <span>Kampus Terpantau Aman • Posko Terdekat 120m</span>
        </Link>

        <section aria-label="Bantuan darurat" className="rounded-3xl bg-mist px-4 pb-5 pt-8 text-center">
          <div className="relative mx-auto grid h-52 w-52 place-items-center">
            <span className="animate-sos absolute inset-4 rounded-full bg-siaga/30" aria-hidden="true" />
            <span className="animate-sos-slow absolute inset-4 rounded-full bg-siaga/25" aria-hidden="true" />
            <Link
              to="/laporan/baru" aria-label="SOS Bantuan. Tekan untuk meminta bantuan segera"
              className="relative grid h-40 w-40 place-items-center rounded-full bg-siaga text-white shadow-[0_12px_30px_rgba(181,18,27,.4)] ring-8 ring-white/60 transition-transform hover:scale-105 active:scale-95"
            >
              <span className="flex flex-col items-center leading-none">
                <Flame className="mb-1 h-9 w-9" aria-hidden="true" />
                <span className="text-3xl font-extrabold">SOS</span>
                <span className="mt-1 text-[11px] font-bold tracking-wide">BANTUAN</span>
              </span>
            </Link>
          </div>
          <h2 className="mt-1 text-xl font-bold">Minta Bantuan Segera</h2>
          <p className="mx-auto mt-1 max-w-xs text-sm text-mute">Tekan untuk langsung memulai laporan darurat cepat ke petugas siaga</p>

          <Card className="mt-5 flex items-center gap-3 p-3.5 text-left">
            <IconBox icon={Headset} tone="red" />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-wide text-mute">Hotline terpadu 24 jam</p>
              <p className="text-[15px] font-bold leading-snug">Hotline Kampus 112 / (021) 888-SOS</p>
            </div>
            <a href={telHref('+6221888767')} aria-label="Telepon hotline kampus" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-siaga text-white hover:bg-siaga-dark">
              <Phone className="h-5 w-5" />
            </a>
          </Card>
        </section>

        {latest && (
          <Link to="/info" className="flex items-center gap-3 rounded-2xl bg-brand-soft p-3.5 hover:bg-mist2">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand text-white"><Megaphone className="h-5 w-5" aria-hidden="true" /></span>
            <div className="min-w-0 flex-1 text-sm">
              <p className="text-xs font-bold text-siaga">WASPADA & INFO <span className="text-mute">• {latest.time}</span></p>
              <p className="font-medium leading-snug text-ink">{latest.body.split('. ')[0]}.</p>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-mute" aria-hidden="true" />
          </Link>
        )}

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold">Layanan Tanggap</h2>
            <span className="text-xs font-bold text-mute">Akses Tercepat</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {services.map(({ to, title, text, icon, tone }) => (
              <Link key={to} to={to} className="group relative flex min-h-[9.5rem] flex-col justify-between rounded-2xl bg-white p-4 shadow-card transition-shadow hover:shadow-lg">
                <ArrowUpRight className="absolute right-3 top-3 h-4 w-4 text-slate-400 group-hover:text-ink" aria-hidden="true" />
                <IconBox icon={icon} tone={tone} className="h-12 w-12" iconClass="h-6 w-6" />
                <div>
                  <p className="font-bold leading-tight">{title}</p>
                  <p className="mt-1 text-[13px] leading-snug text-mute">{text}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <Card className="flex items-center gap-3 bg-mist p-3.5 shadow-none">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-siaga"><ShieldCheck className="h-5 w-5" aria-hidden="true" /></span>
          <div className="min-w-0 flex-1">
            <p className="font-bold leading-tight">Pemeriksaan Siaga Mandiri</p>
            <p className="text-[13px] leading-snug text-mute">
              {safeAt ? `Anda menandai aman pukul ${fmtTime(safeAt)} WIB` : 'Konfirmasi status keselamatan Anda'}
            </p>
          </div>
          <button type="button" onClick={onSafe} className="shrink-0 rounded-xl bg-white px-4 py-2 text-sm font-bold shadow-card hover:bg-mist2">
            {safeAt ? 'Saya Masih Aman' : 'Saya Aman'}
          </button>
        </Card>
      </div>
    </>
  )
}
