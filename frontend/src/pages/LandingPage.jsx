import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

const FEATURES = [
  { icon: '🤖', title: 'AI-Powered Prediction', desc: 'Random Forest ML model trained on real Kaggle water quality data gives you instant, accurate predictions.' },
  { icon: '📊', title: 'Visual Analytics', desc: 'Interactive charts show feature importance, probability scores, and parameter breakdowns at a glance.' },
  { icon: '🔐', title: 'Role-Based Access', desc: 'Separate dashboards for Industry, College, and School users with tailored insights.' },
  { icon: '📋', title: 'Analysis History', desc: 'Every analysis is saved. Review past results, track trends, and compare test outcomes anytime.' },
  { icon: '💡', title: 'Smart Suggestions', desc: 'Receive actionable AI recommendations: filtration advice, pH correction, and treatment plans.' },
  { icon: '📄', title: 'PDF Reports', desc: 'Export professional-grade analysis reports as PDF for compliance, research, or presentations.' },
]

const HOW_STEPS = [
  { step: '01', icon: '📝', title: 'Enter Parameters', desc: 'Fill in water quality parameters like pH, TDS, turbidity, chloramines and more.' },
  { step: '02', icon: '⚙️', title: 'AI Analyzes', desc: 'Our Random Forest model processes your data through 200 decision trees in milliseconds.' },
  { step: '03', icon: '✅', title: 'Get Results', desc: 'Receive Safe/Unsafe verdict, confidence score, feature importance, and smart recommendations.' },
]

const STATS = [
  { value: '3,276', label: 'Training Samples' },
  { value: '98%+', label: 'Model Accuracy' },
  { value: '9', label: 'Water Parameters' },
  { value: '< 1s', label: 'Prediction Speed' },
]

