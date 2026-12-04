import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { useAuth } from '../auth/AuthContext'
import StatusBadge from '../components/StatusBadge'
import { STATUS_LABELS, formatDate } from '../statuses'

export default function Assignments() {
  const { profile } = useAuth()
  const [reports, setReports] = useState(null)
  const [filter, setFilter] = useState('active')
  const [error, setError] = useState('')

  useEffect(() => {
    // The database only returns reports assigned to this officer's department.
    supabase
      .from('reports')
      .select('id, tracking_number, title, status, priority, created_at, categories(name)')
      .order('created_at', { ascending: false })
      .then(({ data, error: err }) => { if (err) setError(err.message); setReports(data || []) })
  }, [])

  const shown = useMemo(() => (reports || []).filter((r) =>
    filter === 'active' ? !['resolved', 'verified', 'rejected'].includes(r.status) : filter === 'all' || r.status === filter), [reports, filter])

  return (
    <>
      <div className="page-header"><h1>My Assignments</h1><p>Reports assigned to your department.</p></div>
      <div className="container list-wrap">
        {!profile?.department_id && <div className="msg-error">You are not in a department yet. Ask your admin to set one.</div>}
        <div className="list-tools">
          <select className="input" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="active">Still to do</option>
            <option value="all">All</option>
            {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        {error && <div className="msg-error">{error}</div>}
        {reports === null ? <div className="center-note">Loading…</div> : shown.length === 0 ? (
          <div className="content-card center-note">Nothing here right now.</div>
        ) : (
          <div className="report-list">
            {shown.map((r) => (
              <Link key={r.id} to={`/officer/reports/${r.id}`} className="report-row">
                <div><strong>{r.title}</strong><small>{r.tracking_number} · {r.categories?.name} · {r.priority} priority · {formatDate(r.created_at)}</small></div>
                <StatusBadge status={r.status} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
