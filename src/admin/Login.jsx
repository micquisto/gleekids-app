import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth-context'
import { isSupabaseConfigured } from '../lib/supabaseClient'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const from = location.state?.from?.pathname || '/admin'

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await signIn(email, password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message || 'Unable to sign in. Check your credentials.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="admin-login">
      <form className="admin-login-card" onSubmit={handleSubmit}>
        <div className="admin-login-brand">
          <span className="admin-login-mark">G</span>
          <div>
            <h1>Gleekids Admin</h1>
            <p>Sign in to manage your school</p>
          </div>
        </div>

        {!isSupabaseConfigured && (
          <div className="admin-alert warning">
            Supabase is not configured yet. Add your keys to <code>.env.local</code> and restart the dev server.
          </div>
        )}

        {error && <div className="admin-alert error">{error}</div>}

        <label className="admin-field">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            autoComplete="email"
          />
        </label>

        <label className="admin-field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            required
            autoComplete="current-password"
          />
        </label>

        <button type="submit" className="admin-btn primary block" disabled={submitting}>
          {submitting ? 'Signing in...' : 'Sign in'}
        </button>

        <a className="admin-login-back" href="/">Back to website</a>
      </form>
    </div>
  )
}
