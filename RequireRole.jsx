import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'

// Wrap a page in <RequireRole roles={['admin']}> to keep everyone else out.
export default function RequireRole({ roles, children }) {
  const { session, profile, loading } = useAuth()
  const location = useLocation()

  if (loading) return <div className="center-note">Loading…</div>
  if (!session) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  if (roles && !roles.includes(profile?.role)) return <Navigate to="/" replace />
  return children
}
