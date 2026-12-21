import { CircleAlert, ChevronRight, Home, MapPin, Phone, RefreshCw, ShieldCheck, WifiOff, BadgeCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { PageHeader } from '../components/Header'
import { Button, Card, Chip, IconBox } from '../components/ui'
import { useApp } from '../context/AppContext'
import { describeLocation } from '../utils/location'
import { telHref } from '../utils/format'

export default function Failed() {
  const { draft } = useApp()
  const navigate = useNavigate()
  const loc = describeLocation(draft)

  return (
    <>
      <PageHeader title="Laporan Gagal" to="/" />
      <div className="space-y-5 px-5 pb-8 pt-6">
        <div className="text-center">
          <Chip tone="red" className="text-[11px] font-extrabold"><span className="h-2 w-2 rounded-full bg-siaga" aria-hidden="true" />STATUS: PENGIRIMAN GAGAL</Chip>
          <div className="relative mx-auto mt-5 grid h-28 w-28 place-items-center">
            <span className="absolute inset-0 rounded-full bg-siaga/15" aria-hidden="true" />
            <span className="grid h-20 w-20 place-items-center rounded-full bg-siaga-soft text-5xl font-extrabold text-siaga" aria-hidden="true">!</span>
            <span className="absolute -bottom-1 -right-1 grid h-9 w-9 place-items-center rounded-full bg-white text-siaga shadow-card"><WifiOff className="h-4 w-4" aria-hidden="true" /></span>
          </div>
          <h1 className="mt-4 text-2xl font-extrabold">Gagal Mengirim Laporan</h1>
          <p className="mx-auto mt-2 max-w-xs text-[15px] text-mute">Terjadi kesalahan saat mengirim laporan. Silakan coba lagi atau hubungi pos keamanan kampus secara langsung.</p>
        </div>

        <Card className="space-y-2 bg-mist p-4 shadow-none">
          <div className="flex items-start gap-3">
            <IconBox icon={CircleAlert} tone="slate" className="bg-white" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2"><p className="font-bold">Alasan Kegagalan</p><Chip tone="blue" className="font-mono text-[10px]">SIMULASI</Chip></div>
              <p className="mt-1 text-sm leading-snug text-mute">Koneksi terputus saat sinkronisasi data telemetri darurat ke pusat komando.</p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 pl-14 text-xs font-semibold text-mute">
            <span>Kode Error:</span>
            <code className="rounded-md bg-siaga-soft px-2 py-1 font-mono text-[11px] font-bold text-siaga">ERR_TIMEOUT_NETWORK_408</code>
          </div>
        </Card>

        <Card className="flex items-center gap-3 p-4">
          <IconBox icon={MapPin} tone="blue" className="h-12 w-12" />
          <div className="min-w-0 flex-1"><p className="font-bold leading-tight">Lokasi Terakhir Tersimpan</p><p className="text-sm text-mute">{loc.name} • Akurasi {loc.live ? `±${Math.round(loc.accuracy)}m` : '8m'}</p></div>
          <BadgeCheck className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
        </Card>

        <a href={telHref('021-888-777')} className="flex items-center gap-3 rounded-2xl bg-siaga p-4 text-white shadow-cta hover:bg-siaga-dark">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white/20"><Phone className="h-5 w-5" aria-hidden="true" /></span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block text-[11px] font-bold tracking-wide text-white/80">PANGGILAN DARURAT CEPAT</span>
            <span className="block text-2xl font-extrabold">021-888-777</span>
            <span className="block text-sm text-white/90">Satpam & Patroli Kampus Siaga 24 Jam</span>
          </span>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/20"><ChevronRight className="h-5 w-5" aria-hidden="true" /></span>
        </a>

        <div className="space-y-3">
          <Button variant="danger" onClick={() => navigate('/laporan/kirim', { replace: true })} className="w-full"><RefreshCw className="h-5 w-5" aria-hidden="true" />Coba Lagi Kirim Laporan</Button>
          <Button as={Link} to="/" variant="soft" className="w-full"><Home className="h-5 w-5" aria-hidden="true" />Kembali ke Beranda</Button>
        </div>
        <p className="flex items-start gap-2 text-sm text-mute"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />Data draf laporan Anda tersimpan secara offline di perangkat.</p>
      </div>
    </>
  )
}