function Particle({ style }) {
  return (
    <div style={{
      position: 'absolute',
      borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(0,180,216,0.6), transparent)',
      animation: `particle-float ${4 + Math.random() * 4}s ease-in-out infinite`,
      animationDelay: `${Math.random() * 4}s`,
      pointerEvents: 'none',
      ...style,
    }} />
  )
}

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('home')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', overflowX: 'hidden' }}>

      {/* ── Navbar ── */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
        padding: '0 48px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: 70,
        background: scrolled ? 'rgba(5,12,26,0.92)' : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(255,255,255,0.06)' : 'none',
        transition: 'all 0.4s ease',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: 34, height: 34, borderRadius: '9px',
            background: 'linear-gradient(135deg, #00b4d8, #00f5d4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1rem', color: '#03111f',
            boxShadow: '0 0 20px rgba(0,180,216,0.4)',
          }}>💧</div>
          <span style={{
            fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.3rem',
            background: 'linear-gradient(135deg, #00b4d8, #00f5d4)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.5px',
          }}>Purelytics</span>
        </div>

        {/* Nav Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          {[['about', 'About'], ['features', 'Features'], ['how', 'How It Works'], ['contact', 'Contact']].map(([id, label]) => (
            <button key={id}
              onClick={() => scrollTo(id)}
              style={{
                background: 'none', border: 'none', color: 'var(--text-secondary)',
                cursor: 'pointer', fontSize: '0.87rem', fontWeight: 500,
                transition: 'color 0.2s', padding: '4px 0',
              }}
              onMouseEnter={e => e.target.style.color = 'var(--accent-aqua)'}
              onMouseLeave={e => e.target.style.color = 'var(--text-secondary)'}
            >{label}</button>
          ))}
        </div>

        {/* Auth Buttons */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
          <Link to="/signup" className="btn btn-primary btn-sm">Get Started →</Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section style={{
        minHeight: '100vh',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative',
        background: 'radial-gradient(ellipse 80% 70% at 50% 40%, #0d2040 0%, #050c1a 70%)',
        overflow: 'hidden',
        padding: '80px 24px 0',
      }}>
        {/* Background particles */}
        {[...Array(12)].map((_, i) => (
          <Particle key={i} style={{
            width: 4 + (i % 3) * 6,
            height: 4 + (i % 3) * 6,
            top: `${10 + (i * 7) % 80}%`,
            left: `${5 + (i * 13) % 90}%`,
            opacity: 0.3 + (i % 3) * 0.15,
          }} />
        ))}

        {/* Glowing orbs */}
        <div style={{
          position: 'absolute', width: 500, height: 500,
          borderRadius: '50%', top: '10%', left: '-10%',
          background: 'radial-gradient(circle, rgba(0,180,216,0.08), transparent 70%)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', width: 400, height: 400,
          borderRadius: '50%', bottom: '10%', right: '-5%',
          background: 'radial-gradient(circle, rgba(0,245,212,0.07), transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div style={{ textAlign: 'center', maxWidth: 780, position: 'relative', zIndex: 1 }}>
          {/* Badge */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: 'rgba(0,180,216,0.1)', border: '1px solid rgba(0,180,216,0.25)',
            borderRadius: '100px', padding: '6px 16px', marginBottom: '28px',
            fontSize: '0.78rem', fontWeight: 600, color: 'var(--accent-blue)',
          }} className="anim-fade-up">
            <span style={{
              width: 7, height: 7, borderRadius: '50%',
              background: 'var(--accent-aqua)',
              boxShadow: '0 0 8px var(--accent-aqua)',
              display: 'inline-block', animation: 'pulse-ring 2s infinite',
            }} />
            ML-Powered • Real-time • Accurate
          </div>

          {/* Headline */}
          <h1 className="anim-fade-up delay-100" style={{
            fontFamily: 'Outfit, sans-serif',
            fontSize: 'clamp(2.8rem, 6vw, 5rem)',
            fontWeight: 900,
            lineHeight: 1.08,
            letterSpacing: '-2px',
            marginBottom: '22px',
            color: 'var(--text-primary)',
          }}>
            Smart Water Quality{' '}
            <span style={{
              background: 'linear-gradient(135deg, #00b4d8, #00f5d4)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>Analysis</span>
            {' '}& Prediction
          </h1>

          {/* Tagline */}
          <p className="anim-fade-up delay-200" style={{
            fontSize: '1.1rem', color: 'var(--text-secondary)',
            lineHeight: 1.8, marginBottom: '40px', maxWidth: 560, margin: '0 auto 40px',
          }}>
            Purelytics uses a machine learning model trained on real-world water data to predict potability in under a second — with confidence scores, visual analytics, and actionable insights.
          </p>

          {/* CTAs */}
          <div className="anim-fade-up delay-300" style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/signup" className="btn btn-primary btn-lg" style={{ gap: '10px' }}>
              💧 Start Analysis Free
            </Link>
            <button
              onClick={() => scrollTo('how')}
              className="btn btn-outline btn-lg"
            >
              How It Works →
            </button>
          </div>

          {/* Stats row */}
          <div className="anim-fade-up delay-400" style={{
            display: 'flex', justifyContent: 'center', gap: '48px',
            marginTop: '64px', flexWrap: 'wrap',
          }}>
            {STATS.map(({ value, label }) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{
                  fontFamily: 'Outfit, sans-serif', fontSize: '2rem', fontWeight: 800,
                  background: 'linear-gradient(135deg, #00b4d8, #00f5d4)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                  animation: 'number-glow 3s ease-in-out infinite',
                }}>{value}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px', letterSpacing: '0.5px' }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Wave */}
        <div style={{
          position: 'absolute', bottom: -2, left: 0, right: 0,
          height: 80, overflow: 'hidden', pointerEvents: 'none',
        }}>
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none"
            style={{ width: '100%', height: '100%', fill: 'var(--bg-primary)' }}>
            <path d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" />
          </svg>
        </div>
      </section>

      {/* ── About ── */}
      <section id="about" style={{ padding: '100px 48px', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '64px', alignItems: 'center' }}>
          <div>
            <div className="section-label">About Purelytics</div>
            <h2 style={{
              fontFamily: 'Outfit, sans-serif', fontSize: '2.4rem', fontWeight: 800,
              lineHeight: 1.2, marginBottom: '20px', letterSpacing: '-1px',
            }}>
              Democratizing Water Safety with{' '}
              <span className="gradient-text">Artificial Intelligence</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.9, marginBottom: '20px', fontSize: '0.95rem' }}>
              Purelytics is an AI-powered water quality monitoring platform built for the modern era. By combining a machine learning model trained on the Kaggle Water Potability Dataset with an intuitive interface, we empower industries, research institutions, and educational bodies to make informed decisions about water safety.
            </p>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.9, fontSize: '0.95rem' }}>
              Enter 9 key water parameters, and our Random Forest classifier — trained on 3,276 real samples — instantly predicts whether water meets safe consumption standards, along with a confidence score and targeted treatment recommendations.
            </p>
            <div style={{ marginTop: '32px' }}>
              <Link to="/signup" className="btn btn-primary">Start for Free →</Link>
            </div>
          </div>

          {/* Visual card */}
          <div style={{ position: 'relative' }}>
            <div className="glass anim-float" style={{
              padding: '32px', borderColor: 'rgba(0,180,216,0.15)',
            }}>
              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Sample Analysis Result</div>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '16px 20px', borderRadius: '12px',
                  background: 'rgba(0,230,118,0.08)', border: '1px solid rgba(0,230,118,0.2)',
                }}>
                  <span style={{ fontSize: '2rem' }}>✅</span>
                  <div>
                    <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.5rem', fontWeight: 800, color: '#00e676' }}>SAFE</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>87.4% Confidence</div>
                  </div>
                </div>
              </div>
              {[
                { label: 'pH', val: '7.2', ok: true },
                { label: 'TDS', val: '320 mg/L', ok: true },
                { label: 'Turbidity', val: '1.8 NTU', ok: true },
                { label: 'Chloramines', val: '3.1 mg/L', ok: true },
              ].map(({ label, val, ok }) => (
                <div key={label} style={{
                  display: 'flex', justifyContent: 'space-between',
                  alignItems: 'center', padding: '8px 0',
                  borderBottom: '1px solid rgba(255,255,255,0.05)',
                }}>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{label}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: 500 }}>{val}</span>
                    <span style={{ color: ok ? '#00e676' : '#ff5252', fontSize: '0.8rem' }}>{ok ? '✓' : '✗'}</span>
                  </div>
                </div>
              ))}
              <div style={{ marginTop: '16px', fontSize: '0.75rem', color: '#00b4d8' }}>
                💡 pH level is within WHO acceptable range (6.5–8.5).
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" style={{
        padding: '100px 48px',
        background: 'radial-gradient(ellipse at 50% 0%, rgba(0,180,216,0.05), transparent 70%)',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '60px' }}>
            <div className="section-label">Features</div>
            <h2 style={{
              fontFamily: 'Outfit, sans-serif', fontSize: '2.4rem', fontWeight: 800,
              letterSpacing: '-1px', marginBottom: '12px',
            }}>
              Everything You Need for <span className="gradient-text">Water Intelligence</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: 480, margin: '0 auto' }}>
              A complete platform combining ML, analytics, and actionable insights for water quality monitoring.
            </p>
          </div>

          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '20px',
          }}>
            {FEATURES.map(({ icon, title, desc }, i) => (
              <div key={title} className="glass" style={{
                padding: '28px',
                transition: 'all 0.3s ease',
                cursor: 'default',
                animationDelay: `${i * 0.1}s`,
              }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateY(-6px)'
                  e.currentTarget.style.borderColor = 'rgba(0,180,216,0.25)'
                  e.currentTarget.style.boxShadow = '0 20px 60px rgba(0,0,0,0.3), 0 0 30px rgba(0,180,216,0.08)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'
                  e.currentTarget.style.boxShadow = 'none'
                }}
              >
                <div style={{
                  width: 52, height: 52, borderRadius: '14px',
                  background: 'linear-gradient(135deg, rgba(0,180,216,0.12), rgba(0,245,212,0.06))',
                  border: '1px solid rgba(0,180,216,0.12)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.4rem', marginBottom: '18px',
                }}>{icon}</div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>{title}</h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how" style={{ padding: '100px 48px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <div className="section-label">Process</div>
          <h2 style={{
            fontFamily: 'Outfit, sans-serif', fontSize: '2.4rem', fontWeight: 800,
            letterSpacing: '-1px', marginBottom: '12px',
          }}>
            How <span className="gradient-text">Purelytics</span> Works
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Get accurate water quality predictions in 3 simple steps.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '32px', position: 'relative' }}>
          {/* Connector line */}
          <div style={{
            position: 'absolute', top: 52, left: '16%', right: '16%', height: 1,
            background: 'linear-gradient(90deg, transparent, rgba(0,180,216,0.4), rgba(0,245,212,0.4), transparent)',
            zIndex: 0,
          }} />

          {HOW_STEPS.map(({ step, icon, title, desc }, i) => (
            <div key={step} style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
              <div style={{
                width: 90, height: 90, borderRadius: '50%', margin: '0 auto 24px',
                background: 'rgba(0,180,216,0.08)',
                border: '2px solid rgba(0,180,216,0.25)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexDirection: 'column',
                boxShadow: '0 0 40px rgba(0,180,216,0.1)',
              }}>
                <span style={{ fontSize: '1.8rem' }}>{icon}</span>
              </div>
              <div style={{
                fontFamily: 'Outfit, sans-serif', fontSize: '0.7rem', fontWeight: 700,
                color: 'var(--accent-aqua)', letterSpacing: '2px', marginBottom: '6px',
              }}>STEP {step}</div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '10px' }}>{title}</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{desc}</p>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: '48px' }}>
          <Link to="/signup" className="btn btn-primary btn-lg">
            💧 Try It Now — It's Free
          </Link>
        </div>
      </section>

      {/* ── Contact ── */}
      <section id="contact" style={{
        padding: '80px 48px',
        background: 'radial-gradient(ellipse at 50% 100%, rgba(0,245,212,0.05), transparent 70%)',
      }}>
        <div style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center' }}>
          <div className="section-label">Contact</div>
          <h2 style={{
            fontFamily: 'Outfit, sans-serif', fontSize: '2rem', fontWeight: 800,
            letterSpacing: '-1px', marginBottom: '14px',
          }}>Get In Touch</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '36px', lineHeight: 1.8 }}>
            Have questions about Purelytics? Reach out to our team for support, partnership inquiries, or feature requests.
          </p>
          <div className="glass" style={{ padding: '36px', textAlign: 'left' }}>
            {[
              { label: 'Email', val: 'support@purelytics.ai', icon: '📧' },
              { label: 'GitHub', val: 'github.com/purelytics', icon: '💻' },
              { label: 'Dataset', val: 'Kaggle Water Potability', icon: '📊' },
            ].map(({ label, val, icon }) => (
              <div key={label} style={{
                display: 'flex', alignItems: 'center', gap: '14px',
                padding: '14px 0',
                borderBottom: '1px solid rgba(255,255,255,0.05)',
              }}>
                <span style={{ fontSize: '1.2rem' }}>{icon}</span>
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--accent-blue)', fontWeight: 500, marginTop: '2px' }}>{val}</div>
                </div>
              </div>
            ))}
            <div style={{ marginTop: '24px', display: 'flex', gap: '12px' }}>
              <Link to="/signup" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                Create Account →
              </Link>
              <Link to="/login" className="btn btn-ghost" style={{ flex: 1, justifyContent: 'center' }}>
                Login
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{
        padding: '32px 48px',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        flexWrap: 'wrap', gap: '16px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: 28, height: 28, borderRadius: '7px',
            background: 'linear-gradient(135deg, #00b4d8, #00f5d4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.8rem',
          }}>💧</div>
          <span style={{
            fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem',
            background: 'linear-gradient(135deg, #00b4d8, #00f5d4)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>Purelytics</span>
        </div>
        <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center' }}>
          © 2024 Purelytics. Built with ❤️ using Flask, React & scikit-learn.
        </div>
        <div style={{ display: 'flex', gap: '20px' }}>
          {['GitHub', 'Dataset', 'Contact'].map(link => (
            <span key={link} style={{
              fontSize: '0.82rem', color: 'var(--text-muted)',
              cursor: 'pointer', transition: 'color 0.2s',
            }}
              onMouseEnter={e => e.target.style.color = 'var(--accent-blue)'}
              onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}
            >{link}</span>
          ))}
        </div>
      </footer>
    </div>
  )
}
