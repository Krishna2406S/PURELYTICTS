import { useEffect, useState } from 'react'
import { historyAPI } from '../api'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend,
} from 'recharts'

const PARAM_LABELS = {
  ph: 'pH', hardness: 'Hardness', solids: 'TDS',
  chloramines: 'Chloramines', sulfate: 'Sulfate', conductivity: 'Conductivity',
  organic_carbon: 'Org. Carbon', trihalomethanes: 'THM', turbidity: 'Turbidity',
}

/* ─── Detail Modal ─── */
function DetailModal({ analysis, onClose }) {
  if (!analysis) return null
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(10px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px',
    }} onClick={onClose}>
      <div className="glass-strong" style={{ maxWidth: 580, width: '100%', padding: '32px', maxHeight: '88vh', overflowY: 'auto' }}
        onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.2rem', fontWeight: 800, marginBottom: '4px' }}>
              {analysis.title}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {new Date(analysis.created_at).toLocaleString()}
            </div>
            {analysis.location && (
              <div style={{ fontSize: '0.78rem', color: 'var(--accent-blue)', marginTop: '4px' }}>
                📍 {analysis.location}
              </div>
            )}
          </div>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', color: 'var(--text-muted)',
            fontSize: '1.4rem', cursor: 'pointer', lineHeight: 1,
          }}>✕</button>
        </div>

        {/* Result banner */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px',
          padding: '16px 20px', borderRadius: '12px',
          background: analysis.result === 'Safe' ? 'rgba(0,230,118,0.08)' : 'rgba(255,82,82,0.08)',
          border: `1px solid ${analysis.result === 'Safe' ? 'rgba(0,230,118,0.2)' : 'rgba(255,82,82,0.2)'}`,
        }}>
          <span style={{ fontSize: '2rem' }}>{analysis.result === 'Safe' ? '✅' : '❌'}</span>
          <div>
            <div style={{
              fontFamily: 'Outfit, sans-serif', fontSize: '1.6rem', fontWeight: 900,
              color: analysis.result === 'Safe' ? '#00e676' : '#ff5252',
            }}>{analysis.result}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              {analysis.confidence?.toFixed(1)}% confidence
            </div>
          </div>
        </div>

        {/* Parameters grid */}
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Parameters
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '20px' }}>
          {Object.entries(PARAM_LABELS).map(([key, label]) => (
            <div key={key} style={{
              padding: '8px 12px', borderRadius: '8px',
              background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
              display: 'flex', justifyContent: 'space-between',
            }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{label}</span>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                {analysis[key]?.toFixed(2) ?? '—'}
              </span>
            </div>
          ))}
        </div>

        {/* AI Suggestions */}
        {analysis.suggestions?.length > 0 && (
          <>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              AI Suggestions
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {analysis.suggestions.map((s, i) => {
                const isBad  = s.startsWith('❌')
                const isGood = s.startsWith('✅')
                return (
                  <div key={i} style={{
                    fontSize: '0.8rem', padding: '9px 12px', borderRadius: '8px', lineHeight: 1.5,
                    background: isGood ? 'rgba(0,230,118,0.05)' : isBad ? 'rgba(255,82,82,0.05)' : 'rgba(255,180,0,0.05)',
                    border: `1px solid ${isGood ? 'rgba(0,230,118,0.15)' : isBad ? 'rgba(255,82,82,0.15)' : 'rgba(255,180,0,0.15)'}`,
                    color: isGood ? '#86efac' : isBad ? '#fca5a5' : '#fde68a',
                  }}>{s}</div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function History() {
  const [analyses, setAnalyses] = useState([])
  const [loading, setLoading]   = useState(true)
  const [deleting, setDeleting] = useState(null)
  const [selected, setSelected] = useState(null)
  const [filter, setFilter]     = useState('All')
  const [search, setSearch]     = useState('')
  const [showChart, setShowChart] = useState(true)

  useEffect(() => {
    historyAPI.getAll()
      .then(r => setAnalyses(r.data.analyses || []))
      .catch(() => setAnalyses([]))
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this analysis?')) return
    setDeleting(id)
    try {
      await historyAPI.delete(id)
      setAnalyses(prev => prev.filter(a => a.id !== id))
      if (selected?.id === id) setSelected(null)
    } catch { alert('Failed to delete.') }
    finally { setDeleting(null) }
  }

  const filtered = analyses.filter(a => {
    const matchFilter = filter === 'All' || a.result === filter
    const matchSearch = a.title.toLowerCase().includes(search.toLowerCase())
    return matchFilter && matchSearch
  })

  /* ─── Chart data ─── */
  const confidenceTrend = [...analyses].reverse().slice(-12).map(a => ({
    date: new Date(a.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    Confidence: +(a.confidence || 0).toFixed(1),
    fill: a.result === 'Safe' ? '#00e676' : '#ff5252',
  }))

  const paramAvgData = Object.keys(PARAM_LABELS).map(key => {
    const vals = analyses.map(a => a[key]).filter(v => v != null)
    const avg = vals.length ? vals.reduce((s, v) => s + v, 0) / vals.length : 0
    return { param: PARAM_LABELS[key], avg: +avg.toFixed(2) }
  })

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 className="page-title">📋 Analysis History</h1>
            <p className="page-subtitle">All your past water quality analyses with trend insights</p>
          </div>
          {analyses.length > 0 && (
            <button
              className={showChart ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm'}
              onClick={() => setShowChart(p => !p)}
            >
              {showChart ? '📊 Hide Charts' : '📊 Show Charts'}
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: '14px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {[
          { label: 'Total',   val: analyses.length,                                    color: '#00b4d8' },
          { label: 'Safe',    val: analyses.filter(a => a.result === 'Safe').length,   color: '#00e676' },
          { label: 'Unsafe',  val: analyses.filter(a => a.result === 'Unsafe').length, color: '#ff5252' },
          { label: 'Avg Conf', val: analyses.length
              ? `${(analyses.reduce((s, a) => s + (a.confidence || 0), 0) / analyses.length).toFixed(1)}%`
              : '—',
            color: '#a78bfa' },
        ].map(({ label, val, color }) => (
          <div key={label} className="glass" style={{ padding: '14px 24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.6rem', fontWeight: 800, color }}>{val}</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{label}</span>
          </div>
        ))}
      </div>

      {/* ── Charts ── */}
      {showChart && analyses.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>

          {/* Confidence Line Chart */}
          <div className="glass" style={{ padding: '24px' }}>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: '0.95rem', fontWeight: 700, marginBottom: '4px' }}>
              📈 Confidence Score Trend
            </div>
            <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
              ML confidence % across your last {confidenceTrend.length} analyses
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={confidenceTrend} margin={{ left: -10, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="date" tick={{ fontSize: 8.5, fill: 'var(--text-muted)' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 8.5, fill: 'var(--text-muted)' }} unit="%" />
                <Tooltip
                  formatter={(v) => [`${v}%`, 'Confidence']}
                  contentStyle={{
                    background: 'rgba(5,12,26,0.95)',
                    border: '1px solid rgba(0,180,216,0.2)',
                    borderRadius: '10px', fontSize: '0.82rem',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="Confidence"
                  stroke="#00b4d8"
                  strokeWidth={2}
                  dot={{ fill: '#00b4d8', r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Avg Parameter Bar Chart */}
          <div className="glass" style={{ padding: '24px' }}>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: '0.95rem', fontWeight: 700, marginBottom: '4px' }}>
              📊 Average Parameter Values
            </div>
            <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
              Mean of each parameter across all your analyses
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={paramAvgData} layout="vertical" margin={{ left: 15, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis type="number" tick={{ fontSize: 8, fill: 'var(--text-muted)' }} />
                <YAxis type="category" dataKey="param" tick={{ fontSize: 8.5, fill: 'var(--text-secondary)' }} width={70} />
                <Tooltip
                  formatter={(v) => [v, 'Avg']}
                  contentStyle={{
                    background: 'rgba(5,12,26,0.95)',
                    border: '1px solid rgba(0,180,216,0.2)',
                    borderRadius: '10px', fontSize: '0.82rem',
                  }}
                />
                <Bar dataKey="avg" fill="url(#histGrad)" radius={[0, 4, 4, 0]} />
                <defs>
                  <linearGradient id="histGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%"   stopColor="#a78bfa" />
                    <stop offset="100%" stopColor="#00f5d4" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          className="form-input"
          style={{ maxWidth: 260, padding: '9px 14px' }}
          placeholder="🔍 Search by title..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div style={{ display: 'flex', gap: '6px' }}>
          {['All', 'Safe', 'Unsafe'].map(f => (
            <button key={f}
              onClick={() => setFilter(f)}
              className={filter === f ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm'}
            >{f}</button>
          ))}
        </div>
        <div style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          {filtered.length} result{filtered.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Table */}
      <div className="glass" style={{ padding: '0', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '48px' }}>
            <div className="spinner" />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 24px', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📭</div>
            <div style={{ fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
              {analyses.length === 0 ? 'No analyses yet' : 'No results match your filter'}
            </div>
            <div style={{ fontSize: '0.84rem' }}>
              {analyses.length === 0
                ? 'Run a water analysis to see results here'
                : 'Try a different search or filter'}
            </div>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Title</th>
                  <th>pH</th>
                  <th>TDS</th>
                  <th>Turbidity</th>
                  <th>Location</th>
                  <th>Result</th>
                  <th>Confidence</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a, idx) => (
                  <tr key={a.id}>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>#{idx + 1}</td>
                    <td style={{
                      maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap', color: 'var(--text-primary)', fontWeight: 600,
                    }}>{a.title}</td>
                    <td>{a.ph?.toFixed(2) ?? '—'}</td>
                    <td>{a.solids?.toFixed(0) ?? '—'}</td>
                    <td>{a.turbidity?.toFixed(2) ?? '—'}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.78rem', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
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
                    <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {new Date(a.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => setSelected(a)}
                          style={{ padding: '5px 10px', fontSize: '0.75rem' }}
                        >👁 View</button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(a.id)}
                          disabled={deleting === a.id}
                          style={{ padding: '5px 10px', fontSize: '0.75rem' }}
                        >
                          {deleting === a.id ? '...' : '🗑'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <DetailModal analysis={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
