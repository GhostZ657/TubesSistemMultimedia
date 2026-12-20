import { Bell, BookOpen, CircleAlert, ClipboardList, Map, PhoneCall, Settings, ShieldCheck, Siren } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { cn } from '../utils/format'
import { useApp } from '../context/AppContext'

const items = [
  { to: '/', label: 'Beranda', icon: CircleAlert, end: true },
  { to: '/direktori', label: 'Direktori Kampus', icon: Map },
  { to: '/panduan', label: 'Panduan Medis', icon: BookOpen },
  { to: '/kontak', label: 'Kontak', icon: PhoneCall },
  { to: '/laporan', label: 'Laporan Kejadian', icon: ClipboardList, end: true },
  { to: '/info', label: 'Peringatan & Info', icon: Bell },
  { to: '/pengaturan', label: 'Pengaturan', icon: Settings },
]

export default function Sidebar() {
  const { unreadCount } = useApp()
  return (
    <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col gap-6 bg-white px-5 py-6 lg:flex">
      <Link to="/" className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-siaga text-white"><ShieldCheck className="h-6 w-6" /></span>
        <span className="leading-tight">
          <span className="block text-lg font-extrabold text-ink">KampusSiaga</span>
          <span className="text-xs font-medium text-mute">Universitas Terpadu</span>
        </span>
      </Link>
      <nav aria-label="Navigasi utama" className="flex-1">
        <ul className="space-y-1">
          {items.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink to={to} end={end} className={({ isActive }) => cn('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold', isActive ? 'bg-siaga-soft text-siaga' : 'text-mute hover:bg-mist hover:text-ink')}>
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="flex-1">{label}</span>
                {to === '/info' && unreadCount > 0 && <span className="rounded-full bg-siaga px-2 text-xs font-bold text-white">{unreadCount}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <Link to="/laporan/baru" className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-siaga px-4 py-3 font-bold text-white shadow-cta hover:bg-siaga-dark">
        <Siren className="h-5 w-5" /> Kirim laporan SOS
      </Link>
    </aside>
  )
}
