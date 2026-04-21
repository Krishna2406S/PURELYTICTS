import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const NAV_ITEMS = [
  { to: '/dashboard',          label: 'Home',           icon: '🏠', end: true },
  { to: '/dashboard/analysis', label: 'Water Analysis', icon: '🔬' },
  { to: '/dashboard/history',  label: 'History',        icon: '📋' },
  { to: '/dashboard/profile',  label: 'Profile',        icon: '👤' },
]

const ROLE_COLORS = {
  Industry: '#00b4d8',
  College:  '#a78bfa',
  School:   '#34d399',
}

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const roleColor = ROLE_COLORS[user?.role] || '#00b4d8'

  return (
    <aside style={{
      position: 'fixed',
      top: 0, left: 0,
      width: 'var(--sidebar-width)',
      height: '100vh',
      background: 'rgba(5, 12, 26, 0.96)',
      backdropFilter: 'blur(30px)',
      borderRight: '1px solid rgba(255,255,255,0.06)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 100,
      overflowY: 'auto',
    }}>
      {/* Logo */}
      <div style={{ padding: '28px 24px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: 38, height: 38, borderRadius: '10px',
            background: 'linear-gradient(135deg, #00b4d8, #00f5d4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.1rem', fontWeight: 800, color: '#03111f',
            boxShadow: '0 0 20px rgba(0,180,216,0.4)',
          }}>💧</div>
          <div>
            <div style={{
              fontFamily: 'Outfit, sans-serif', fontWeight: 800,
              fontSize: '1.2rem', letterSpacing: '-0.5px',
              background: 'linear-gradient(135deg, #00b4d8, #00f5d4)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>Purelytics</div>
            <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', letterSpacing: '0.5px', marginTop: '-2px' }}>
              Water Quality AI
            </div>
          </div>
        </div>
      </div>

      {/* User Card */}
      <div style={{ padding: '0 16px 24px' }}>
        <div style={{
          padding: '14px 16px',
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: '12px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: `linear-gradient(135deg, ${roleColor}33, ${roleColor}66)`,
              border: `2px solid ${roleColor}66`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.9rem', fontWeight: 700, color: roleColor,
              flexShrink: 0,
            }}>
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{
                fontSize: '0.85rem', fontWeight: 600,
                color: 'var(--text-primary)', whiteSpace: 'nowrap',
                overflow: 'hidden', textOverflow: 'ellipsis',
              }}>{user?.name}</div>
              <div style={{
                fontSize: '0.68rem', color: roleColor, fontWeight: 600,
                background: `${roleColor}20`, borderRadius: '4px',
                padding: '1px 6px', display: 'inline-block', marginTop: '2px',
              }}>{user?.role}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '0 12px' }}>
        <div style={{
          fontSize: '0.62rem', fontWeight: 700, color: 'var(--text-muted)',
          letterSpacing: '1.5px', textTransform: 'uppercase',
          padding: '0 12px', marginBottom: '8px',
        }}>Navigation</div>

        {NAV_ITEMS.map(({ to, label, icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '11px 14px',
              borderRadius: '10px',
              marginBottom: '3px',
              textDecoration: 'none',
              transition: 'all 0.2s ease',
              background: isActive
                ? 'linear-gradient(135deg, rgba(0,180,216,0.15), rgba(0,245,212,0.08))'
                : 'transparent',
              border: isActive
                ? '1px solid rgba(0,180,216,0.25)'
                : '1px solid transparent',
              color: isActive ? 'var(--accent-aqua)' : 'var(--text-secondary)',
            })}
          >
            {({ isActive }) => (
              <>
                <span style={{ fontSize: '1rem', minWidth: '20px', textAlign: 'center' }}>{icon}</span>
                <span style={{
                  fontSize: '0.87rem',
                  fontWeight: isActive ? 600 : 400,
                  letterSpacing: '0.2px',
                }}>{label}</span>
                {isActive && (
                  <div style={{
                    marginLeft: 'auto',
                    width: 6, height: 6,
                    borderRadius: '50%',
                    background: 'var(--accent-aqua)',
                    boxShadow: '0 0 8px var(--accent-aqua)',
                  }} />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer / Logout */}
      <div style={{ padding: '16px 12px 24px' }}>
        <div style={{
          height: '1px',
          background: 'rgba(255,255,255,0.06)',
          marginBottom: '16px',
        }} />
        <button
          onClick={handleLogout}
          style={{
            display: 'flex', alignItems: 'center', gap: '12px',
            width: '100%', padding: '11px 14px',
            borderRadius: '10px', border: '1px solid rgba(255,82,82,0.15)',
            background: 'rgba(255,82,82,0.06)',
            color: '#ff7070', cursor: 'pointer',
            fontSize: '0.87rem', fontWeight: 500,
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(255,82,82,0.15)'
            e.currentTarget.style.borderColor = 'rgba(255,82,82,0.3)'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'rgba(255,82,82,0.06)'
            e.currentTarget.style.borderColor = 'rgba(255,82,82,0.15)'
          }}
        >
          <span style={{ fontSize: '1rem' }}>🚪</span>
          Logout
        </button>

        <div style={{
          marginTop: '16px', textAlign: 'center',
          fontSize: '0.65rem', color: 'var(--text-muted)',
        }}>
          © 2024 Purelytics v1.0
        </div>
      </div>
    </aside>
  )
}
