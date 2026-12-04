import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { useAuth } from '../auth/AuthContext'

// The reset link in the email signs the person in temporarily; then they choose a new password here.
export default function ResetPassword() {
  const { session, loading } = useAuth()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (password.length < 8) return setError('Password must be at least 8 characters.')
    if (password !== confirm) return setError('The two passwords do not match.')
    setBusy(true)
    const { error: err } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (err) return setError(err.message)
    await supabase.auth.signOut()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <div className="page-header"><h1>Choose a new password</h1></div>
      <form className="form-card" onSubmit={submit}>
        {error && <div className="msg-error">{error}</div>}
        {loading ? (
          <p>Checking your link…</p>
        ) : !session ? (
          <>
            <div className="msg-error">This reset link is invalid or has expired.</div>
            <Link className="btn btn-primary btn-block" to="/forgot-password">Request a new link</Link>
          </>
        ) : (
          <>
            <div className="field"><label>New password</label><input className="input" type="password" required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
            <div className="field"><label>Confirm new password</label><input className="input" type="password" required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></div>
            <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Saving…' : 'Save password'}</button>
          </>
        )}
      </form>
    </>
  )
}
