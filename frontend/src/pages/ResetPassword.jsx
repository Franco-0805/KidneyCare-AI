import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { apiUrl } from '../api'

export default function ResetPassword() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleReset = async () => {
    setError('')

    if (!token) {
      setError('This password reset link is invalid.')
      return
    }

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        apiUrl('/api/auth/reset-password'),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token, password })
        }
      )
      const data = await response.json()

      if (!response.ok) {
        setError(data.detail || 'Unable to reset your password.')
        return
      }

      // 重置成功后清理可能残留的旧登录状态
      localStorage.removeItem('access_token')
      localStorage.removeItem('user')
      setSuccess(true)
    } catch (error) {
      console.error('Reset password error:', error)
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
            Choose a new secure password.
          </h1>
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

          <h2 className="title-lg">Reset password</h2>
          <p className="muted" style={{ marginTop: 8 }}>
            Your reset link is valid for 15 minutes and can only be used once.
          </p>

          {success ? (
            <div style={{ display: 'grid', gap: 16, marginTop: 28 }}>
              <div className="callout callout-blue">
                Your password has been reset successfully.
              </div>
              <button className="btn btn-primary" onClick={() => navigate('/login')}>
                Continue to sign in
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 16, marginTop: 28 }}>
              <label>
                <div className="small" style={{ fontWeight: 700 }}>New password</div>
                <input
                  className="input"
                  style={{ marginTop: 7 }}
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter a new password"
                />
              </label>
              <label>
                <div className="small" style={{ fontWeight: 700 }}>Confirm password</div>
                <input
                  className="input"
                  style={{ marginTop: 7 }}
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Enter your password again"
                />
              </label>

              {error && <div style={{ color: '#dc2626', fontSize: 14 }}>{error}</div>}

              <button
                className="btn btn-primary"
                type="button"
                onClick={handleReset}
                disabled={loading}
              >
                {loading ? 'Resetting password...' : 'Save new password'}
              </button>
              <button
                className="btn btn-secondary"
                type="button"
                onClick={() => navigate('/login')}
              >
                Back to sign in
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
