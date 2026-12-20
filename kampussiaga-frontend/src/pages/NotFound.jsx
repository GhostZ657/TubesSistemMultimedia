import { Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/Header'
import { Button, EmptyState } from '../components/ui'

export default function NotFound() {
  return (
    <>
      <PageHeader title="Halaman tidak ditemukan" to="/" />
      <div className="px-5 pt-8">
        <EmptyState icon={Compass} title="Halaman tidak ditemukan" text="Alamat yang Anda buka tidak tersedia. Kembali ke beranda untuk melanjutkan." action={<Button as={Link} to="/">Kembali ke Beranda</Button>} />
      </div>
    </>
  )
}
