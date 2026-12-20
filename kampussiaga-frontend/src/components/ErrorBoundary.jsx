import { Component } from 'react'
import { STORAGE_KEY } from '../context/AppContext'

// Menampilkan pesan error di layar (bukan halaman kosong) dan menyediakan jalan keluar.
export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('KampusSiaga error:', error, info?.componentStack)
  }

  resetData = () => {
    try { localStorage.removeItem(STORAGE_KEY) } catch { /* abaikan */ }
    window.location.assign('/')
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div role="alert" className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 p-6">
        <h1 className="text-2xl font-extrabold text-ink">Terjadi kesalahan</h1>
        <p className="text-mute">Aplikasi gagal ditampilkan. Coba muat ulang. Jika masih gagal, atur ulang data lokal aplikasi.</p>
        <pre className="max-h-40 overflow-auto rounded-xl bg-white p-3 text-xs text-siaga shadow-card">{String(this.state.error?.message || this.state.error)}</pre>
        <div className="flex gap-3">
          <button type="button" onClick={() => window.location.reload()} className="min-h-12 flex-1 rounded-2xl bg-mist font-bold text-ink hover:bg-mist2">Muat ulang</button>
          <button type="button" onClick={this.resetData} className="min-h-12 flex-1 rounded-2xl bg-siaga font-bold text-white hover:bg-siaga-dark">Atur ulang data</button>
        </div>
      </div>
    )
  }
}
