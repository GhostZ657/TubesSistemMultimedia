import { Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import Shell from './layouts/Shell'
import AdminDashboard from './pages/AdminDashboard'
import Alerts from './pages/Alerts'
import Contacts from './pages/Contacts'
import Directory from './pages/Directory'
import Failed from './pages/Failed'
import Guide from './pages/Guide'
import Home from './pages/Home'
import Login from './pages/Login'
import More from './pages/More'
import NotFound from './pages/NotFound'
import ReportDetail from './pages/ReportDetail'
import ReportForm from './pages/ReportForm'
import Reports from './pages/Reports'
import Sending from './pages/Sending'
import Settings from './pages/Settings'
import Success from './pages/Success'

export default function App() {
  return (
    <Routes>
      {/* Halaman Login (publik) */}
      <Route path="login" element={<Login />} />

      {/* Dashboard Khusus Admin */}
      <Route
        path="admin"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* Area User */}
      <Route
        element={
          <ProtectedRoute allowedRole="user">
            <Shell nav />
          </ProtectedRoute>
        }
      >
        <Route index element={<Home />} />
        <Route path="panduan" element={<Guide />} />
        <Route path="kontak" element={<Contacts />} />
        <Route path="lainnya" element={<More />} />
        <Route path="direktori" element={<Directory />} />
        <Route path="info" element={<Alerts />} />
        <Route path="pengaturan" element={<Settings />} />
        <Route path="laporan" element={<Reports />} />
      </Route>

      <Route
        element={
          <ProtectedRoute allowedRole="user">
            <Shell nav={false} />
          </ProtectedRoute>
        }
      >
        <Route path="laporan/baru" element={<ReportForm />} />
        <Route path="laporan/kirim" element={<Sending />} />
        <Route path="laporan/berhasil" element={<Success />} />
        <Route path="laporan/gagal" element={<Failed />} />
        <Route path="laporan/:id" element={<ReportDetail />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
