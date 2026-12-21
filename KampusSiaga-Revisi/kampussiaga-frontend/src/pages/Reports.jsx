import { Camera, ChevronRight, ClipboardList, Film, Mic, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import ConfirmDelete from '../components/ConfirmDelete'
import { PageHeader } from '../components/Header'
import { Button, Chip, EmptyState } from '../components/ui'
import { useApp } from '../context/AppContext'
import { conditions } from '../data/mock'
import { describeLocation } from '../utils/location'
import { cn, fmtDateTime } from '../utils/format'

const tabs = [
  { key: 'semua', label: 'Semua' },
  { key: 'aktif', label: 'Aktif' },
  { key: 'selesai', label: 'Selesai' },
]

export default function Reports() {
  const { reports, removeReport, notify } = useApp()
  const [tab, setTab] = useState('semua')
  const [toDelete, setToDelete] = useState(null)
  const list = reports.filter((r) => tab === 'semua' || (tab === 'selesai' ? r.status === 'selesai' : r.status !== 'selesai'))

  return (
    <>
      <PageHeader title="Laporan Kejadian" to="/" />
      <div className="space-y-4 px-5 pb-8 pt-4">
        <div role="tablist" aria-label="Filter status laporan" className="grid grid-cols-3 gap-1 rounded-2xl bg-mist p-1">
          {tabs.map((t) => (
            <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)} className={cn('rounded-xl py-2 text-sm font-bold', tab === t.key ? 'bg-white text-ink shadow-card' : 'text-mute hover:text-ink')}>{t.label}</button>
          ))}
        </div>

        {list.length === 0 ? (
          <EmptyState icon={ClipboardList} title="Belum ada laporan" text={tab === 'aktif' ? 'Tidak ada laporan yang sedang ditangani.' : 'Laporan yang Anda kirim akan muncul di sini.'} action={<Button as={Link} to="/laporan/baru">Kirim laporan baru</Button>} />
        ) : (
          <ul className="space-y-3">
            {list.map((r) => {
              const cond = conditions.find((c) => c.key === r.condition)
              const loc = describeLocation(r)
              return (
                <li key={r.id} className="overflow-hidden rounded-2xl bg-white shadow-card">
                  <Link to={`/laporan/${r.id}`} className="block p-4 transition-colors hover:bg-mist/50">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-sm font-bold">{r.id}</p>
                        <p className="mt-1 font-bold leading-tight">{cond?.title}</p>
                        <p className="text-sm text-mute">{loc.name}</p>
                      </div>
                      <Chip tone={r.status === 'selesai' ? 'green' : 'red'}>{r.status === 'selesai' ? 'Selesai' : 'Diproses'}</Chip>
                    </div>
                    {(r.photoName || r.audioName || r.videoName) && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {r.photoName && <Chip tone="slate" className="py-0.5 text-[11px]"><Camera className="h-3 w-3" /> Foto</Chip>}
                        {r.audioName && <Chip tone="red" className="py-0.5 text-[11px]"><Mic className="h-3 w-3" /> Voice Note</Chip>}
                        {r.videoName && <Chip tone="blue" className="py-0.5 text-[11px]"><Film className="h-3 w-3" /> Video</Chip>}
                      </div>
                    )}
                    <div className="mt-3 flex items-center justify-between text-xs font-medium text-mute"><span>{fmtDateTime(r.createdAt)}</span><ChevronRight className="h-4 w-4" aria-hidden="true" /></div>
                  </Link>
                  <div className="flex justify-end border-t border-mist px-2 py-1">
                    <button type="button" onClick={() => setToDelete(r)} aria-label={`Hapus laporan ${r.id}`} className="flex min-h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-bold text-siaga hover:bg-siaga-soft">
                      <Trash2 className="h-4 w-4" aria-hidden="true" />{r.status === 'selesai' ? 'Hapus' : 'Batalkan & hapus'}
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}

        <Button as={Link} to="/laporan/baru" variant="soft" className="w-full text-siaga"><Plus className="h-5 w-5" aria-hidden="true" />Kirim Laporan Baru</Button>
      </div>
      <ConfirmDelete report={toDelete} onClose={() => setToDelete(null)} onConfirm={() => { removeReport(toDelete.id); setToDelete(null); notify('Laporan dihapus.') }} />
    </>
  )
}
