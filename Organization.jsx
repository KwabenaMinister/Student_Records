import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { useAuth } from '../auth/AuthContext'

export default function Organization() {
  const { profile, refreshProfile } = useAuth()
  const [name, setName] = useState('')
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => setName(profile?.organizations?.name || ''), [profile])

  const save = async (e) => {
    e.preventDefault()
    setMsg(null)
    setBusy(true)
    const { error } = await supabase.from('organizations').update({ name: name.trim() }).eq('id', profile.org_id)
    setBusy(false)
    if (error) return setMsg({ bad: true, text: error.message })
    await refreshProfile()
    setMsg({ text: 'Organization name updated. Citizens will see the new name when they register.' })
  }

  return (
    <>
      <div className="page-header"><h1>Organization</h1><p>Your organization's details.</p></div>
      <form className="form-card" onSubmit={save}>
        {msg && <div className={msg.bad ? 'msg-error' : 'msg-ok'}>{msg.text}</div>}
        <div className="field"><label>Organization name</label><input className="input" required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} /></div>
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Saving…' : 'Save name'}</button>
      </form>
    </>
  )
}
