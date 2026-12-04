import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { callFunction } from '../api'

export default function Officers() {
  const [rows, setRows] = useState(null)
  const [depts, setDepts] = useState([])
  const [f, setF] = useState({ full_name: '', email: '', password: '', department_id: '' })
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const load = useCallback(async () => {
    const [o, d] = await Promise.all([
      supabase.from('profiles').select('id, full_name, email, department_id, is_active').eq('role', 'officer').order('full_name'),
      supabase.from('departments').select('id, name').order('name'),
    ])
    setRows(o.data || [])
    setDepts(d.data || [])
  }, [])
  useEffect(() => { load() }, [load])

  const add = async (e) => {
    e.preventDefault()
    setMsg(null)
    setBusy(true)
    try {
      await callFunction('create-officer', { action: 'create', ...f })
      setF({ full_name: '', email: '', password: '', department_id: '' })
      setMsg({ text: 'Officer created. Give them the email and password so they can log in (they can change it under Account Settings).' })
      load()
    } catch (err) {
      setMsg({ bad: true, text: err.message })
    }
    setBusy(false)
  }

  const move = async (officer, department_id) => {
    setMsg(null)
    try {
      await callFunction('create-officer', { action: 'set_department', officer_id: officer.id, department_id })
      load()
    } catch (err) {
      setMsg({ bad: true, text: err.message })
    }
  }

  const toggle = async (officer) => {
    const turnOff = officer.is_active
    if (turnOff && !window.confirm(`Deactivate ${officer.full_name}? They will be logged out and unable to sign in until you reactivate them.`)) return
    setMsg(null)
    try {
      await callFunction('create-officer', { action: 'set_active', officer_id: officer.id, active: !turnOff })
      load()
    } catch (err) {
      setMsg({ bad: true, text: err.message })
    }
  }

  return (
    <>
      <div className="page-header"><h1>Officers</h1><p>Staff who work on reports assigned to their department.</p></div>
      <div className="narrow">
        {msg && <div className={msg.bad ? 'msg-error' : 'msg-ok'}>{msg.text}</div>}
        {depts.length === 0 ? (
          <div className="content-card"><p>Add at least one department first, then you can create officers.</p></div>
        ) : (
          <form className="content-card" onSubmit={add}>
            <h3 style={{ marginTop: 0 }}>Add an officer</h3>
            <div className="row2 admin-box" style={{ marginTop: 0 }}>
              <div className="field"><label>Full name</label><input className="input" required value={f.full_name} onChange={set('full_name')} /></div>
              <div className="field"><label>Email</label><input className="input" type="email" required value={f.email} onChange={set('email')} /></div>
              <div className="field"><label>Starting password</label><input className="input" type="text" minLength={8} required autoComplete="off" value={f.password} onChange={set('password')} /></div>
              <div className="field"><label>Department</label>
                <select className="input" required value={f.department_id} onChange={set('department_id')}>
                  <option value="">Select…</option>
                  {depts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
            </div>
            <button className="btn btn-primary" disabled={busy}>{busy ? 'Creating…' : 'Create officer'}</button>
          </form>
        )}
        <div className="content-card" style={{ marginTop: 18 }}>
          {rows === null ? <p>Loading…</p> : rows.length === 0 ? (
            <p className="muted">No officers yet.</p>
          ) : (
            <div className="scroll-x">
              <table className="table">
                <thead><tr><th>Name</th><th>Email</th><th>Department</th><th>Status</th></tr></thead>
                <tbody>
                  {rows.map((o) => (
                    <tr key={o.id}>
                      <td>{o.full_name}</td>
                      <td>{o.email}</td>
                      <td>
                        <select className="input" value={o.department_id || ''} onChange={(e) => move(o, e.target.value)}>
                          {!o.department_id && <option value="">Not set</option>}
                          {depts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                        </select>
                      </td>
                      <td className="actions">
                        <span className={'badge ' + (o.is_active ? 'badge-resolved' : 'badge-rejected')}>{o.is_active ? 'Active' : 'Inactive'}</span>
                        <button className={'btn btn-light' + (o.is_active ? ' danger' : '')} onClick={() => toggle(o)}>{o.is_active ? 'Deactivate' : 'Reactivate'}</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
