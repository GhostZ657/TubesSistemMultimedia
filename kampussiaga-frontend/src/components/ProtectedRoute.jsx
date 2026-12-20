import { Navigate } from 'react-router-dom'

export default function ProtectedRoute({ allowedRole, children }) {
  const raw = localStorage.getItem('ks_user')
  const user = raw ? JSON.parse(raw) : null
  const token = localStorage.getItem('ks_token')

  if (!user || !token) {
    return <Navigate to="/login" replace />
  }

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />
  }

  return children
}
