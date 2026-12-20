import { Bell, CheckCheck, ChevronDown, Megaphone, Info } from 'lucide-react'
import { useState } from 'react'
import { PageHeader } from '../components/Header'
import { Card, Chip, EmptyState } from '../components/ui'
import { useApp } from '../context/AppContext'
import { cn } from '../utils/format'

export default function Alerts() {
  const { alerts, markAlert, markAllAlerts, unreadCount, notify } = useApp()
  const [open, setOpen] = useState(null)

  const toggle = (a) => {
    setOpen(open === a.id ? null : a.id)
    if (!a.read) markAlert(a.id)
  }

  return (
    <>
      <PageHeader title="Peringatan & Info" to="/" />
      <div className="space-y-4 px-5 pb-8 pt-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-mute">{unreadCount ? `${unreadCount} belum dibaca` : 'Semua sudah dibaca'}</p>
          <button type="button" disabled={!unreadCount} onClick={() => { markAllAlerts(); notify('Semua peringatan ditandai dibaca.') }} className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-brand hover:bg-brand-soft disabled:text-slate-400 disabled:hover:bg-transparent">
            <CheckCheck className="h-4 w-4" aria-hidden="true" />Tandai semua dibaca
          </button>
        </div>

        {alerts.length === 0 ? (
          <EmptyState icon={Bell} title="Belum ada peringatan" text="Pengumuman dari posko akan muncul di sini." />
        ) : (
          <ul className="space-y-3">
            {alerts.map((a) => {
              const isOpen = open === a.id
              const Icon = a.kind === 'waspada' ? Megaphone : Info
              return (
                <li key={a.id}>
                  <Card className={cn(!a.read && 'ring-2 ring-brand/30')}>
                    <button type="button" aria-expanded={isOpen} onClick={() => toggle(a)} className="flex w-full items-start gap-3 p-4 text-left">
                      <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-xl', a.kind === 'waspada' ? 'bg-brand text-white' : 'bg-mist2 text-brand')}><Icon className="h-5 w-5" aria-hidden="true" /></span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2"><Chip tone={a.kind === 'waspada' ? 'red' : 'blue'} className="py-0.5 text-[11px] uppercase">{a.kind}</Chip>{!a.read && <span className="h-2 w-2 rounded-full bg-siaga" aria-label="Belum dibaca" />}<span className="text-xs text-mute">{a.time}</span></div>
                        <p className="mt-1 font-bold leading-snug">{a.title}</p>
                        {isOpen && <p className="mt-2 text-[15px] leading-snug text-mute">{a.body}</p>}
                      </div>
                      <ChevronDown className={cn('mt-1 h-5 w-5 shrink-0 text-mute transition-transform', isOpen && 'rotate-180')} aria-hidden="true" />
                    </button>
                  </Card>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </>
  )
}
