import { ChevronDown, Phone, Search, TriangleAlert, Video } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import FirstAidVideoPlayer from '../components/FirstAidVideoPlayer'
import { PageHeader } from '../components/Header'
import { Button, Chip, EmptyState, Card } from '../components/ui'
import { guides } from '../data/mock'
import { cn, telHref } from '../utils/format'

const toneByTag = { Kritis: 'red', Medis: 'green', Evakuasi: 'blue' }
const tagFilters = ['Semua', 'Kritis', 'Medis', 'Evakuasi']

export default function Guide() {
  const [q, setQ] = useState('')
  const [tag, setTag] = useState('Semua')
  const [open, setOpen] = useState('g1')
  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return guides.filter((g) => {
      const matchTag = tag === 'Semua' || g.tag === tag
      const matchQuery = !s || `${g.title} ${g.summary} ${g.tag}`.toLowerCase().includes(s)
      return matchTag && matchQuery
    })
  }, [q, tag])

  return (
    <>
      <PageHeader title="Panduan Medis & Video P3K" to="/" />
      <div className="space-y-4 px-5 pb-8 pt-4">
        <div className="flex gap-3 rounded-2xl bg-siaga-soft p-4" role="note">
          <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-siaga" aria-hidden="true" />
          <p className="text-sm leading-snug text-siaga-dark">Setiap panduan dilengkapi <strong>video contoh penanganan pertama</strong>. Untuk kondisi darurat, <Link to="/laporan/baru" className="font-bold underline">kirim laporan SOS</Link> atau hubungi posko lebih dulu.</p>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" aria-hidden="true" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari panduan, mis. CPR atau luka bakar" aria-label="Cari panduan" className="min-h-12 w-full rounded-2xl bg-white pl-10 pr-4 text-[15px] shadow-card placeholder:text-slate-500" />
        </div>

        <div className="flex flex-wrap gap-2">
          {tagFilters.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTag(t)}
              className={cn(
                'rounded-xl px-3.5 py-2 text-xs font-bold transition',
                tag === t ? 'bg-brand text-white shadow-card' : 'bg-white text-mute hover:text-ink',
              )}
            >
              {t}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <EmptyState icon={Search} title="Panduan tidak ditemukan" text="Coba kata kunci lain, misalnya “pingsan” atau “gempa”." />
        ) : (
          <ul className="space-y-3">
            {list.map((g) => {
              const isOpen = open === g.id
              return (
                <li key={g.id}>
                  <Card>
                    <button type="button" aria-expanded={isOpen} aria-controls={`panel-${g.id}`} onClick={() => setOpen(isOpen ? null : g.id)} className="flex w-full items-center gap-3 p-4 text-left">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-bold leading-tight">{g.title}</p>
                          <Chip tone={toneByTag[g.tag]} className="py-0.5">{g.tag}</Chip>
                          <Chip tone="slate" className="py-0.5 text-[11px]"><Video className="h-3 w-3 text-siaga" /> Video P3K</Chip>
                        </div>
                        <p className="mt-0.5 text-sm text-mute">{g.summary}</p>
                      </div>
                      <ChevronDown className={cn('h-5 w-5 shrink-0 text-mute transition-transform', isOpen && 'rotate-180')} aria-hidden="true" />
                    </button>
                    {isOpen && (
                      <div id={`panel-${g.id}`} className="space-y-4 border-t border-mist px-4 pb-4 pt-3">
                        <FirstAidVideoPlayer guide={g} autoPlay />
                        <ol className="list-decimal space-y-2 pl-5 text-[15px] leading-snug marker:font-bold marker:text-siaga">
                          {g.steps.map((s) => <li key={s}>{s}</li>)}
                        </ol>
                      </div>
                    )}
                  </Card>
                </li>
              )
            })}
          </ul>
        )}

        <Button as="a" href={telHref('021-888-702')} variant="blue" className="w-full"><Phone className="h-5 w-5" aria-hidden="true" />Hubungi Klinik PKM Siaga</Button>
      </div>
    </>
  )
}
