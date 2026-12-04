import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'

const startFor = (role) =>
  role === 'admin' ? '/admin/dashboard' : role === 'officer' ? '/officer/assignments' : '/reports'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    const { data, error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (err) {
      setError(err.message === 'Invalid login credentials' ? 'Wrong email or password.' : err.message)
      setBusy(false)
      return
    }
    const { data: prof } = await supabase.from('profiles').select('role').eq('id', data.user.id).maybeSingle()
    navigate(location.state?.from || startFor(prof?.role), { replace: true })
  }

  return (
    <>
      <div className="page-header"><h1>Log in</h1><p>Welcome back to CivicConnect Ghana.</p></div>
      <form className="form-card" onSubmit={submit}>
        {error && <div className="msg-error">{error}</div>}
        <div className="field"><label>Email</label><input className="input" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div className="field"><label>Password</label><input className="input" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        <div className="form-links">
          <Link to="/forgot-password">Forgot your password?</Link>
          <Link to="/register">Register as Citizen</Link>
          <Link to="/register-organization">Register Your Organization</Link>
        </div>
      </form>
    </>
  )
}
