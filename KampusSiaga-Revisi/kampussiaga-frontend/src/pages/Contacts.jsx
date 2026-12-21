import { Headset, Phone, Plus, ShieldCheck, Stethoscope, Trash2, Truck, UserRound } from 'lucide-react'
import { useState } from 'react'
import { PageHeader } from '../components/Header'
import { Button, Card, IconBox } from '../components/ui'
import { useApp } from '../context/AppContext'
import { telHref } from '../utils/format'

const quick = [
  { name: 'Hotline Kampus 112', desc: '(021) 888-SOS • 24 jam', phone: '+6221888767', icon: Headset, tone: 'red' },
  { name: 'Satpam & Patroli', desc: '021-888-777 • 24 jam', phone: '021-888-777', icon: ShieldCheck, tone: 'blue' },
  { name: 'Klinik PKM Siaga', desc: '021-888-702 • 07.00–21.00', phone: '021-888-702', icon: Stethoscope, tone: 'green' },
  { name: 'Ambulans Kota', desc: '119 • layanan gawat darurat', phone: '119', icon: Truck, tone: 'slate' },
]

const phoneRe = /^\+?[0-9\s-]{8,16}$/

export default function Contacts() {
  const { contacts, addContact, removeContact, notify } = useApp()
  const [form, setForm] = useState({ name: '', relation: '', phone: '' })
  const [errors, setErrors] = useState({})

  const submit = (e) => {
    e.preventDefault()
    const err = {}
    if (!form.name.trim()) err.name = 'Nama wajib diisi.'
    if (!phoneRe.test(form.phone.trim())) err.phone = 'Masukkan nomor telepon yang valid (8–16 digit).'
    setErrors(err)
    if (Object.keys(err).length) return
    addContact({ name: form.name.trim(), relation: form.relation.trim() || 'Kontak darurat', phone: form.phone.trim() })
    setForm({ name: '', relation: '', phone: '' })
    notify('Kontak darurat ditambahkan.')
  }

  const field = 'min-h-12 w-full rounded-xl bg-mist px-3.5 text-[15px] placeholder:text-slate-500 focus:bg-white'

  return (
    <>
      <PageHeader title="Kontak Darurat" to="/" />
      <div className="space-y-6 px-5 pb-8 pt-4">
        <section aria-labelledby="h-cepat">
          <h2 id="h-cepat" className="mb-3 text-lg font-bold">Kontak Cepat Kampus</h2>
          <ul className="space-y-3">
            {quick.map(({ name, desc, phone, icon, tone }) => (
              <li key={name}>
                <Card className="flex items-center gap-3 p-3.5">
                  <IconBox icon={icon} tone={tone} />
                  <div className="min-w-0 flex-1"><p className="font-bold leading-tight">{name}</p><p className="text-sm text-mute">{desc}</p></div>
                  <a href={telHref(phone)} aria-label={`Telepon ${name}`} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-siaga text-white hover:bg-siaga-dark"><Phone className="h-5 w-5" /></a>
                </Card>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="h-pribadi">
          <h2 id="h-pribadi" className="mb-3 text-lg font-bold">Kontak Pribadi</h2>
          {contacts.length === 0 ? (
            <p className="rounded-2xl bg-white p-4 text-sm text-mute shadow-card">Belum ada kontak pribadi. Tambahkan orang yang perlu dihubungi saat keadaan darurat.</p>
          ) : (
            <ul className="space-y-3">
              {contacts.map((c) => (
                <li key={c.id}>
                  <Card className="flex items-center gap-3 p-3.5">
                    <IconBox icon={UserRound} tone="blue" />
                    <div className="min-w-0 flex-1"><p className="font-bold leading-tight">{c.name}</p><p className="truncate text-sm text-mute">{c.relation} • {c.phone}</p></div>
                    <a href={telHref(c.phone)} aria-label={`Telepon ${c.name}`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mist text-siaga hover:bg-siaga-soft"><Phone className="h-4 w-4" /></a>
                    <button type="button" onClick={() => { removeContact(c.id); notify('Kontak dihapus.') }} aria-label={`Hapus ${c.name}`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-mute hover:bg-siaga-soft hover:text-siaga"><Trash2 className="h-4 w-4" /></button>
                  </Card>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={submit} noValidate className="mt-4 space-y-3 rounded-2xl bg-white p-4 shadow-card">
            <h3 className="font-bold">Tambah kontak</h3>
            <div>
              <label htmlFor="c-nama" className="mb-1 block text-sm font-semibold">Nama</label>
              <input id="c-nama" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={field} placeholder="Nama lengkap" aria-invalid={!!errors.name} aria-describedby={errors.name ? 'e-nama' : undefined} />
              {errors.name && <p id="e-nama" role="alert" className="mt-1 text-sm font-semibold text-siaga">{errors.name}</p>}
            </div>
            <div>
              <label htmlFor="c-hub" className="mb-1 block text-sm font-semibold">Hubungan <span className="font-normal text-mute">(opsional)</span></label>
              <input id="c-hub" value={form.relation} onChange={(e) => setForm({ ...form, relation: e.target.value })} className={field} placeholder="Mis. Orang tua, teman sekamar" />
            </div>
            <div>
              <label htmlFor="c-tel" className="mb-1 block text-sm font-semibold">Nomor telepon</label>
              <input id="c-tel" type="tel" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={field} placeholder="0812-3456-7890" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'e-tel' : undefined} />
              {errors.phone && <p id="e-tel" role="alert" className="mt-1 text-sm font-semibold text-siaga">{errors.phone}</p>}
            </div>
            <Button type="submit" className="w-full"><Plus className="h-5 w-5" aria-hidden="true" />Simpan kontak</Button>
          </form>
        </section>
      </div>
    </>
  )
}
