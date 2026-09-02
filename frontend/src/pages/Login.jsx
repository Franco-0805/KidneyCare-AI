import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useReport } from '../context/ReportContext'
import { apiUrl } from '../api'

export default function Login() {
  const navigate = useNavigate()
  const { setReport } = useReport()

  // Login State
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Login Function
  const handleLogin = async () => {
    setError('')

    // Basic validation
    if (!email || !password) {
      setError('Please enter your email and password.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      // Login failed
      if (!response.ok) {
        setError(data.detail || 'Login failed')
        return
      }

      // Save JWT and basic user information
      localStorage.setItem('access_token', data.access_token)
      localStorage.setItem('user', JSON.stringify(data.user))

      // 登录新账号时清除上一账号留在前端内存中的报告
      setReport(null)

      // Login successful
      navigate('/dashboard')
    } catch (error) {
      console.error('Login error:', error)
      setError('Unable to connect to the server')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-grid">
      {/* Left Hero */}
      <section className="login-hero">
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 620 }}>
          <div
            className="tiny"
            style={{
              letterSpacing: 5,
              textTransform: 'uppercase',
              opacity: 0.8
            }}
          >
            KidneyCare AI
          </div>

          <h1
            style={{
              fontSize: 52,
              lineHeight: 1.12,
              margin: '18px 0 0'
            }}
          >
            Understand your kidney health with clearer, smarter insights.
          </h1>

          <p
            style={{
              fontSize: 18,
              lineHeight: 1.75,
              opacity: 0.9,
              marginTop: 20
            }}
          >
            Upload reports, review key indicators, analyze meals, and monitor
            trends in one patient-friendly health dashboard.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 14,
              marginTop: 30
            }}
          >
            {[
              ['AI', 'Report insights'],
              ['CV', 'Food analysis'],
              ['24/7', 'Health assistant']
            ].map(([a, b]) => (
              <div
                key={a}
                style={{
                  background: 'rgba(255,255,255,.1)',
                  borderRadius: 18,
                  padding: 18
                }}
              >
                <div style={{ fontSize: 24, fontWeight: 800 }}>{a}</div>
                <div className="small" style={{ opacity: 0.8, marginTop: 5 }}>
                  {b}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Login Panel */}
      <section className="login-panel">
        <div className="login-form">
          <div className="logo-row" style={{ marginBottom: 36 }}>
            <div className="logo-box">K</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 20 }}>
                KidneyCare AI
              </div>
              <div className="small muted">Kidney health management</div>
            </div>
          </div>

          <h2 className="title-lg">Welcome back</h2>
          <p className="muted" style={{ marginTop: 8 }}>
            Sign in to continue to your dashboard.
          </p>

          <div style={{ display: 'grid', gap: 16, marginTop: 28 }}>
            {/* Email */}
            <label>
              <div className="small" style={{ fontWeight: 700 }}>
                Email
              </div>
              <input
                className="input"
                style={{ marginTop: 7 }}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
              />
            </label>

            {/* Password */}
            <label>
              <div className="small" style={{ fontWeight: 700 }}>
                Password
              </div>
              <input
                className="input"
                type="password"
                style={{ marginTop: 7 }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
            </label>

            {/* Remember / Forgot */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 14
              }}
            >
              <label>
                <input type="checkbox" defaultChecked /> Remember me
              </label>
              <button
                type="button"
                onClick={() => navigate('/forgot-password')}
                style={{ border: 0, background: 'none', color: '#2563eb' }}
              >
                Forgot password?
              </button>
            </div>

            {/* Error Message */}
            {error && <div style={{ color: '#dc2626', fontSize: 14 }}>{error}</div>}

            {/* Sign In */}
            <button
              className="btn btn-primary"
              onClick={handleLogin}
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>

            {/* Create Account */}
            <button className="btn btn-secondary" type="button"
             onClick={() => navigate('/register')}>
              Create account
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
