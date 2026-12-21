import { BookOpen, CircleAlert, Ellipsis, PhoneCall } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from '../utils/format'

const items = [
  { to: '/', label: 'Beranda', icon: CircleAlert, end: true },
  { to: '/panduan', label: 'Panduan', icon: BookOpen },
  { to: '/kontak', label: 'Kontak', icon: PhoneCall },
  { to: '/lainnya', label: 'Lainnya', icon: Ellipsis },
]

export default function BottomNav() {
  return (
    <nav aria-label="Navigasi utama" className="sticky bottom-0 z-30 border-t border-mist bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      <ul className="grid grid-cols-4">
        {items.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink to={to} end={end} className={({ isActive }) => cn('flex flex-col items-center gap-1 py-2.5 text-xs font-bold', isActive ? 'text-siaga' : 'text-mute hover:text-ink')}>
              <Icon className="h-6 w-6" aria-hidden="true" />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
