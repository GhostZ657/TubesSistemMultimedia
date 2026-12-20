import { locations } from '../data/mock'

// Mengubah data lokasi pada draf/laporan (GPS atau titik kampus manual) menjadi satu bentuk seragam.
export function describeLocation(src = {}) {
  if (src.geo) {
    const { lat, lng, accuracy, address } = src.geo
    return {
      live: true, lat, lng, accuracy,
      name: src.locationNote?.trim() || 'Lokasi saat ini (GPS)',
      detail: address || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
      zone: 'GPS',
    }
  }
  const l = locations.find((x) => x.id === src.locationId) ?? locations[0]
  return { live: false, name: l.name, detail: l.detail, zone: l.zone, pin: l.pin }
}

export const mapsUrl = (lat, lng) => `https://www.google.com/maps?q=${lat},${lng}`

function distanceM(a, b) {
  const rad = (d) => (d * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * 6371000 * Math.asin(Math.sqrt(h))
}

// Dua laporan dianggap berlokasi sama bila titik kampusnya sama, atau titik GPS-nya berjarak < 75 m.
export function sameLocation(a, b) {
  if (a.geo && b.geo) return distanceM(a.geo, b.geo) < 75
  if (a.geo || b.geo) return false
  return a.locationId === b.locationId
}

export function getPosition() {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) { reject({ code: 0 }); return }
    if (window.isSecureContext === false) { reject({ code: -1 }); return }
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy }),
      (e) => reject(e),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 15000 },
    )
  })
}

export function geoErrorMessage(e) {
  switch (e?.code) {
    case 1: return 'Izin lokasi ditolak. Izinkan akses lokasi di browser, atau pilih titik lokasi secara manual.'
    case 2: return 'Lokasi perangkat tidak tersedia. Periksa GPS/koneksi, atau pilih titik lokasi secara manual.'
    case 3: return 'Pencarian lokasi terlalu lama. Coba lagi atau pilih titik lokasi secara manual.'
    case -1: return 'Lokasi hanya bisa dipakai lewat HTTPS atau localhost. Pilih titik lokasi secara manual.'
    default: return 'Browser ini tidak mendukung GPS. Pilih titik lokasi secara manual.'
  }
}

// Nama jalan/tempat dari OpenStreetMap Nominatim. Mengembalikan '' bila gagal (koordinat tetap dipakai).
export async function reverseGeocode(lat, lng) {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), 6000)
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&accept-language=id&lat=${lat}&lon=${lng}`
    const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } })
    if (!res.ok) return ''
    const data = await res.json()
    return data.display_name ? data.display_name.split(', ').slice(0, 4).join(', ') : ''
  } catch {
    return ''
  } finally {
    clearTimeout(t)
  }
}
