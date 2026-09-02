import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiUrl } from '../api'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [resetUrl, setResetUrl] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    setError('')
    setMessage('')
    setResetUrl('')

    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        apiUrl('/api/auth/forgot-password'),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim().toLowerCase() })
        }
      )
      const data = await response.json()

      if (!response.ok) {
        setError(data.detail || 'Unable to request a password reset.')
        return
      }

      setMessage(data.message)

      // 未配置 SMTP 时，后端会在开发环境返回可测试的重置链接
      if (data.reset_url) {
        const token = new URL(data.reset_url).searchParams.get('token')
        setResetUrl(`${window.location.origin}/reset-password?token=${token}`)
      }
    } catch (error) {
      console.error('Forgot password error:', error)
      setError('Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-grid">
      <section className="login-hero">
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 620 }}>
          <div
            className="tiny"
            style={{ letterSpacing: 5, textTransform: 'uppercase', opacity: 0.8 }}
          >
            KidneyCare AI
          </div>
          <h1 style={{ fontSize: 52, lineHeight: 1.12, margin: '18px 0 0' }}>
            Recover access to your health dashboard.
          </h1>
          <p style={{ fontSize: 18, lineHeight: 1.75, opacity: 0.9, marginTop: 20 }}>
            Request a secure, time-limited link to choose a new password.
          </p>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-form">
          <div className="logo-row" style={{ marginBottom: 36 }}>
            <div className="logo-box">K</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 20 }}>KidneyCare AI</div>
              <div className="small muted">Kidney health management</div>
            </div>
          </div>

          <h2 className="title-lg">Forgot your password?</h2>
          <p className="muted" style={{ marginTop: 8 }}>
            Enter the email associated with your account.
          </p>

          <div style={{ display: 'grid', gap: 16, marginTop: 28 }}>
            <label>
              <div className="small" style={{ fontWeight: 700 }}>Email</div>
              <input
                className="input"
                style={{ marginTop: 7 }}
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
              />
            </label>

            {error && <div style={{ color: '#dc2626', fontSize: 14 }}>{error}</div>}
            {message && (
              <div className="callout callout-blue">
                <div className="small">{message}</div>
                {resetUrl && (
                  <a
                    href={resetUrl}
                    style={{ display: 'inline-block', marginTop: 8, color: '#2563eb' }}
                  >
                    Open development reset link
                  </a>
                )}
              </div>
            )}

            <button
              className="btn btn-primary"
              type="button"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? 'Preparing reset link...' : 'Reset password'}
            </button>
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => navigate('/login')}
            >
              Back to sign in
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
