import { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { predictAPI, historyAPI } from '../api'
import jsPDF from 'jspdf'

const PARAMS = [
  { key: 'ph',              label: 'pH Level',         unit: '',       min: 0,  max: 14,    step: 0.01, placeholder: '6.5 – 8.5 (safe)',  info: 'Measure of acidity/alkalinity' },
  { key: 'hardness',        label: 'Hardness',         unit: 'mg/L',   min: 0,  max: 600,   step: 0.1,  placeholder: '< 300 (soft)',        info: 'Calcium and magnesium concentration' },
  { key: 'solids',          label: 'TDS (Solids)',      unit: 'mg/L',   min: 0,  max: 60000, step: 1,    placeholder: '< 500 (safe)',         info: 'Total Dissolved Solids' },
  { key: 'chloramines',     label: 'Chloramines',      unit: 'mg/L',   min: 0,  max: 14,    step: 0.01, placeholder: '< 4.0 (safe)',         info: 'Chlorine + ammonia disinfectant' },
  { key: 'sulfate',         label: 'Sulfate',          unit: 'mg/L',   min: 0,  max: 500,   step: 0.1,  placeholder: '< 250 (safe)',          info: 'Naturally occurring mineral' },
  { key: 'conductivity',    label: 'Conductivity',     unit: 'μS/cm',  min: 0,  max: 800,   step: 0.1,  placeholder: '200 – 800',             info: 'Ability to conduct electricity' },
  { key: 'organic_carbon',  label: 'Organic Carbon',   unit: 'mg/L',   min: 0,  max: 30,    step: 0.01, placeholder: '< 2 (safe)',            info: 'Total organic carbon' },
  { key: 'trihalomethanes', label: 'Trihalomethanes',  unit: 'μg/L',   min: 0,  max: 120,   step: 0.1,  placeholder: '< 80 (safe)',           info: 'Disinfection by-products' },
  { key: 'turbidity',       label: 'Turbidity',        unit: 'NTU',    min: 0,  max: 15,    step: 0.01, placeholder: '< 1 (safe)',            info: 'Cloudiness of water' },
]

// WHO safe limits for radar chart normalisation (0–1 scale)
const WHO_MAX = {
  ph: 14, hardness: 600, solids: 60000, chloramines: 14,
  sulfate: 500, conductivity: 800, organic_carbon: 30,
  trihalomethanes: 120, turbidity: 15,
}

const WHO_SAFE = {
  ph: [6.5, 8.5], hardness: [0, 300], solids: [0, 500],
  chloramines: [0, 4], sulfate: [0, 250], conductivity: [0, 800],
  organic_carbon: [0, 2], trihalomethanes: [0, 80], turbidity: [0, 1],
}

const INITIAL_FORM = Object.fromEntries(PARAMS.map(p => [p.key, '']))

/* ─── Tooltip components ─────────────────── */
const BarTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div style={{
        background: 'rgba(5,12,26,0.95)', border: '1px solid rgba(0,180,216,0.25)',
        borderRadius: '10px', padding: '10px 14px', fontSize: '0.82rem',
      }}>
        <div style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>{label}</div>
        <div style={{ color: 'var(--accent-aqua)', fontWeight: 700 }}>
          {(payload[0].value * 100).toFixed(1)}% importance
        </div>
      </div>
    )
  }
  return null
}

const RadarTip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div style={{
        background: 'rgba(5,12,26,0.95)', border: '1px solid rgba(0,180,216,0.2)',
        borderRadius: '10px', padding: '10px 14px', fontSize: '0.82rem',
      }}>
        <div style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>{payload[0].payload.param}</div>
        <div style={{ color: '#a78bfa', fontWeight: 700 }}>
          {payload[0].value?.toFixed(0)}% of max
        </div>
      </div>
    )
  }
  return null
}

