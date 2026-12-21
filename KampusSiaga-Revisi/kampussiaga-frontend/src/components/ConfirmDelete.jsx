import { Trash2 } from 'lucide-react'
import { conditions } from '../data/mock'
import Modal from './Modal'
import { Button } from './ui'

export default function ConfirmDelete({ report, onClose, onConfirm }) {
  const active = report && report.status !== 'selesai'
  const cond = conditions.find((c) => c.key === report?.condition)
  return (
    <Modal open={!!report} onClose={onClose} labelledBy="m-hapus">
      <div className="text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-siaga-soft text-siaga"><Trash2 className="h-6 w-6" aria-hidden="true" /></span>
        <h2 id="m-hapus" className="mt-3 text-xl font-extrabold">{active ? 'Batalkan & hapus laporan?' : 'Hapus laporan?'}</h2>
        {report && (
          <p className="mt-2 text-sm leading-relaxed text-mute">
            Laporan <strong className="font-mono text-ink">{report.id}</strong> ({cond?.title}) akan dihapus dari perangkat ini.
            {active ? ' Laporan ini masih diproses; menghapusnya berarti Anda tidak jadi meminta bantuan.' : ''} Tindakan ini tidak dapat dibatalkan.
          </p>
        )}
      </div>
      <div className="mt-5 flex gap-3">
        <Button variant="soft" onClick={onClose} className="px-5">Batal</Button>
        <Button onClick={onConfirm} className="flex-1"><Trash2 className="h-4 w-4" aria-hidden="true" />Ya, hapus</Button>
      </div>
    </Modal>
  )
}
