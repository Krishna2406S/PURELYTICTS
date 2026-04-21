import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { historyAPI } from '../api'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'

const ROLE_GREETINGS = {
  Industry: { icon: '🏭', label: 'Industrial Water Monitoring',  color: '#00b4d8' },
  College:  { icon: '🎓', label: 'Research & Lab Analytics',     color: '#a78bfa' },
  School:   { icon: '🏫', label: 'Educational Water Analysis',   color: '#34d399' },
}

/* ─── Mini tooltip ─── */
const AreaTip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div style={{
        background: 'rgba(5,12,26,0.96)', border: '1px solid rgba(0,180,216,0.2)',
        borderRadius: '10px', padding: '10px 14px', fontSize: '0.8rem',
      }}>
        <div style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>{label}</div>
        {payload.map(p => (
          <div key={p.name} style={{ color: p.color, fontWeight: 600 }}>
            {p.name}: {p.value}
          </div>
        ))}
      </div>
    )
  }
  return null
}

export default function DashboardHome() {
  const { user } = useAuth()
  const [analyses, setAnalyses] = useState([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    historyAPI.getAll()
      .then(r => setAnalyses(r.data.analyses || []))
      .catch(() => setAnalyses([]))
      .finally(() => setLoading(false))
  }, [])

  const safeCount   = analyses.filter(a => a.result === 'Safe').length
  const unsafeCount = analyses.filter(a => a.result === 'Unsafe').length
  const avgConf     = analyses.length
    ? (analyses.reduce((s, a) => s + (a.confidence || 0), 0) / analyses.length).toFixed(1)
    : '—'

  const roleInfo = ROLE_GREETINGS[user?.role] || ROLE_GREETINGS.Industry
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening'

  /* ── Chart data ── */
  // Group last 10 analyses by date for area chart
  const trendData = [...analyses].reverse().slice(-10).map((a, i) => ({
    label: new Date(a.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    Safe:   a.result === 'Safe'   ? 1 : 0,
    Unsafe: a.result === 'Unsafe' ? 1 : 0,
    Confidence: +(a.confidence || 0).toFixed(1),
  }))

  // Cumulative totals for area chart
  let cumSafe = 0, cumUnsafe = 0
  const cumulativeTrend = trendData.map(d => {
    cumSafe   += d.Safe
    cumUnsafe += d.Unsafe
    return { ...d, cumSafe, cumUnsafe }
  })

  const pieData = [
    { name: 'Safe',   value: safeCount,   color: '#00e676' },
    { name: 'Unsafe', value: unsafeCount, color: '#ff5252' },
  ]

  return (
    <div className="dashboard-page">
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
          <span style={{ fontSize: '1.8rem' }}>{roleInfo.icon}</span>
          <div>
            <h1 className="page-title">{greeting}, {user?.name?.split(' ')[0]}! 👋</h1>
            <p className="page-subtitle">{roleInfo.label} Dashboard</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {[
          { icon: '🔬', label: 'Total Analyses', value: analyses.length, bg: 'rgba(0,180,216,0.12)',  color: '#00b4d8' },
          { icon: '✅', label: 'Safe Results',    value: safeCount,        bg: 'rgba(0,230,118,0.12)', color: '#00e676' },
          { icon: '❌', label: 'Unsafe Results',  value: unsafeCount,      bg: 'rgba(255,82,82,0.12)', color: '#ff5252' },
          { icon: '📊', label: 'Avg Confidence',  value: avgConf === '—' ? '—' : `${avgConf}%`, bg: 'rgba(167,139,250,0.12)', color: '#a78bfa' },
        ].map(({ icon, label, value, bg, color }) => (
          <div key={label} className="glass stat-card">
            <div className="stat-icon" style={{ background: bg }}>
              <span>{icon}</span>
            </div>
            <div>
              <div className="stat-value" style={{ color }}>{value}</div>
              <div className="stat-label">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '28px' }}>
        <Link to="/dashboard/analysis" style={{ textDecoration: 'none' }}>
          <div className="glass" style={{
            padding: '28px', cursor: 'pointer', transition: 'all 0.3s ease',
            background: 'linear-gradient(135deg, rgba(0,180,216,0.08), rgba(0,245,212,0.04))',
            borderColor: 'rgba(0,180,216,0.15)',
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 20px 60px rgba(0,0,0,0.3)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none' }}
          >
            <div style={{ fontSize: '2.5rem', marginBottom: '14px' }}>🔬</div>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.15rem', fontWeight: 700, marginBottom: '6px' }}>
              New Water Analysis
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
              Enter water parameters and get an instant ML prediction
            </div>
            <div style={{ marginTop: '18px', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-blue)', fontSize: '0.85rem', fontWeight: 600 }}>
              Start Analysis <span>→</span>
            </div>
          </div>
        </Link>

        <Link to="/dashboard/history" style={{ textDecoration: 'none' }}>
          <div className="glass" style={{
            padding: '28px', cursor: 'pointer', transition: 'all 0.3s ease',
            background: 'linear-gradient(135deg, rgba(167,139,250,0.06), rgba(167,139,250,0.02))',
            borderColor: 'rgba(167,139,250,0.12)',
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 20px 60px rgba(0,0,0,0.3)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none' }}
          >
            <div style={{ fontSize: '2.5rem', marginBottom: '14px' }}>📋</div>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.15rem', fontWeight: 700, marginBottom: '6px' }}>
              View History
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
              Review past analyses, compare results and track trends
            </div>
            <div style={{ marginTop: '18px', display: 'flex', alignItems: 'center', gap: '6px', color: '#a78bfa', fontSize: '0.85rem', fontWeight: 600 }}>
              View All ({analyses.length}) <span>→</span>
            </div>
          </div>
        </Link>
      </div>

      {/* ── Charts row ── */}
      {analyses.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '28px' }}>

          {/* Cumulative Trend Area Chart */}
          <div className="glass" style={{ padding: '24px' }}>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: '0.95rem', fontWeight: 700, marginBottom: '4px' }}>
              📈 Cumulative Analysis Trend
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Safe vs Unsafe count over your last {trendData.length} analyses
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={cumulativeTrend} margin={{ left: -10, right: 10 }}>
                <defs>
                  <linearGradient id="gradSafe" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#00e676" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#00e676" stopOpacity={0}    />
                  </linearGradient>
                  <linearGradient id="gradUnsafe" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#ff5252" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#ff5252" stopOpacity={0}    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="label" tick={{ fontSize: 9, fill: 'var(--text-muted)' }} />
                <YAxis tick={{ fontSize: 9, fill: 'var(--text-muted)' }} allowDecimals={false} />
                <Tooltip content={<AreaTip />} />
                <Area type="monotone" dataKey="cumSafe"   name="Safe"   stroke="#00e676" fill="url(#gradSafe)"   strokeWidth={2} />
                <Area type="monotone" dataKey="cumUnsafe" name="Unsafe" stroke="#ff5252" fill="url(#gradUnsafe)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Pie breakdown */}
          <div className="glass" style={{ padding: '24px' }}>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: '0.95rem', fontWeight: 700, marginBottom: '4px' }}>
              🥧 Result Breakdown
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Overall safe vs unsafe distribution
            </div>
            {analyses.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', paddingTop: '40px' }}>
                No data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="42%" innerRadius={40} outerRadius={72} paddingAngle={4} dataKey="value">
                    {pieData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} opacity={0.85} />
                    ))}
                  </Pie>
                  <Legend
                    iconType="circle"
                    formatter={(val, entry) => (
                      <span style={{ color: entry.color, fontSize: '0.8rem' }}>
                        {val}: {entry.payload.value}
                      </span>
                    )}
                  />
                  <Tooltip
                    formatter={(v, n) => [v, n]}
                    contentStyle={{
                      background: 'rgba(5,12,26,0.95)',
                      border: '1px solid rgba(0,180,216,0.2)',
                      borderRadius: '10px', fontSize: '0.82rem',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      )}

      {/* Recent Analyses Table */}
      <div className="glass" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.05rem', fontWeight: 700 }}>Recent Analyses</div>
          <Link to="/dashboard/history" style={{ color: 'var(--accent-blue)', fontSize: '0.83rem', fontWeight: 600, textDecoration: 'none' }}>
            View All →
          </Link>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '32px' }}>
            <div className="spinner" />
          </div>
        ) : analyses.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '3rem', marginBottom: '12px' }}>💧</div>
            <div style={{ fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>No analyses yet</div>
            <div style={{ fontSize: '0.84rem', marginBottom: '20px' }}>Run your first water quality analysis to see results here</div>
            <Link to="/dashboard/analysis" className="btn btn-primary btn-sm">Start Analysis</Link>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>pH</th>
                  <th>Turbidity</th>
                  <th>Location</th>
                  <th>Result</th>
                  <th>Confidence</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {analyses.slice(0, 5).map((a) => (
                  <tr key={a.id}>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{a.title}</td>
                    <td>{a.ph?.toFixed(2) ?? '—'}</td>
                    <td>{a.turbidity?.toFixed(2) ?? '—'}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      {a.location ? `📍 ${a.location}` : '—'}
                    </td>
                    <td>
                      <span className={`badge ${a.result === 'Safe' ? 'badge-safe' : 'badge-unsafe'}`}>
                        {a.result === 'Safe' ? '✓' : '✗'} {a.result}
                      </span>
                    </td>
                    <td style={{ color: a.result === 'Safe' ? 'var(--safe-color)' : 'var(--unsafe-color)', fontWeight: 600 }}>
                      {a.confidence?.toFixed(1)}%
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{new Date(a.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
