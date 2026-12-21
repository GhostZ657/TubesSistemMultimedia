import { useEffect, useState } from 'react'
import { apiFetch } from '../utils/api'

export default function AdminDashboard() {
  const [reports, setReports] = useState([])
  const [filter, setFilter] = useState('semua')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const user = JSON.parse(localStorage.getItem('ks_user') || '{}')

  async function fetchReports() {
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch('/api/reports')
      setReports(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Gagal memuat laporan')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReports()
  }, [])

  async function updateStatus(id, status) {
    setError('')
    const stage = status === 'selesai' ? 3 : 2
    try {
      await apiFetch(`/api/reports/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, stage }),
      })
      fetchReports()
    } catch (err) {
      setError(err.message || 'Gagal mengubah status laporan')
    }
  }

  async function deleteReport(id) {
    if (!window.confirm(`Hapus laporan ${id}?`)) return
    setError('')
    try {
      await apiFetch(`/api/reports/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      })
      fetchReports()
    } catch (err) {
      setError(err.message || 'Gagal menghapus laporan')
    }
  }

  function handleLogout() {
    localStorage.removeItem('ks_user')
    localStorage.removeItem('ks_token')
    window.location.href = '/login'
  }

  const total = reports.length
  const diproses = reports.filter((r) => r.status !== 'selesai').length
  const selesai = reports.filter((r) => r.status === 'selesai').length
  const filtered = filter === 'semua'
    ? reports
    : reports.filter((r) => (filter === 'selesai' ? r.status === 'selesai' : r.status !== 'selesai'))

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: 20, fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22 }}>Dashboard Admin KampusSiaga</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>Login sebagai: <strong>{user.name || 'Admin'}</strong></p>
        </div>
        <button
          onClick={handleLogout}
          style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontWeight: 600 }}
        >
          Logout
        </button>
      </div>

      {/* Ringkasan */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
        <div style={{ background: '#f1f5f9', padding: 16, borderRadius: 12 }}>
          <div style={{ fontSize: 12, color: '#475569' }}>Total Laporan</div>
          <div style={{ fontSize: 26, fontWeight: 700 }}>{total}</div>
        </div>
        <div style={{ background: '#fef3c7', padding: 16, borderRadius: 12 }}>
          <div style={{ fontSize: 12, color: '#92400e' }}>Diproses</div>
          <div style={{ fontSize: 26, fontWeight: 700 }}>{diproses}</div>
        </div>
        <div style={{ background: '#dcfce7', padding: 16, borderRadius: 12 }}>
          <div style={{ fontSize: 12, color: '#166534' }}>Selesai</div>
          <div style={{ fontSize: 26, fontWeight: 700 }}>{selesai}</div>
        </div>
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        {['semua', 'diproses', 'selesai'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '6px 12px',
              borderRadius: 999,
              border: '1px solid #cbd5e1',
              background: filter === f ? '#0f172a' : '#fff',
              color: filter === f ? '#fff' : '#0f172a',
              cursor: 'pointer',
              textTransform: 'capitalize',
            }}
          >
            {f}
          </button>
        ))}
      </div>

      {error && (
        <div style={{ background: '#fee2e2', color: '#b91c1c', padding: 10, borderRadius: 8, fontSize: 13, marginBottom: 12 }}>
          {error}
        </div>
      )}

      {loading ? (
        <p>Memuat laporan...</p>
      ) : filtered.length === 0 ? (
        <p style={{ color: '#64748b' }}>Belum ada laporan.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map((r) => (
            <div
              key={r.id}
              style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 14, background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}
            >
              <div>
                <div style={{ fontWeight: 700 }}>
                  {r.id} — {r.condition}
                  <span
                    style={{
                      marginLeft: 8,
                      fontSize: 11,
                      padding: '2px 8px',
                      borderRadius: 999,
                      background: r.status === 'selesai' ? '#dcfce7' : '#fef3c7',
                      color: r.status === 'selesai' ? '#166534' : '#92400e',
                    }}
                  >
                    {r.status}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: '#475569', marginTop: 4 }}>
                  Pelapor: <strong>{r.createdBy || 'user'}</strong> | Lokasi: {r.locationId}
                </div>
                {r.notes && <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>{r.notes}</div>}
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                {r.status !== 'selesai' ? (
                  <button
                    onClick={() => updateStatus(r.id, 'selesai')}
                    style={{ padding: '6px 12px', borderRadius: 8, border: 'none', background: '#16a34a', color: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
                  >
                    Tandai Selesai
                  </button>
                ) : (
                  <button
                    onClick={() => updateStatus(r.id, 'diproses')}
                    style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontSize: 12 }}
                  >
                    Ubah ke Diproses
                  </button>
                )}
                <button
                  onClick={() => deleteReport(r.id)}
                  style={{ padding: '6px 12px', borderRadius: 8, border: 'none', background: '#dc2626', color: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
