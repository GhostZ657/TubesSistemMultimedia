import { Clock, MapPin, Phone, Search, Navigation } from 'lucide-react'
import { useMemo, useState } from 'react'
import MapView from '../components/MapView'
import { PageHeader } from '../components/Header'
import { Card, Chip, EmptyState } from '../components/ui'
import { directory, directoryTypes } from '../data/mock'
import { cn, telHref } from '../utils/format'

const toneByType = { posko: 'red', medis: 'green', evakuasi: 'blue', satpam: 'slate' }

export default function Directory() {
  const [q, setQ] = useState('')
  const [type, setType] = useState('semua')
  const [selected, setSelected] = useState('d1')

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return directory.filter((d) => (type === 'semua' || d.type === type) && (!s || `${d.name} ${d.desc}`.toLowerCase().includes(s)))
  }, [q, type])

  const pins = list.map((d) => ({ id: d.id, ...d.pin, active: d.id === selected }))

  return (
    <>
      <PageHeader title="Direktori Kampus" to="/" />
      <div className="space-y-4 px-5 pb-8 pt-4">
        <MapView className="h-44" pins={pins} label="Peta posko dan jalur evakuasi kampus" />

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" aria-hidden="true" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari posko, klinik, titik kumpul..." aria-label="Cari lokasi" className="min-h-12 w-full rounded-2xl bg-white pl-10 pr-4 text-[15px] shadow-card placeholder:text-slate-500" />
        </div>

        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1" role="group" aria-label="Filter jenis lokasi">
          {directoryTypes.map((t) => (
            <button key={t.key} type="button" aria-pressed={type === t.key} onClick={() => setType(t.key)} className={cn('shrink-0 rounded-full px-4 py-2 text-sm font-bold', type === t.key ? 'bg-siaga text-white' : 'bg-white text-mute shadow-card hover:text-ink')}>{t.label}</button>
          ))}
        </div>

        {list.length === 0 ? (
          <EmptyState icon={Search} title="Lokasi tidak ditemukan" text="Coba kata kunci lain atau ubah filter jenis lokasi." />
        ) : (
          <ul className="space-y-3">
            {list.map((d) => (
              <li key={d.id}>
                <Card className={cn('p-4 transition', selected === d.id && 'ring-2 ring-siaga')}>
                  <button type="button" onClick={() => setSelected(d.id)} aria-pressed={selected === d.id} className="block w-full text-left">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-bold leading-tight">{d.name}</p>
                      <Chip tone={toneByType[d.type]} className="shrink-0 capitalize">{d.type}</Chip>
                    </div>
                    <p className="mt-1 text-sm text-mute">{d.desc}</p>
                    <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-mute">
                      <span className="flex items-center gap-1"><Navigation className="h-3.5 w-3.5" aria-hidden="true" />{d.distance} m dari Anda</span>
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden="true" />{d.hours}</span>
                    </p>
                  </button>
                  {selected === d.id && d.phone && (
                    <a href={telHref(d.phone)} className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-siaga-soft text-sm font-bold text-siaga hover:bg-siaga/15"><Phone className="h-4 w-4" aria-hidden="true" />Hubungi {d.phone}</a>
                  )}
                  {selected === d.id && !d.phone && (
                    <p className="mt-3 flex items-center gap-2 rounded-xl bg-mist p-3 text-xs font-semibold text-mute"><MapPin className="h-4 w-4 text-siaga" aria-hidden="true" />Titik ini tidak memiliki nomor telepon. Tuju lokasi yang ditandai di peta.</p>
                  )}
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}
