import { useState } from 'react'

export default function Signup({ onAuth }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('doctor')
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  async function submit(e) {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    try {
      const r = await fetch('http://localhost:4000/auth/signup', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role })
      })
      const contentType = r.headers.get('content-type') || ''
      let data
      if (contentType.includes('application/json')) {
        data = await r.json()
      } else {
        const text = await r.text()
        throw new Error(text ? `Server error: ${text.substring(0, 200)}` : 'Signup failed')
      }
      if (!r.ok) throw new Error(data.error || 'Signup failed')
      setSuccess('Signup successful! Redirecting...')
      localStorage.setItem('token', data.token)
      setTimeout(() => onAuth({ token: data.token, id: data.id }), 1000)
    } catch (e) { setError(e.message) }
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      <div className="auth-header">
        <h3>Create an account</h3>
        <p className="muted">Join PrescriptionApp — secure and fast</p>
      </div>
      {error && <div className="auth-error">{error}</div>}
      {success && <div className="auth-success">{success}</div>}
      <div className="auth-body">
        <label>Name</label>
        <input placeholder="Full name" value={name} onChange={e => setName(e.target.value)} />
        <label>Email</label>
        <input placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        <label>Password</label>
        <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
        <div className="role-row">
          <label>
            <input type="radio" name="role" checked={role === 'doctor'} onChange={() => setRole('doctor')} /> Doctor
          </label>
          <label>
            <input type="radio" name="role" checked={role === 'patient'} onChange={() => setRole('patient')} /> Patient
          </label>
        </div>
        <button type="submit" className="primary">Sign up</button>
      </div>
    </form>
  )
}
