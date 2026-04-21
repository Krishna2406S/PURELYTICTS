import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { authAPI, historyAPI } from '../api'

const ROLE_INFO = {
  Industry: { icon: '🏭', color: '#00b4d8', desc: 'Industrial water quality monitoring and compliance' },
  College:  { icon: '🎓', color: '#a78bfa', desc: 'University research, labs, and water science projects' },
  School:   { icon: '🏫', color: '#34d399', desc: 'Educational water analysis and safety awareness' },
}

export default function Profile() {
  const { user, setUser } = useAuth()
  const roleInfo = ROLE_INFO[user?.role] || ROLE_INFO.Industry
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

  const [analyses, setAnalyses] = useState([])
  const [loadingStats, setLoadingStats] = useState(true)

  // Edit mode state
  const [editing, setEditing]         = useState(false)
  const [editName, setEditName]       = useState(user?.name || '')
  const [editPass, setEditPass]       = useState('')
  const [editConfirm, setEditConfirm] = useState('')
  const [saving, setSaving]           = useState(false)
  const [saveMsg, setSaveMsg]         = useState('')
  const [saveErr, setSaveErr]         = useState('')

  useEffect(() => {
    historyAPI.getAll()
      .then(r => setAnalyses(r.data.analyses || []))
      .catch(() => setAnalyses([]))
      .finally(() => setLoadingStats(false))
  }, [])

  const safeCount   = analyses.filter(a => a.result === 'Safe').length
  const unsafeCount = analyses.filter(a => a.result === 'Unsafe').length
  const avgConf     = analyses.length
    ? (analyses.reduce((s, a) => s + (a.confidence || 0), 0) / analyses.length).toFixed(1)
    : null
  const safeRate = analyses.length ? ((safeCount / analyses.length) * 100).toFixed(0) : null

  const handleSave = async () => {
    setSaveMsg('')
    setSaveErr('')
    if (!editName.trim()) { setSaveErr('Name cannot be empty.'); return }
    if (editPass && editPass.length < 6) { setSaveErr('Password must be at least 6 characters.'); return }
    if (editPass && editPass !== editConfirm) { setSaveErr('Passwords do not match.'); return }

    setSaving(true)
    try {
      const payload = { name: editName.trim() }
      if (editPass) payload.password = editPass
      const res = await authAPI.updateProfile(payload)
      // Update stored user without losing token
      const updatedUser = res.data.user
      localStorage.setItem('user', JSON.stringify(updatedUser))
      setSaveMsg('✅ Profile updated successfully!')
      setEditing(false)
      setEditPass('')
      setEditConfirm('')
      // Force page reload to refresh AuthContext user
      window.dispatchEvent(new Event('profile-updated'))
    } catch (err) {
      setSaveErr(err.response?.data?.error || 'Update failed.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <h1 className="page-title">👤 Profile</h1>
        <p className="page-subtitle">Your Purelytics account details and analytics</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '24px', alignItems: 'start' }}>

        {/* ── Left: Avatar + stats ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Avatar card */}
          <div className="glass" style={{ padding: '32px', textAlign: 'center' }}>
            <div style={{
              width: 90, height: 90, borderRadius: '50%', margin: '0 auto 18px',
              background: `linear-gradient(135deg, ${roleInfo.color}33, ${roleInfo.color}88)`,
              border: `3px solid ${roleInfo.color}66`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.8rem', fontWeight: 800, color: roleInfo.color,
              boxShadow: `0 0 30px ${roleInfo.color}22`,
            }}>{initials}</div>

            <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.2rem', fontWeight: 800, marginBottom: '4px' }}>
              {user?.name}
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
              {user?.email}
            </div>

            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '7px',
              background: `${roleInfo.color}15`,
              border: `1px solid ${roleInfo.color}30`,
              borderRadius: '100px', padding: '6px 14px',
              fontSize: '0.82rem', fontWeight: 700, color: roleInfo.color,
            }}>
              {roleInfo.icon} {user?.role}
            </div>

            <div style={{ marginTop: '20px' }}>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => { setEditing(true); setEditName(user?.name || ''); setEditPass(''); setEditConfirm(''); setSaveErr(''); setSaveMsg('') }}
                style={{ width: '100%' }}
              >
                ✏️ Edit Profile
              </button>
            </div>
          </div>

          {/* Analytics mini stats */}
          <div className="glass" style={{ padding: '24px' }}>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: '0.95rem', fontWeight: 700, marginBottom: '16px' }}>
              📊 My Analytics
            </div>
            {loadingStats ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '20px' }}>
                <div className="spinner" style={{ width: 28, height: 28 }} />
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  { label: 'Total Analyses',  value: analyses.length, color: '#00b4d8', icon: '🔬' },
                  { label: 'Safe Results',    value: safeCount,       color: '#00e676', icon: '✅' },
                  { label: 'Unsafe Results',  value: unsafeCount,     color: '#ff5252', icon: '❌' },
                  { label: 'Avg Confidence',  value: avgConf ? `${avgConf}%` : '—', color: '#a78bfa', icon: '📈' },
                  { label: 'Safety Rate',     value: safeRate ? `${safeRate}%` : '—', color: '#34d399', icon: '🛡️' },
                ].map(({ label, value, color, icon }) => (
                  <div key={label} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '10px 14px', borderRadius: '10px',
                    background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '1rem' }}>{icon}</span>
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{label}</span>
                    </div>
                    <span style={{ fontSize: '1rem', fontWeight: 800, color }}>{value}</span>
                  </div>
                ))}

                {/* Safety rate progress bar */}
                {safeRate && (
                  <div style={{ marginTop: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Safety Rate</span>
                      <span style={{ fontSize: '0.75rem', color: '#34d399', fontWeight: 600 }}>{safeRate}%</span>
                    </div>
                    <div style={{ height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 6, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', width: `${safeRate}%`, borderRadius: 6,
                        background: 'linear-gradient(90deg, #00c853, #34d399)',
                        transition: 'width 1s ease',
                      }} />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ── Right: Info + edit + security ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Notifications */}
          {saveMsg && (
            <div style={{
              padding: '12px 16px', borderRadius: '10px',
              background: 'rgba(0,230,118,0.08)', border: '1px solid rgba(0,230,118,0.2)',
              color: '#86efac', fontSize: '0.87rem',
            }}>{saveMsg}</div>
          )}

          {/* Account Info / Edit */}
          <div className="glass" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1rem', fontWeight: 700 }}>
                Account Information
              </div>
              {editing ? (
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={handleSave}
                    disabled={saving}
                  >
                    {saving ? <><div className="spinner spinner-sm" /> Saving...</> : '💾 Save'}
                  </button>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => { setEditing(false); setSaveErr('') }}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => { setEditing(true); setEditName(user?.name || ''); setEditPass(''); setEditConfirm(''); setSaveErr(''); setSaveMsg('') }}
                >
                  ✏️ Edit
                </button>
              )}
            </div>

            {saveErr && (
              <div style={{
                padding: '10px 14px', borderRadius: '8px', marginBottom: '16px',
                background: 'rgba(255,82,82,0.08)', border: '1px solid rgba(255,82,82,0.2)',
                color: '#fca5a5', fontSize: '0.84rem',
              }}>⚠️ {saveErr}</div>
            )}

            {editing ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    id="profile-name"
                    className="form-input"
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    placeholder="Enter your full name"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    className="form-input"
                    value={user?.email}
                    disabled
                    style={{ opacity: 0.5, cursor: 'not-allowed' }}
                  />
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Email cannot be changed</div>
                </div>
                <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', margin: '4px 0' }} />
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Change Password (optional — leave blank to keep current)
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">New Password</label>
                    <input
                      id="profile-password"
                      className="form-input"
                      type="password"
                      value={editPass}
                      onChange={e => setEditPass(e.target.value)}
                      placeholder="Min. 6 characters"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Confirm Password</label>
                    <input
                      id="profile-confirm"
                      className="form-input"
                      type="password"
                      value={editConfirm}
                      onChange={e => setEditConfirm(e.target.value)}
                      placeholder="Repeat new password"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                {[
                  { label: 'Full Name',     value: user?.name,  icon: '👤' },
                  { label: 'Email Address', value: user?.email, icon: '📧' },
                  { label: 'Account Role',  value: user?.role,  icon: '🏷️' },
                  {
                    label: 'Member Since',
                    value: user?.created_at ? new Date(user.created_at).toLocaleDateString('en-IN', {
                      year: 'numeric', month: 'long', day: 'numeric',
                    }) : '—',
                    icon: '📅',
                  },
                ].map(({ label, value, icon }) => (
                  <div key={label} style={{
                    display: 'flex', alignItems: 'center', gap: '16px',
                    padding: '14px 0',
                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                  }}>
                    <span style={{ fontSize: '1.1rem', width: '24px', textAlign: 'center' }}>{icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '2px' }}>
                        {label}
                      </div>
                      <div style={{ fontSize: '0.92rem', color: 'var(--text-primary)', fontWeight: 500 }}>
                        {value || '—'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Role details */}
          <div className="glass" style={{ padding: '24px' }}>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1rem', fontWeight: 700, marginBottom: '14px' }}>
              Role Details
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{
                width: 52, height: 52, borderRadius: '14px',
                background: `${roleInfo.color}15`,
                border: `1px solid ${roleInfo.color}25`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.5rem',
              }}>{roleInfo.icon}</div>
              <div>
                <div style={{ fontWeight: 700, marginBottom: '4px', color: roleInfo.color }}>{user?.role}</div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {roleInfo.desc}
                </div>
              </div>
            </div>
          </div>

          {/* Security note */}
          <div className="glass" style={{ padding: '20px', borderColor: 'rgba(0,180,216,0.12)' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <span style={{ fontSize: '1.2rem' }}>🔒</span>
              <div>
                <div style={{ fontSize: '0.87rem', fontWeight: 600, marginBottom: '4px' }}>Account Security</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                  Your account is secured with JWT authentication. Passwords are hashed using Werkzeug PBKDF2-SHA256.
                  For support, contact <span style={{ color: 'var(--accent-blue)' }}>support@purelytics.ai</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
