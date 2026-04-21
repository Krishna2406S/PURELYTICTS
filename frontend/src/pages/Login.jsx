import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    if (error) setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) {
      setError('Please fill in all fields.')
      return
    }
    setLoading(true)
    try {
      await login(form.email, form.password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(ellipse 80% 60% at 50% 30%, #0d2040 0%, #050c1a 70%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px', position: 'relative', overflow: 'hidden',
    }}>
      {/* BG orbs */}
      <div style={{ position: 'absolute', width: 500, height: 500, borderRadius: '50%', top: '-15%', left: '-10%', background: 'radial-gradient(circle, rgba(0,180,216,0.07), transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', bottom: '-10%', right: '-8%', background: 'radial-gradient(circle, rgba(0,245,212,0.06), transparent 70%)', pointerEvents: 'none' }} />

      <div className="anim-scale-in" style={{ width: '100%', maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <div style={{
              width: 44, height: 44, borderRadius: '12px',
              background: 'linear-gradient(135deg, #00b4d8, #00f5d4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.3rem', boxShadow: '0 0 30px rgba(0,180,216,0.4)',
            }}>💧</div>
            <span style={{
              fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.6rem',
              background: 'linear-gradient(135deg, #00b4d8, #00f5d4)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>Purelytics</span>
          </Link>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '8px' }}>
            Smart Water Quality Analysis
          </p>
        </div>

        {/* Card */}
        <div className="glass-strong" style={{ padding: '40px' }}>
          <h1 style={{
            fontFamily: 'Outfit, sans-serif', fontSize: '1.6rem', fontWeight: 800,
            marginBottom: '6px', textAlign: 'center',
          }}>Welcome Back</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', marginBottom: '28px' }}>
            Sign in to your Purelytics account
          </p>

          {error && (
            <div style={{
              background: 'rgba(255,82,82,0.08)', border: '1px solid rgba(255,82,82,0.25)',
              borderRadius: '10px', padding: '12px 16px',
              color: '#ff7070', fontSize: '0.85rem', marginBottom: '20px',
              display: 'flex', alignItems: 'center', gap: '8px',
            }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                id="login-email"
                className="form-input"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                id="login-password"
                className="form-input"
                type="password"
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
              />
            </div>

            <button
              id="login-submit"
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ marginTop: '8px', width: '100%', padding: '14px', fontSize: '0.95rem' }}
            >
              {loading ? (
                <><div className="spinner spinner-sm" /> Signing in...</>
              ) : 'Sign In →'}
            </button>
          </form>

          <div style={{
            textAlign: 'center', marginTop: '24px',
            fontSize: '0.85rem', color: 'var(--text-muted)',
          }}>
            Don't have an account?{' '}
            <Link to="/signup" style={{ color: 'var(--accent-blue)', fontWeight: 600, textDecoration: 'none' }}>
              Create one free →
            </Link>
          </div>
        </div>

        {/* Demo hint */}
        <div style={{
          marginTop: '16px', textAlign: 'center',
          fontSize: '0.75rem', color: 'var(--text-muted)',
        }}>
          <Link to="/" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}
