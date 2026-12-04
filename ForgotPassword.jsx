import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin + '/reset-password',
    })
    setBusy(false)
    if (err) setError(err.message)
    else setSent(true)
  }

  return (
    <>
      <div className="page-header"><h1>Forgot your password?</h1><p>Enter your email and we will send a reset link.</p></div>
      <form className="form-card" onSubmit={submit}>
        {error && <div className="msg-error">{error}</div>}
        {sent ? (
          <div className="msg-ok">If that email has an account, a reset link is on its way. Check your inbox and spam folder.</div>
        ) : (
          <>
            <div className="field"><label>Email</label><input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
          </>
        )}
        <div className="form-links"><Link to="/login">Back to Log in</Link></div>
      </form>
    </>
  )
}
