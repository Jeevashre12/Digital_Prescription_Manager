import { useState } from 'react'

export default function Login({ onAuth }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  async function submit(e) {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    try {
      const r = await fetch('http://localhost:4000/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      // Safely parse JSON or fallback to text (avoid 'Unexpected token <' errors)
      const contentType = r.headers.get('content-type') || ''
      let data
      if (contentType.includes('application/json')) {
        data = await r.json()
      } else {
        const text = await r.text()
        // If server returned HTML (error page), surface a short message
        throw new Error(text ? `Server error: ${text.substring(0, 200)}` : 'Login failed')
      }
      if (!r.ok) throw new Error(data.error || 'Login failed')
      setSuccess('Login successful! Redirecting...')
      localStorage.setItem('token', data.token)
      setTimeout(() => onAuth({ token: data.token, id: data.id, name: data.name }), 1000)
    } catch (e) { setError(e.message) }
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      <div className="auth-header">
        <h3>Welcome back</h3>
        <p className="muted">Log in to manage prescriptions</p>
      </div>
      {error && <div className="auth-error">{error}</div>}
      {success && <div className="auth-success">{success}</div>}
      <div className="auth-body">
        <label>Email</label>
        <input placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        <label>Password</label>
        <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
        <button type="submit" className="primary">Login</button>
      </div>
    </form>
  )
}
