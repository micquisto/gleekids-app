import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth-context'

export default function ProtectedRoute({ children }) {
  const { user, isAdmin, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="admin-spinner" aria-hidden="true" />
        <p>Loading admin...</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />
  }

  if (!isAdmin) {
    return (
      <div className="admin-denied">
        <h1>No admin access</h1>
        <p>This account is signed in but does not have the admin role.</p>
        <a className="admin-btn" href="/">Back to site</a>
      </div>
    )
  }

  return children
}
