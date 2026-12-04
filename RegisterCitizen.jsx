import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'

export default function RegisterCitizen() {
  const [orgs, setOrgs] = useState([])
  const [f, setF] = useState({ full_name: '', email: '', password: '', confirm: '', org_id: '' })
  const [error, setError] = useState('')
  const [done, setDone] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  useEffect(() => {
    supabase.from('organizations').select('id, name').order('name').then(({ data }) => setOrgs(data || []))
  }, [])

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (f.password.length < 8) return setError('Password must be at least 8 characters.')
    if (f.password !== f.confirm) return setError('The two passwords do not match.')
    setBusy(true)
    const { data, error: err } = await supabase.auth.signUp({
      email: f.email.trim(),
      password: f.password,
      options: { data: { full_name: f.full_name.trim(), org_id: f.org_id } },
    })
    setBusy(false)
    if (err) return setError(err.message)
    setDone(data.session
      ? 'Your account is ready. You are now signed in.'
      : 'Account created. Check your email to confirm it, then log in.')
  }

  if (done) {
    return (
      <>
        <div className="page-header"><h1>Register as Citizen</h1></div>
        <div className="form-card">
          <div className="msg-ok">{done}</div>
          <Link className="btn btn-primary btn-block" to="/login">Go to Log in</Link>
        </div>
      </>
    )
  }

  return (
    <>
      <div className="page-header"><h1>Register as Citizen</h1><p>Create a free account to report and track issues.</p></div>
      <form className="form-card" onSubmit={submit}>
        {error && <div className="msg-error">{error}</div>}
        <div className="field"><label>Full name</label><input className="input" required value={f.full_name} onChange={set('full_name')} /></div>
        <div className="field"><label>Email</label><input className="input" type="email" required value={f.email} onChange={set('email')} /></div>
        <div className="field">
          <label>Your organization</label>
          <select className="input" required value={f.org_id} onChange={set('org_id')}>
            <option value="">Select…</option>
            {orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
        </div>
        <div className="field"><label>Password</label><input className="input" type="password" required autoComplete="new-password" value={f.password} onChange={set('password')} /></div>
        <div className="field"><label>Confirm password</label><input className="input" type="password" required autoComplete="new-password" value={f.confirm} onChange={set('confirm')} /></div>
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
        <div className="form-links">
          <span>Organization not listed? <Link to="/register-organization">Register it first</Link></span>
          <Link to="/login">Already have an account? Log in</Link>
        </div>
      </form>
    </>
  )
}