export default function WaterAnalysis() {
  const [title, setTitle]       = useState('')
  const [location, setLocation] = useState('')
  const [form, setForm]         = useState(INITIAL_FORM)
  const [errors, setErrors]     = useState({})
  const [loading, setLoading]   = useState(false)
  const [result, setResult]     = useState(null)
  const [saved, setSaved]       = useState(false)
  const [saveError, setSaveError] = useState('')

  const handleChange = (key, val) => {
    setForm(prev => ({ ...prev, [key]: val }))
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: '' }))
  }

  const validate = () => {
    const errs = {}
    if (!title.trim()) errs.title = 'Please provide an analysis title.'
    PARAMS.forEach(({ key, min, max }) => {
      const v = parseFloat(form[key])
      if (form[key] === '')  errs[key] = 'Required'
      else if (isNaN(v))     errs[key] = 'Must be a number'
      else if (v < min || v > max) errs[key] = `Range: ${min}–${max}`
    })
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setLoading(true)
    setResult(null)
    setSaved(false)
    setSaveError('')
    try {
      const payload = Object.fromEntries(PARAMS.map(p => [p.key, parseFloat(form[p.key])]))
      const res = await predictAPI.predict(payload)
      const data = { ...res.data, title: title.trim(), location: location.trim(), ...payload }
      setResult(data)
      try {
        await historyAPI.save(data)
        setSaved(true)
      } catch {
        setSaveError('⚠️ Result not saved to history.')
      }
      setTimeout(() => {
        document.getElementById('result-panel')?.scrollIntoView({ behavior: 'smooth' })
      }, 100)
    } catch (err) {
      const msg = err.response?.data?.error || 'Prediction failed.'
      setErrors({ _server: msg })
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setForm(INITIAL_FORM)
    setTitle('')
    setLocation('')
    setErrors({})
    setResult(null)
    setSaved(false)
    setSaveError('')
  }

  const exportPDF = () => {
    if (!result) return
    const doc = new jsPDF()
    // Header
    doc.setFillColor(3, 17, 31)
    doc.rect(0, 0, 210, 297, 'F')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(22)
    doc.setTextColor(0, 180, 216)
    doc.text('Purelytics', 20, 22)
    doc.setFontSize(11)
    doc.setTextColor(150,150,150)
    doc.setFont('helvetica', 'normal')
    doc.text('Water Quality Analysis Report', 20, 30)
    // Divider
    doc.setDrawColor(0, 180, 216)
    doc.setLineWidth(0.5)
    doc.line(20, 34, 190, 34)
    // Meta
    doc.setFontSize(10)
    doc.setTextColor(200, 200, 200)
    doc.text(`Title    : ${result.title}`, 20, 42)
    if (result.location) doc.text(`Location : ${result.location}`, 20, 49)
    doc.text(`Date     : ${new Date().toLocaleString()}`, 20, result.location ? 56 : 49)

    let y = result.location ? 66 : 59
    // Result
    const isSafe = result.result === 'Safe'
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(16)
    doc.setTextColor(isSafe ? 0 : 255, isSafe ? 230 : 82, isSafe ? 118 : 82)
    doc.text(`Result: ${result.result}  (${result.confidence}% confidence)`, 20, y)
    y += 12
    // Parameters table
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.setTextColor(0, 180, 216)
    doc.text('Parameters:', 20, y); y += 7
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    PARAMS.forEach(({ key, label, unit }) => {
      const val = result[key]
      const [gMin, gMax] = WHO_SAFE[key] || [0, 9999]
      const ok = val >= gMin && val <= gMax
      doc.setTextColor(ok ? 100 : 200, ok ? 200 : 80, ok ? 100 : 80)
      doc.text(`  ${label}: ${val?.toFixed(2)} ${unit}   ${ok ? '✓ OK' : '✗ Exceeds limit'}`, 20, y)
      y += 6
    })
    y += 4
    // Suggestions
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.setTextColor(0, 180, 216)
    doc.text('AI Suggestions:', 20, y); y += 7
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.5)
    doc.setTextColor(180, 180, 180)
    ;(result.suggestions || []).forEach(s => {
      const clean = s.replace(/[⚠️✅❌💡]/g, '').trim()
      const lines = doc.splitTextToSize(clean, 170)
      doc.text(lines, 20, y)
      y += lines.length * 6 + 2
      if (y > 280) { doc.addPage(); y = 20 }
    })
    // Footer
    doc.setFontSize(8)
    doc.setTextColor(80,80,80)
    doc.text('Generated by Purelytics — Smart Water Quality Analysis & Prediction', 20, 290)
    doc.save(`purelytics-${result.title.replace(/\s+/g, '-').toLowerCase()}.pdf`)
  }

  /* ─── Chart data ─────────────── */
  const importanceData = result?.feature_importance
    ? Object.entries(result.feature_importance)
        .map(([name, value]) => ({ name, value: +value.toFixed(4) }))
        .sort((a, b) => b.value - a.value)
    : []

  const radarData = PARAMS.map(({ key, label }) => {
    const raw = result ? result[key] : 0
    const pct = raw != null ? Math.min((raw / WHO_MAX[key]) * 100, 100) : 0
    const [gMin, gMax] = WHO_SAFE[key] || [0, 9999]
    const normalized = raw != null ? Math.min(((raw - gMin) / (gMax - gMin)) * 100, 100) : 0
    return { param: label.replace(' Level', '').replace(' (Solids)', ''), value: +pct.toFixed(1) }
  })

  const pieSafeData = result ? [
    { name: 'Safe',   value: result.probabilities?.safe   ?? 0 },
    { name: 'Unsafe', value: result.probabilities?.unsafe ?? 0 },
  ] : []

  const safeColor   = '#00e676'
  const unsafeColor = '#ff5252'
  const resultColor = result?.result === 'Safe' ? safeColor : unsafeColor

  return (
    <div className="dashboard-page">
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">🔬 Water Analysis</h1>
        <p className="page-subtitle">Enter water quality parameters to get an instant ML-powered prediction</p>
      </div>

      {/* Server error */}
      {errors._server && (
        <div style={{
          background: 'rgba(255,82,82,0.08)', border: '1px solid rgba(255,82,82,0.25)',
          borderRadius: '12px', padding: '14px 18px', color: '#ff7070',
          fontSize: '0.87rem', marginBottom: '24px',
        }}>⚠️ {errors._server}</div>
      )}

      {/* ── Form ── */}
      <form onSubmit={handleSubmit}>

        {/* Title + Location */}
        <div className="glass" style={{ padding: '24px', marginBottom: '20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
            <div className="form-group">
              <label className="form-label">
                📝 Analysis Title <span style={{ color: '#ff7070' }}>*</span>
              </label>
              <input
                id="analysis-title"
                className="form-input"
                style={{ fontSize: '1rem' }}
                placeholder="e.g., Borewell Sample — April 2024"
                value={title}
                onChange={e => { setTitle(e.target.value); if (errors.title) setErrors(p => ({ ...p, title: '' })) }}
              />
              {errors.title && <div className="form-error">⚠️ {errors.title}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">
                📍 Location <span style={{ color: 'var(--text-muted)', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(optional)</span>
              </label>
              <input
                id="analysis-location"
                className="form-input"
                style={{ fontSize: '1rem' }}
                placeholder="e.g., Mumbai, Maharashtra"
                value={location}
                onChange={e => setLocation(e.target.value)}
              />
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Tag this sample with a geographic location</div>
            </div>
          </div>
        </div>

        {/* Parameters Grid */}
        <div className="glass" style={{ padding: '28px', marginBottom: '20px' }}>
          <div style={{ marginBottom: '20px' }}>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1rem', fontWeight: 700, marginBottom: '4px' }}>
              Water Parameters
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              Enter values for all 9 water quality parameters (based on WHO guidelines)
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px' }}>
            {PARAMS.map(({ key, label, unit, min, max, step, placeholder, info }) => (
              <div key={key} className="form-group">
                <label className="form-label">
                  {label} {unit && <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({unit})</span>}
                </label>
                <input
                  id={`param-${key}`}
                  className="form-input"
                  type="number"
                  step={step}
                  min={min}
                  max={max}
                  placeholder={placeholder}
                  value={form[key]}
                  onChange={e => handleChange(key, e.target.value)}
                  style={errors[key] ? { borderColor: 'rgba(255,82,82,0.5)' } : {}}
                />
                {errors[key]
                  ? <div className="form-error">⚠️ {errors[key]}</div>
                  : <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{info}</div>
                }
              </div>
            ))}
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '36px' }}>
          <button
            id="predict-btn"
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ padding: '14px 32px', fontSize: '0.95rem' }}
          >
            {loading
              ? <><div className="spinner spinner-sm" /> Analyzing Water...</>
              : '🔬 Predict Water Quality'}
          </button>
          <button type="button" className="btn btn-ghost" onClick={handleReset}>
            ↺ Reset
          </button>
        </div>
      </form>

      {/* ── RESULTS ── */}
      {result && (
        <div id="result-panel" className="anim-fade-up">

          {/* Main result card */}
          <div className={`glass ${result.result === 'Safe' ? 'result-card-safe' : 'result-card-unsafe'}`}
            style={{ padding: '32px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div style={{
                  width: 80, height: 80, borderRadius: '50%',
                  background: result.result === 'Safe' ? 'rgba(0,230,118,0.15)' : 'rgba(255,82,82,0.15)',
                  border: `3px solid ${resultColor}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '2.2rem',
                  boxShadow: `0 0 30px ${result.result === 'Safe' ? 'rgba(0,230,118,0.25)' : 'rgba(255,82,82,0.25)'}`,
                }}>
                  {result.result === 'Safe' ? '✅' : '❌'}
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '2px', letterSpacing: '1px', textTransform: 'uppercase' }}>
                    {result.title}
                  </div>
                  {result.location && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--accent-blue)', marginBottom: '4px' }}>
                      📍 {result.location}
                    </div>
                  )}
                  <div style={{
                    fontFamily: 'Outfit, sans-serif', fontSize: '2.8rem', fontWeight: 900,
                    color: resultColor, lineHeight: 1, letterSpacing: '-1px',
                  }}>{result.result}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '6px' }}>
                    Water is <strong style={{ color: resultColor }}>
                      {result.result === 'Safe' ? 'safe for consumption' : 'NOT safe for consumption'}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Confidence */}
              <div style={{ minWidth: 200 }}>
                <div style={{ marginBottom: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Confidence Score</span>
                    <span style={{ fontSize: '0.9rem', fontWeight: 700, color: resultColor }}>{result.confidence}%</span>
                  </div>
                  <div className="confidence-track">
                    <div
                      className={`confidence-fill ${result.result === 'Safe' ? 'confidence-fill-safe' : 'confidence-fill-unsafe'}`}
                      style={{ width: `${result.confidence}%` }}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                  <div style={{
                    flex: 1, padding: '8px 12px', borderRadius: '8px',
                    background: 'rgba(0,230,118,0.08)', border: '1px solid rgba(0,230,118,0.15)', textAlign: 'center',
                  }}>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: safeColor }}>{result.probabilities?.safe}%</div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Safe</div>
                  </div>
                  <div style={{
                    flex: 1, padding: '8px 12px', borderRadius: '8px',
                    background: 'rgba(255,82,82,0.08)', border: '1px solid rgba(255,82,82,0.15)', textAlign: 'center',
                  }}>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: unsafeColor }}>{result.probabilities?.unsafe}%</div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Unsafe</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Status badges */}
            <div style={{ marginTop: '16px', display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
              {saved && (
                <div style={{
                  background: 'rgba(0,180,216,0.1)', border: '1px solid rgba(0,180,216,0.2)',
                  borderRadius: '8px', padding: '6px 12px', fontSize: '0.78rem', color: 'var(--accent-blue)',
                }}>✓ Saved to history</div>
              )}
              {saveError && (
                <div style={{
                  background: 'rgba(255,180,0,0.08)', border: '1px solid rgba(255,180,0,0.2)',
                  borderRadius: '8px', padding: '6px 12px', fontSize: '0.78rem', color: '#fbbf24',
                }}>{saveError}</div>
              )}
              <button className="btn btn-ghost btn-sm" onClick={exportPDF} style={{ marginLeft: 'auto' }}>
                📄 Export PDF
              </button>
            </div>
          </div>

          {/* ── Three-panel charts ── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '20px' }}>

            {/* Feature Importance Bar */}
            <div className="glass" style={{ padding: '24px' }}>
              <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: '0.95rem', fontWeight: 700, marginBottom: '4px' }}>
                📊 Feature Importance
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                Parameters that influenced prediction most
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={importanceData} layout="vertical" margin={{ left: 10, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis type="number" tick={{ fontSize: 9, fill: 'var(--text-muted)' }} tickFormatter={v => `${(v * 100).toFixed(0)}%`} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 9, fill: 'var(--text-secondary)' }} width={90} />
                  <Tooltip content={<BarTooltip />} />
                  <Bar dataKey="value" fill="url(#barGrad)" radius={[0, 4, 4, 0]} />
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#00b4d8" />
                      <stop offset="100%" stopColor="#00f5d4" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Radar Chart */}
            <div className="glass" style={{ padding: '24px' }}>
              <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: '0.95rem', fontWeight: 700, marginBottom: '4px' }}>
                🕸️ Parameter Radar
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                % of maximum threshold for each parameter
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.06)" />
                  <PolarAngleAxis dataKey="param" tick={{ fontSize: 8.5, fill: 'var(--text-muted)' }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 7, fill: 'var(--text-muted)' }} />
                  <Radar
                    name="Parameters"
                    dataKey="value"
                    stroke="#a78bfa"
                    fill="#a78bfa"
                    fillOpacity={0.15}
                    strokeWidth={1.5}
                  />
                  <Tooltip content={<RadarTip />} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Probability Pie Chart */}
            <div className="glass" style={{ padding: '24px' }}>
              <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: '0.95rem', fontWeight: 700, marginBottom: '4px' }}>
                🥧 Probability Split
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                ML model probability distribution
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={pieSafeData}
                    cx="50%" cy="45%"
                    innerRadius={50} outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    <Cell fill={safeColor} opacity={0.85} />
                    <Cell fill={unsafeColor} opacity={0.85} />
                  </Pie>
                  <Legend
                    iconType="circle"
                    formatter={(val, entry) => (
                      <span style={{ color: entry.color, fontSize: '0.8rem' }}>
                        {val}: {entry.payload.value}%
                      </span>
                    )}
                  />
                  <Tooltip
                    formatter={(v, n) => [`${v}%`, n]}
                    contentStyle={{
                      background: 'rgba(5,12,26,0.95)',
                      border: '1px solid rgba(0,180,216,0.2)',
                      borderRadius: '10px', fontSize: '0.82rem',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Suggestions */}
          <div className="glass" style={{ padding: '24px', marginBottom: '20px' }}>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: '0.95rem', fontWeight: 700, marginBottom: '4px' }}>
              💡 AI Suggestions
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Actionable recommendations based on your water parameters
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
              {(result.suggestions || []).map((s, i) => {
                const isWarn = s.startsWith('⚠️')
                const isBad  = s.startsWith('❌')
                const isGood = s.startsWith('✅')
                return (
                  <div key={i} style={{
                    padding: '12px 14px', borderRadius: '10px', fontSize: '0.82rem', lineHeight: 1.6,
                    background: isGood ? 'rgba(0,230,118,0.05)' : isBad ? 'rgba(255,82,82,0.05)' : 'rgba(255,180,0,0.05)',
                    border: `1px solid ${isGood ? 'rgba(0,230,118,0.2)' : isBad ? 'rgba(255,82,82,0.2)' : 'rgba(255,180,0,0.2)'}`,
                    color: isGood ? '#86efac' : isBad ? '#fca5a5' : '#fde68a',
                  }}>
                    {s}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Parameter Summary Table */}
          <div className="glass" style={{ padding: '24px' }}>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: '0.95rem', fontWeight: 700, marginBottom: '16px' }}>
              📋 Parameter Summary vs WHO Guidelines
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Parameter</th>
                    <th>Value</th>
                    <th>Unit</th>
                    <th>WHO Guideline</th>
                    <th>Feature Importance</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {PARAMS.map(({ key, label, unit }) => {
                    const val = result[key]
                    const [gMin, gMax] = WHO_SAFE[key] || [0, 9999]
                    const ok = val >= gMin && val <= gMax
                    const importance = result.feature_importance
                      ? Object.entries(result.feature_importance).find(
                          ([k]) => k.toLowerCase().includes(label.toLowerCase().replace(' level','').replace(' (solids)',''))
                        )
                      : null
                    const impVal = importance ? (importance[1] * 100).toFixed(1) : null
                    return (
                      <tr key={key}>
                        <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{label}</td>
                        <td style={{ fontWeight: 700, color: ok ? 'var(--safe-color)' : 'var(--unsafe-color)' }}>
                          {val?.toFixed(3)}
                        </td>
                        <td style={{ color: 'var(--text-muted)' }}>{unit || '—'}</td>
                        <td style={{ color: 'var(--text-muted)' }}>
                          {gMin > 0 ? `${gMin}–${gMax}` : `< ${gMax}`}
                        </td>
                        <td>
                          {impVal && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <div style={{
                                height: 4, borderRadius: 4, width: `${Math.min(parseFloat(impVal) * 5, 80)}px`,
                                background: 'linear-gradient(90deg, #00b4d8, #00f5d4)',
                              }} />
                              <span style={{ fontSize: '0.75rem', color: 'var(--accent-aqua)' }}>{impVal}%</span>
                            </div>
                          )}
                        </td>
                        <td>
                          <span className={`badge ${ok ? 'badge-safe' : 'badge-unsafe'}`}>
                            {ok ? '✓ OK' : '✗ High'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
