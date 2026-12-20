import { Bell, ChevronRight, ClipboardList, Info, Map, Settings } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Modal from '../components/Modal'
import { PageHeader } from '../components/Header'
import { Button, Card, IconBox } from '../components/ui'
import { useApp } from '../context/AppContext'

export default function More() {
  const { unreadCount } = useApp()
  const [about, setAbout] = useState(false)
  const items = [
    { to: '/direktori', icon: Map, title: 'Direktori Kampus', text: 'Peta posko & jalur evakuasi', tone: 'blue' },
    { to: '/laporan', icon: ClipboardList, title: 'Laporan Kejadian', text: 'Riwayat & status laporan', tone: 'red' },
    { to: '/info', icon: Bell, title: 'Peringatan & Info', text: unreadCount ? `${unreadCount} belum dibaca` : 'Semua sudah dibaca', tone: 'green' },
    { to: '/pengaturan', icon: Settings, title: 'Pengaturan', text: 'Profil & preferensi', tone: 'slate' },
  ]
  return (
    <>
      <PageHeader title="Lainnya" to="/" />
      <div className="space-y-3 px-5 pb-8 pt-4">
        {items.map(({ to, icon, title, text, tone }) => (
          <Link key={to} to={to} className="block">
            <Card className="flex items-center gap-3 p-3.5 transition-shadow hover:shadow-lg">
              <IconBox icon={icon} tone={tone} />
              <div className="min-w-0 flex-1"><p className="font-bold leading-tight">{title}</p><p className="text-sm text-mute">{text}</p></div>
              <ChevronRight className="h-5 w-5 text-mute" aria-hidden="true" />
            </Card>
          </Link>
        ))}
        <button type="button" onClick={() => setAbout(true)} className="block w-full text-left">
          <Card className="flex items-center gap-3 p-3.5 transition-shadow hover:shadow-lg">
            <IconBox icon={Info} tone="slate" />
            <div className="min-w-0 flex-1"><p className="font-bold leading-tight">Tentang KampusSiaga</p><p className="text-sm text-mute">Versi prototipe 1.0</p></div>
            <ChevronRight className="h-5 w-5 text-mute" aria-hidden="true" />
          </Card>
        </button>
      </div>
      <Modal open={about} onClose={() => setAbout(false)} labelledBy="m-about">
        <h2 id="m-about" className="text-xl font-extrabold">Tentang KampusSiaga</h2>
        <p className="mt-2 text-sm leading-relaxed text-mute">KampusSiaga adalah prototipe frontend aplikasi tanggap darurat kampus. Semua laporan di aplikasi ini adalah simulasi dan tidak terhubung ke petugas atau layanan darurat sungguhan. Dalam keadaan darurat nyata, hubungi hotline kampus atau layanan gawat darurat setempat.</p>
        <Button onClick={() => setAbout(false)} className="mt-4 w-full">Mengerti</Button>
      </Modal>
    </>
  )
}
