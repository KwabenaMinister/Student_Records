import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import StatusBadge from '../components/StatusBadge'
import { STATUS_LABELS, formatDate } from '../statuses'

export default function MyReports() {
  const [reports, setReports] = useState(null)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('')
  const [q, setQ] = useState('')

  useEffect(() => {
    supabase
      .from('reports')
      .select('id, tracking_number, title, status, created_at, categories(name)')
      .order('created_at', { ascending: false })
      .then(({ data, error: err }) => {
        if (err) setError(err.message)
        setReports(data || [])
      })
  }, [])

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase()
    return (reports || []).filter(
      (r) =>
        (!filter || r.status === filter) &&
        (!term || r.title.toLowerCase().includes(term) || r.tracking_number.toLowerCase().includes(term)),
    )
  }, [reports, filter, q])

  return (
    <>
      <div className="page-header"><h1>My Reports</h1><p>Follow each issue from submission to a verified fix.</p></div>
      <div className="container list-wrap">
        <div className="list-tools">
          <input className="input" placeholder="Search title or tracking number" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="input" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All statuses</option>
            {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <Link className="btn btn-primary" to="/reports/new">+ New report</Link>
        </div>
        {error && <div className="msg-error">{error}</div>}
        {reports === null ? (
          <div className="center-note">Loading…</div>
        ) : reports.length === 0 ? (
          <div className="content-card center-note">You have not reported anything yet. <Link to="/reports/new">Report your first issue</Link>.</div>
        ) : shown.length === 0 ? (
          <div className="center-note">No reports match your search.</div>
        ) : (
          <div className="report-list">
            {shown.map((r) => (
              <Link key={r.id} to={`/reports/${r.id}`} className="report-row">
                <div>
                  <strong>{r.title}</strong>
                  <small>{r.tracking_number} · {r.categories?.name} · {formatDate(r.created_at)}</small>
                </div>
                <StatusBadge status={r.status} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
