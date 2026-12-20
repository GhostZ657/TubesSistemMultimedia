import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef } from 'react'
import { cn } from '../utils/format'

const pinIcon = L.divIcon({
  className: 'ks-pin',
  iconSize: [32, 42],
  iconAnchor: [16, 42],
  html: '<svg viewBox="0 0 32 42" width="32" height="42" aria-hidden="true"><path d="M16 1C8 1 1.5 7.3 1.5 15.2 1.5 26 16 41 16 41s14.5-15 14.5-25.8C30.5 7.3 24 1 16 1z" fill="#b5121b" stroke="#fff" stroke-width="2"/><circle cx="16" cy="15" r="5.5" fill="#fff"/></svg>',
})

// Peta sungguhan (OpenStreetMap lewat Leaflet) dengan penanda lokasi dan lingkaran akurasi.
export default function LiveMap({ lat, lng, accuracy, className, label = 'Peta lokasi saat ini', interactive = true }) {
  const el = useRef(null)
  const map = useRef(null)
  const marker = useRef(null)
  const circle = useRef(null)

  useEffect(() => {
    const m = L.map(el.current, { attributionControl: false, zoomControl: interactive, dragging: interactive, scrollWheelZoom: false, touchZoom: interactive, doubleClickZoom: interactive })
    L.control.attribution({ prefix: false }).addTo(m)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(m)
    marker.current = L.marker([lat, lng], { icon: pinIcon, keyboard: false }).addTo(m)
    circle.current = L.circle([lat, lng], { radius: accuracy || 20, color: '#b5121b', weight: 1, fillColor: '#b5121b', fillOpacity: 0.12 }).addTo(m)
    m.setView([lat, lng], 17)
    map.current = m
    const t = setTimeout(() => m.invalidateSize(), 150)
    return () => { clearTimeout(t); m.remove(); map.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!map.current) return
    marker.current.setLatLng([lat, lng])
    circle.current.setLatLng([lat, lng]).setRadius(accuracy || 20)
    if (accuracy > 250) map.current.fitBounds(circle.current.getBounds(), { padding: [12, 12], maxZoom: 17 })
    else map.current.setView([lat, lng], 17)
  }, [lat, lng, accuracy])

  return <div ref={el} role="img" aria-label={label} className={cn('isolate h-full w-full rounded-xl bg-[#dce6fa]', className)} />
}
