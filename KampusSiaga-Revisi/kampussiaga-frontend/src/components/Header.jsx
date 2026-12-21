import { ArrowLeft, Bell } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Avatar from './Avatar'

export function BrandHeader() {
  const { unreadCount } = useApp()
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-mist bg-white/85 px-5 py-3 backdrop-blur">
      <Link to="/" className="leading-tight">
        <span className="block text-xl font-extrabold tracking-tight text-ink">KampusSiaga</span>
        <span className="flex items-center gap-1.5 text-xs font-medium text-mute">
          <span className="h-2 w-2 rounded-full bg-ok" aria-hidden="true" /> Online • Siaga 24/7
        </span>
      </Link>
      <div className="flex items-center gap-3">
        <Link to="/info" aria-label={unreadCount ? `Peringatan, ${unreadCount} belum dibaca` : 'Peringatan'} className="relative grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-mist">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-siaga px-1 text-[10px] font-bold text-white">{unreadCount}</span>
          )}
        </Link>
        <Avatar className="h-10 w-10" />
      </div>
    </header>
  )
}

export function PageHeader({ title, to }) {
  const navigate = useNavigate()
  const back = () => (to ? navigate(to) : window.history.length > 1 ? navigate(-1) : navigate('/'))
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-mist bg-white/85 px-5 py-3 backdrop-blur">
      <button type="button" onClick={back} aria-label="Kembali" className="grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-mist">
        <ArrowLeft className="h-5 w-5" />
      </button>
      <h1 className="min-w-0 flex-1 truncate text-right text-lg font-bold text-ink">{title}</h1>
      <Avatar />
    </header>
  )
}
