import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import StatusBadge from '../components/StatusBadge'
import { STATUS_LABELS, formatDate } from '../statuses'

export default function AdminReports() {
  const [reports, setReports] = useState(null)
  const [cats, setCats] = useState([])
  const [error, setError] = useState('')
  const [f, setF] = useState({ q: '', status: '', category: '', priority: '' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  useEffect(() => {
    supabase
      .from('reports')
      .select('id, tracking_number, title, status, priority, created_at, category_id, categories(name), department:departments(name)')
      .order('created_at', { ascending: false })
      .limit(2000)
      .then(({ data, error: err }) => { if (err) setError(err.message); setReports(data || []) })
    supabase.from('categories').select('id, name').order('name').then(({ data }) => setCats(data || []))
  }, [])

  const shown = useMemo(() => {
    const t = f.q.trim().toLowerCase()
    return (reports || []).filter((r) =>
      (!f.status || r.status === f.status) &&
      (!f.category || String(r.category_id) === f.category) &&
      (!f.priority || r.priority === f.priority) &&
      (!t || r.title.toLowerCase().includes(t) || r.tracking_number.toLowerCase().includes(t)))
  }, [reports, f])

  return (
    <>
      <div className="page-header"><h1>Reports</h1><p>Every report from your organization.</p></div>
      <div className="container list-wrap">
        <div className="list-tools">
          <input className="input" placeholder="Search title or tracking number" value={f.q} onChange={set('q')} />
          <select className="input" value={f.status} onChange={set('status')}>
            <option value="">All statuses</option>
            {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select className="input" value={f.category} onChange={set('category')}>
            <option value="">All categories</option>
            {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select className="input" value={f.priority} onChange={set('priority')}>
            <option value="">All priorities</option>
            {['low', 'medium', 'high', 'urgent'].map((p) => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}
          </select>
        </div>
        {error && <div className="msg-error">{error}</div>}
        {reports === null ? <div className="center-note">Loading…</div> : shown.length === 0 ? (
          <div className="content-card center-note">No reports found.</div>
        ) : (
          <div className="content-card scroll-x">
            <table className="table">
              <thead><tr><th>Tracking</th><th>Title</th><th>Category</th><th>Priority</th><th>Department</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.id}>
                    <td><Link to={`/admin/reports/${r.id}`}>{r.tracking_number}</Link></td>
                    <td>{r.title}</td>
                    <td>{r.categories?.name}</td>
                    <td style={{ textTransform: 'capitalize' }}>{r.priority}</td>
                    <td>{r.department?.name || '-'}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>{formatDate(r.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
