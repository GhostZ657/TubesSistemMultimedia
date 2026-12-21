import { Bell, ChevronRight, LogOut, MapPin, RotateCcw, WifiOff } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Modal from '../components/Modal'
import { PageHeader } from '../components/Header'
import { Button, Card, Toggle } from '../components/ui'
import { useApp } from '../context/AppContext'

export default function Settings() {
  const { settings, updateSettings, contacts, resetAll, notify } = useApp()
  const [confirm, setConfirm] = useState(false)
  const field = 'min-h-12 w-full rounded-xl bg-mist px-3.5 text-[15px] placeholder:text-slate-500 focus:bg-white'

  const rows = [
    { key: 'notif', icon: Bell, title: 'Notifikasi peringatan', text: 'Terima pengumuman dan peringatan dari posko.' },
    { key: 'preciseLocation', icon: MapPin, title: 'Lokasi akurat', text: 'Gunakan GPS perangkat untuk menandai titik kejadian otomatis saat membuat laporan.' },
    { key: 'simulateFailure', icon: WifiOff, title: 'Simulasikan gagal kirim', text: 'Pengiriman laporan berikutnya akan gagal satu kali, untuk mencoba layar kesalahan.' },
  ]

  function handleLogout() {
    localStorage.removeItem('ks_user')
    localStorage.removeItem('ks_token')
    window.location.href = '/login'
  }

  return (
    <>
      <PageHeader title="Pengaturan" to="/" />
      <div className="space-y-5 px-5 pb-8 pt-4">
        <Card className="space-y-3 p-4">
          <h2 className="font-bold">Profil</h2>
          <div>
            <label htmlFor="s-nama" className="mb-1 block text-sm font-semibold">Nama</label>
            <input id="s-nama" value={settings.name} onChange={(e) => updateSettings({ name: e.target.value })} maxLength={40} className={field} />
          </div>
          <div>
            <label htmlFor="s-nim" className="mb-1 block text-sm font-semibold">NIM <span className="font-normal text-mute">(opsional)</span></label>
            <input id="s-nim" value={settings.nim} onChange={(e) => updateSettings({ nim: e.target.value })} inputMode="numeric" maxLength={20} className={field} placeholder="Mis. 1301234567" />
          </div>
        </Card>

        <Card className="divide-y divide-mist">
          {rows.map(({ key, icon: Icon, title, text }) => (
            <div key={key} className="flex items-center gap-3 p-4">
              <Icon className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
              <div className="min-w-0 flex-1"><p className="font-bold leading-tight">{title}</p><p className="text-sm text-mute">{text}</p></div>
              <Toggle checked={settings[key]} onChange={(v) => updateSettings({ [key]: v })} label={title} />
            </div>
          ))}
        </Card>

        <Link to="/kontak" className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-card hover:shadow-lg">
          <span><span className="block font-bold">Kontak darurat pribadi</span><span className="text-sm text-mute">{contacts.length} kontak tersimpan</span></span>
          <ChevronRight className="h-5 w-5 text-mute" aria-hidden="true" />
        </Link>

        <div className="space-y-3">
          <Button variant="soft" onClick={() => setConfirm(true)} className="w-full text-siaga"><RotateCcw className="h-5 w-5" aria-hidden="true" />Atur ulang data prototipe</Button>
          <Button variant="soft" onClick={handleLogout} className="w-full text-siaga"><LogOut className="h-5 w-5" aria-hidden="true" />Keluar (Logout)</Button>
        </div>
      </div>

      <Modal open={confirm} onClose={() => setConfirm(false)} labelledBy="m-reset">
        <h2 id="m-reset" className="text-xl font-extrabold">Atur ulang data?</h2>
        <p className="mt-2 text-sm text-mute">Semua laporan, kontak, dan pengaturan akan dikembalikan ke data contoh awal.</p>
        <div className="mt-4 flex gap-3">
          <Button variant="soft" onClick={() => setConfirm(false)}>Batal</Button>
          <Button className="flex-1" onClick={() => { resetAll(); setConfirm(false); notify('Data prototipe dikembalikan.') }}>Ya, atur ulang</Button>
        </div>
      </Modal>
    </>
  )
}
