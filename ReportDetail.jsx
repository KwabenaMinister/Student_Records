import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import StatusBadge from '../components/StatusBadge'
import { STATUS_LABELS, formatDate, statusLabel } from '../statuses'
import { callFunction } from '../api'

export default function ReportDetail({ admin = false, officer = false }) {
  const staff = admin || officer
  const OFFICER_STATUSES = ['assigned', 'in_progress', 'resolved']
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [report, setReport] = useState(null)
  const [photos, setPhotos] = useState([])
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [reporter, setReporter] = useState(null)
  const [departments, setDepartments] = useState([])
  const [upd, setUpd] = useState({ status: '', priority: 'medium', department: '', note: '' })
  const [updMsg, setUpdMsg] = useState(null)

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('reports')
      .select('*, categories(name), department:departments(name)')
      .eq('id', id)
      .maybeSingle()
    setReport(data)
    if (data && staff) {
      setUpd({ status: officer && !OFFICER_STATUSES.includes(data.status) ? 'in_progress' : data.status, priority: data.priority, department: data.assigned_department_id ? String(data.assigned_department_id) : '', note: '' })
      supabase.from('profiles').select('full_name, email').eq('id', data.submitted_by).maybeSingle().then(({ data: p }) => setReporter(p))
    }
    if (data) {
      const [att, hist] = await Promise.all([
        supabase.from('report_attachments').select('id, file_path').eq('report_id', id),
        supabase.from('report_status_history').select('*').eq('report_id', id).order('changed_at', { ascending: true }),
      ])
      setPhotos((att.data || []).map((a) => supabase.storage.from('report-photos').getPublicUrl(a.file_path).data.publicUrl))
      setHistory(hist.data || [])
    }
    setLoading(false)
  }, [id, staff]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load() }, [load])
  useEffect(() => {
    if (admin) supabase.from('departments').select('id, name').order('name').then(({ data }) => setDepartments(data || []))
  }, [admin])

  const deleteReport = async () => {
    if (!window.confirm('Permanently delete this report, its photos and its history? This cannot be undone.')) return
    setUpdMsg(null)
    setBusy(true)
    try {
      await callFunction('delete-report', { report_id: Number(id) })
      navigate('/admin/reports', { replace: true })
    } catch (err) {
      setUpdMsg({ bad: true, text: err.message })
      setBusy(false)
    }
  }

  const saveUpdate = async (e) => {
    e.preventDefault()
    setUpdMsg(null)
    setBusy(true)
    const { error: err } = await supabase.rpc('update_report', {
      p_report: Number(id),
      p_status: upd.status,
      p_priority: admin ? upd.priority : null,
      p_department: upd.department ? Number(upd.department) : null,
      p_note: upd.note,
    })
    setBusy(false)
    if (err) return setUpdMsg({ bad: true, text: err.message })
    setUpdMsg({ text: 'Report updated.' })
    callFunction('notify-status', { report_id: Number(id), note: upd.note }).catch(() => {}) // email the citizen; fine if email is not set up
    load()
  }

  const confirm = async (e) => {
    e.preventDefault()
    setError('')
    if (!rating) return setError('Please choose a rating from 1 to 5.')
    setBusy(true)
    const { error: err } = await supabase.rpc('confirm_report', { p_report: Number(id), p_rating: rating, p_comment: comment })
    setBusy(false)
    if (err) return setError(err.message)
    load()
  }

  if (loading) return <div className="center-note">Loading…</div>
  if (!report) {
    return (
      <div className="narrow">
        <div className="content-card"><h3>Report not found</h3><p>It may not exist, or it may belong to someone else.</p><Link className="btn btn-primary" to={admin ? '/admin/reports' : officer ? '/officer/assignments' : '/reports'}>Back</Link></div>
      </div>
    )
  }

  return (
    <div className="narrow">
      {location.state?.created && (
        <div className="msg-ok">Report submitted. Your tracking number is <b>{report.tracking_number}</b>.</div>
      )}
      {location.state?.photoFailed && (
        <div className="msg-error">Your report was saved, but the photo could not be uploaded.</div>
      )}
      <p><Link to={admin ? '/admin/reports' : officer ? '/officer/assignments' : '/reports'}>← {admin ? 'All reports' : officer ? 'My Assignments' : 'My Reports'}</Link></p>
      <div className="content-card">
        <div className="detail-head">
          <div>
            <h2 style={{ margin: 0 }}>{report.title}</h2>
            <small className="muted">{report.tracking_number} · {report.categories?.name} · {formatDate(report.created_at)}</small>
          </div>
          <StatusBadge status={report.status} />
        </div>
        <p className="pre">{report.description}</p>
        <dl className="facts">
          {staff && reporter && (<><dt>Reported by</dt><dd>{reporter.full_name} ({reporter.email})</dd></>)}
          {report.location_text && (<><dt>Location</dt><dd>{report.location_text}</dd></>)}
          {report.latitude != null && (
            <><dt>Map</dt><dd><a href={`https://www.openstreetmap.org/?mlat=${report.latitude}&mlon=${report.longitude}#map=17/${report.latitude}/${report.longitude}`} target="_blank" rel="noreferrer">Open location</a></dd></>
          )}
          <dt>Priority</dt><dd style={{ textTransform: 'capitalize' }}>{report.priority}</dd>
          {report.department?.name && (<><dt>Department</dt><dd>{report.department.name}</dd></>)}
        </dl>
        {photos.length > 0 && (
          <div className="photo-grid">
            {photos.map((u) => <a key={u} href={u} target="_blank" rel="noreferrer"><img src={u} alt="Report" /></a>)}
          </div>
        )}
      </div>

      {!admin && report.status === 'resolved' && (
        <form className="content-card" style={{ marginTop: 18 }} onSubmit={confirm}>
          <h3 style={{ marginTop: 0 }}>Was this fixed?</h3>
          <p>Staff marked this as resolved. Confirm it and rate the response.</p>
          {error && <div className="msg-error">{error}</div>}
          <div className="stars" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button type="button" key={n} className={n <= rating ? 'on' : ''} aria-label={n + ' star'} onClick={() => setRating(n)}>★</button>
            ))}
          </div>
          <div className="field"><textarea className="input" rows="3" placeholder="Comment (optional)" value={comment} onChange={(e) => setComment(e.target.value)} /></div>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Confirm resolved'}</button>
        </form>
      )}

      {staff && (
        <form className="content-card admin-box" onSubmit={saveUpdate}>
          <h3 style={{ marginTop: 0 }}>Review &amp; update</h3>
          {updMsg && <div className={updMsg.bad ? 'msg-error' : 'msg-ok'}>{updMsg.text}</div>}
          <div className="row2">
            <div className="field"><label>Status</label>
              <select className="input" value={upd.status} onChange={(e) => setUpd({ ...upd, status: e.target.value })}>
                {Object.entries(STATUS_LABELS).filter(([k]) => officer ? OFFICER_STATUSES.includes(k) : k !== 'verified' || report.status === 'verified').map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            {admin && (<>
            <div className="field"><label>Priority</label>
              <select className="input" value={upd.priority} onChange={(e) => setUpd({ ...upd, priority: e.target.value })}>
                {['low', 'medium', 'high', 'urgent'].map((p) => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}
              </select>
            </div>
            <div className="field"><label>Department</label>
              <select className="input" value={upd.department} onChange={(e) => setUpd({ ...upd, department: e.target.value })}>
                <option value="">Not assigned</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
          </>)}
          </div>
          <div className="field"><label>Note (shown in the progress timeline)</label><textarea className="input" rows="2" value={upd.note} onChange={(e) => setUpd({ ...upd, note: e.target.value })} /></div>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save update'}</button>
          {admin && <button type="button" className="btn btn-light danger" style={{ marginLeft: 10 }} disabled={busy} onClick={deleteReport}>Delete report</button>}
        </form>
      )}

      {report.status === 'verified' && report.feedback_rating && (
        <div className="content-card" style={{ marginTop: 18 }}>
          <h3 style={{ marginTop: 0 }}>Your feedback</h3>
          <div className="stars static">{'★'.repeat(report.feedback_rating)}{'☆'.repeat(5 - report.feedback_rating)}</div>
          {report.feedback_comment && <p>{report.feedback_comment}</p>}
        </div>
      )}

      <div className="content-card" style={{ marginTop: 18 }}>
        <h3 style={{ marginTop: 0 }}>Progress</h3>
        <ol className="timeline">
          {history.map((h) => (
            <li key={h.id}>
              <b>{statusLabel(h.status)}</b> <small className="muted">{formatDate(h.changed_at)}</small>
              {h.note && <div>{h.note}</div>}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
