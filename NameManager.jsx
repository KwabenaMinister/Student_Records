import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { useAuth } from '../auth/AuthContext'

// Shared add / rename / delete screen for categories and departments.
export default function NameManager({ table, title, singular, intro }) {
  const { profile } = useAuth()
  const [rows, setRows] = useState(null)
  const [name, setName] = useState('')
  const [editId, setEditId] = useState(null)
  const [editName, setEditName] = useState('')
  const [msg, setMsg] = useState(null)

  const load = useCallback(async () => {
    const { data, error } = await supabase.from(table).select('id, name').order('name')
    if (error) setMsg({ bad: true, text: error.message })
    setRows(data || [])
  }, [table])
  useEffect(() => { load() }, [load])

  const friendly = (error) =>
    error.code === '23505' ? `That ${singular} already exists.`
    : error.code === '23503' ? `This ${singular} is in use by reports and cannot be deleted.`
    : error.message

  const add = async (e) => {
    e.preventDefault()
    setMsg(null)
    const { error } = await supabase.from(table).insert({ name: name.trim(), org_id: profile.org_id })
    if (error) return setMsg({ bad: true, text: friendly(error) })
    setName('')
    load()
  }

  const save = async (id) => {
    setMsg(null)
    const { error } = await supabase.from(table).update({ name: editName.trim() }).eq('id', id)
    if (error) return setMsg({ bad: true, text: friendly(error) })
    setEditId(null)
    load()
  }

  const remove = async (row) => {
    if (!window.confirm(`Delete "${row.name}"?`)) return
    setMsg(null)
    const { error } = await supabase.from(table).delete().eq('id', row.id)
    if (error) return setMsg({ bad: true, text: friendly(error) })
    load()
  }

  return (
    <>
      <div className="page-header"><h1>{title}</h1><p>{intro}</p></div>
      <div className="narrow">
        {msg && <div className={msg.bad ? 'msg-error' : 'msg-ok'}>{msg.text}</div>}
        <form className="content-card add-row" onSubmit={add}>
          <input className="input" required maxLength={80} placeholder={`New ${singular} name`} value={name} onChange={(e) => setName(e.target.value)} />
          <button className="btn btn-primary">Add</button>
        </form>
        <div className="content-card" style={{ marginTop: 18 }}>
          {rows === null ? <p>Loading…</p> : rows.length === 0 ? (
            <p className="muted">No {title.toLowerCase()} yet. Add your first one above.</p>
          ) : (
            <table className="table">
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>
                      {editId === r.id ? (
                        <input className="input" autoFocus value={editName} onChange={(e) => setEditName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save(r.id)} />
                      ) : r.name}
                    </td>
                    <td className="actions">
                      {editId === r.id ? (
                        <>
                          <button className="btn btn-light" onClick={() => save(r.id)}>Save</button>
                          <button className="btn btn-light" onClick={() => setEditId(null)}>Cancel</button>
                        </>
                      ) : (
                        <>
                          <button className="btn btn-light" onClick={() => { setEditId(r.id); setEditName(r.name) }}>Rename</button>
                          <button className="btn btn-light danger" onClick={() => remove(r)}>Delete</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  )
}
