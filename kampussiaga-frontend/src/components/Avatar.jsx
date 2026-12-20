import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export default function Avatar({ className = 'h-9 w-9' }) {
  const { settings } = useApp()
  const initials = settings.name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || 'MS'
  return (
    <Link
      to="/pengaturan" aria-label="Profil dan pengaturan"
      className={`grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand to-ink text-xs font-bold text-white ring-2 ring-white ${className}`}
    >
      {initials}
    </Link>
  )
}
