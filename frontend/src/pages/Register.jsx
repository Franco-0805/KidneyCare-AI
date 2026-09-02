import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiUrl } from '../api'

export default function Register() {
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = async () => {
    setError('')

    // 1. Basic validation
    if (!name || !email || !password || !confirmPassword) {
      setError('Please complete all fields.')
      return
    }

    // 2. Check passwords
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    // 3. Simple password requirement
    if (password.length < 6) {
      setError('Password must contain at least 6 characters.')
      return
    }

    setLoading(true)

    try {
      // 4. Send registration request to FastAPI
      const response = await fetch(
        apiUrl('/api/auth/register'),
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name,
            email,
            password
          })
        }
      )

      const data = await response.json()

      // 5. Backend rejected registration
      if (!response.ok) {
        setError(data.detail || 'Unable to create account.')
        return
      }

      console.log('Registered user:', data)

      // 6. Registration successful → return to Login
      navigate('/login')
    } catch (error) {
      console.error('Registration error:', error)
      setError('Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-grid">

      {/* Left Hero */}
      <section className="login-hero">
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            maxWidth: 620
          }}
        >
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
            Start managing your kidney health with smarter insights.
          </h1>

          <p
            style={{
              fontSize: 18,
              lineHeight: 1.75,
              opacity: 0.9,
              marginTop: 20
            }}
          >
            Create your account to manage medical reports,
            analyze meals, monitor health trends, and receive
            personalized AI-assisted guidance.
          </p>
        </div>
      </section>

      {/* Register Panel */}
      <section className="login-panel">
        <div className="login-form">

          {/* Logo */}
          <div className="logo-row" style={{ marginBottom: 36 }}>
            <div className="logo-box">K</div>

            <div>
              <div
                style={{
                  fontWeight: 800,
                  fontSize: 20
                }}
              >
                KidneyCare AI
              </div>

              <div className="small muted">
                Kidney health management
              </div>
            </div>
          </div>

          <h2 className="title-lg">
            Create your account
          </h2>

          <p
            className="muted"
            style={{ marginTop: 8 }}
          >
            Create an account to start managing your health data.
          </p>

          <div
            style={{
              display: 'grid',
              gap: 16,
              marginTop: 28
            }}
          >

            {/* Name */}
            <label>
              <div
                className="small"
                style={{ fontWeight: 700 }}
              >
                Name
              </div>

              <input
                className="input"
                style={{ marginTop: 7 }}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
              />
            </label>

            {/* Email */}
            <label>
              <div
                className="small"
                style={{ fontWeight: 700 }}
              >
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
              <div
                className="small"
                style={{ fontWeight: 700 }}
              >
                Password
              </div>

              <input
                className="input"
                style={{ marginTop: 7 }}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
              />
            </label>

            {/* Confirm Password */}
            <label>
              <div
                className="small"
                style={{ fontWeight: 700 }}
              >
                Confirm password
              </div>

              <input
                className="input"
                style={{ marginTop: 7 }}
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Enter your password again"
              />
            </label>

            {/* Error */}
            {error && (
              <div
                style={{
                  color: '#dc2626',
                  fontSize: 14
                }}
              >
                {error}
              </div>
            )}

            {/* Create */}
            <button
              className="btn btn-primary"
              type="button"
              onClick={handleRegister}
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>

            {/* Back */}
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
