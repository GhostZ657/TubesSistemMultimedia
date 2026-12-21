import { MapPin } from 'lucide-react'
import { cn } from '../utils/format'

// Peta ilustratif kampus (SVG lokal, tanpa layanan peta eksternal).
export default function MapView({ pins = [], className, label = 'Peta lokasi kampus', children }) {
  return (
    <div role="img" aria-label={label} className={cn('relative overflow-hidden rounded-xl bg-[#dce6fa]', className)}>
      <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <rect width="400" height="220" fill="#dce6fa" />
        <rect x="236" y="120" width="128" height="76" rx="14" fill="#cfe9dc" />
        <rect x="18" y="128" width="52" height="60" rx="10" fill="#cfe9dc" />
        <g fill="#c4d3f3">
          <rect x="96" y="22" width="70" height="44" rx="6" /><rect x="214" y="18" width="84" height="40" rx="6" />
          <rect x="96" y="124" width="74" height="52" rx="6" /><rect x="22" y="22" width="40" height="50" rx="6" />
          <rect x="330" y="20" width="52" height="68" rx="6" /><rect x="214" y="72" width="40" height="32" rx="6" />
        </g>
        <g stroke="#fff" strokeLinecap="round" fill="none">
          <path d="M0 98H400M0 200H400" strokeWidth="11" />
          <path d="M80 0V220M200 0V220M318 0V220" strokeWidth="9" />
          <path d="M0 160L400 70" strokeWidth="5" />
        </g>
        <g fill="#6c7ea8" fontSize="8" fontWeight="600" fontFamily="Inter, sans-serif">
          <text x="100" y="48">Gedung A</text><text x="222" y="42">Rektorat</text>
          <text x="104" y="154">Perpustakaan</text><text x="250" y="162">Lapangan</text><text x="336" y="56">Asrama</text>
        </g>
      </svg>
      {pins.map((p, i) => (
        <span key={p.id ?? i} className="absolute -translate-x-1/2 -translate-y-full" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
          {p.active && <span className="animate-sos absolute left-1/2 top-full h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-siaga/40" aria-hidden="true" />}
          <MapPin className={cn('relative drop-shadow', p.active ? 'h-8 w-8 text-siaga' : 'h-6 w-6 text-brand')} fill="currentColor" stroke="#fff" strokeWidth={1.5} />
        </span>
      ))}
      {children}
    </div>
  )
}
