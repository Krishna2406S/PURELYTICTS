import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ROLES = [
  { value: 'Industry', icon: '🏭', desc: 'Manufacturing, processing, utilities' },
  { value: 'College',  icon: '🎓', desc: 'University research & labs' },
  { value: 'School',   icon: '🏫', desc: 'School & educational institutes' },
]

export default function Signup() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    if (error) setError('')
  }

  const handleRoleSelect = (role) => {
    setForm(prev => ({ ...prev, role }))
    if (error) setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password || !form.role) {
      setError('Please fill in all fields and select a role.')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    setLoading(true)
    try {
      await register(form)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.')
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
      <div style={{ position: 'absolute', width: 500, height: 500, borderRadius: '50%', top: '-15%', right: '-10%', background: 'radial-gradient(circle, rgba(0,180,216,0.07), transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', width: 350, height: 350, borderRadius: '50%', bottom: '-10%', left: '-5%', background: 'radial-gradient(circle, rgba(0,245,212,0.06), transparent 70%)', pointerEvents: 'none' }} />

      <div className="anim-scale-in" style={{ width: '100%', maxWidth: 480 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <div style={{
              width: 40, height: 40, borderRadius: '11px',
              background: 'linear-gradient(135deg, #00b4d8, #00f5d4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.2rem', boxShadow: '0 0 25px rgba(0,180,216,0.4)',
            }}>💧</div>
            <span style={{
              fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.5rem',
              background: 'linear-gradient(135deg, #00b4d8, #00f5d4)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>Purelytics</span>
          </Link>
        </div>

        {/* Card */}
        <div className="glass-strong" style={{ padding: '36px' }}>
          <h1 style={{
            fontFamily: 'Outfit, sans-serif', fontSize: '1.55rem', fontWeight: 800,
            marginBottom: '4px', textAlign: 'center',
          }}>Create Account</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.83rem', textAlign: 'center', marginBottom: '24px' }}>
            Join Purelytics — Smart water quality prediction
          </p>

          {error && (
            <div style={{
              background: 'rgba(255,82,82,0.08)', border: '1px solid rgba(255,82,82,0.25)',
              borderRadius: '10px', padding: '11px 14px',
              color: '#ff7070', fontSize: '0.83rem', marginBottom: '18px',
              display: 'flex', alignItems: 'center', gap: '8px',
            }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Name + Email row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  id="signup-name"
                  className="form-input"
                  type="text"
                  name="name"
                  placeholder="Your name"
                  value={form.name}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  id="signup-email"
                  className="form-input"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                id="signup-password"
                className="form-input"
                type="password"
                name="password"
                placeholder="Min. 6 characters"
                value={form.password}
                onChange={handleChange}
              />
            </div>

            {/* Role Selection */}
            <div className="form-group">
              <label className="form-label">Select Your Role</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginTop: '2px' }}>
                {ROLES.map(({ value, icon, desc }) => {
                  const selected = form.role === value
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => handleRoleSelect(value)}
                      style={{
                        padding: '14px 8px',
                        borderRadius: '10px',
                        border: selected
                          ? '2px solid rgba(0,180,216,0.6)'
                          : '1px solid rgba(255,255,255,0.07)',
                        background: selected
                          ? 'linear-gradient(135deg, rgba(0,180,216,0.12), rgba(0,245,212,0.06))'
                          : 'rgba(255,255,255,0.03)',
                        cursor: 'pointer',
                        textAlign: 'center',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>{icon}</div>
                      <div style={{
                        fontSize: '0.8rem', fontWeight: 600,
                        color: selected ? 'var(--accent-aqua)' : 'var(--text-primary)',
                      }}>{value}</div>
                      <div style={{ fontSize: '0.63rem', color: 'var(--text-muted)', marginTop: '2px', lineHeight: 1.3 }}>{desc}</div>
                    </button>
                  )
                })}
              </div>
            </div>

            <button
              id="signup-submit"
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ marginTop: '6px', width: '100%', padding: '14px', fontSize: '0.95rem' }}
            >
              {loading ? (
                <><div className="spinner spinner-sm" /> Creating Account...</>
              ) : 'Create Account →'}
            </button>
          </form>

          <div style={{
            textAlign: 'center', marginTop: '20px',
            fontSize: '0.84rem', color: 'var(--text-muted)',
          }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--accent-blue)', fontWeight: 600, textDecoration: 'none' }}>
              Sign In →
            </Link>
          </div>
        </div>

        <div style={{ marginTop: '14px', textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <Link to="/" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>← Back to Home</Link>
        </div>
      </div>
    </div>
  )
}
