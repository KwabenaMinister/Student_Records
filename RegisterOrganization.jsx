import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'

export default function RegisterOrganization() {
  const [f, setF] = useState({ org_name: '', full_name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [done, setDone] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (f.password.length < 8) return setError('Password must be at least 8 characters.')
    if (f.password !== f.confirm) return setError('The two passwords do not match.')
    setBusy(true)
    const { data, error: err } = await supabase.auth.signUp({
      email: f.email.trim(),
      password: f.password,
      options: {
        data: { registration_type: 'organization', org_name: f.org_name.trim(), full_name: f.full_name.trim() },
      },
    })
    setBusy(false)
    if (err) return setError(err.message)
    setDone(data.session
      ? 'Your organization and Admin account are ready. You are now signed in.'
      : 'Organization created. Check your email to confirm your account, then log in as Admin.')
  }

  if (done) {
    return (
      <>
        <div className="page-header"><h1>Register Your Organization</h1></div>
        <div className="form-card">
          <div className="msg-ok">{done}</div>
          <Link className="btn btn-primary btn-block" to="/login">Go to Log in</Link>
        </div>
      </>
    )
  }

  return (
    <>
      <div className="page-header"><h1>Register Your Organization</h1><p>Set up your organization and your first Admin account.</p></div>
      <form className="form-card" onSubmit={submit}>
        {error && <div className="msg-error">{error}</div>}
        <div className="field"><label>Organization name</label><input className="input" required value={f.org_name} onChange={set('org_name')} /></div>
        <div className="field"><label>Your full name (Admin)</label><input className="input" required value={f.full_name} onChange={set('full_name')} /></div>
        <div className="field"><label>Email</label><input className="input" type="email" required value={f.email} onChange={set('email')} /></div>
        <div className="field"><label>Password</label><input className="input" type="password" required autoComplete="new-password" value={f.password} onChange={set('password')} /></div>
        <div className="field"><label>Confirm password</label><input className="input" type="password" required autoComplete="new-password" value={f.confirm} onChange={set('confirm')} /></div>
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Creating…' : 'Create organization'}</button>
        <div className="form-links"><Link to="/login">Already registered? Log in</Link></div>
      </form>
    </>
  )
}
