import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        minHeight: '100vh', background: 'var(--bg-primary)',
        flexDirection: 'column', gap: '16px'
      }}>
        <div className="spinner" style={{ width: 48, height: 48, borderWidth: 4 }} />
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Loading Purelytics...</p>
      </div>
    )
  }

  return user ? children : <Navigate to="/login" replace />
}
