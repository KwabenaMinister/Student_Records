import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { supabase } from '../supabaseClient'
import { useAuth } from '../auth/AuthContext'
import StatusBadge from '../components/StatusBadge'
import { STATUS_LABELS, formatDate } from '../statuses'

export const STATUS_COLORS = {
  submitted: '#2563eb', reviewed: '#7c3aed', assigned: '#d97706', in_progress: '#ea580c',
  resolved: '#059669', verified: '#16a34a', rejected: '#dc2626',
}

function Donut({ data }) {
  const total = data.reduce((s, d) => s + d.value, 0)
  if (!total) return <p className="muted">No data yet.</p>
  const R = 60, C = 2 * Math.PI * R
  let offset = 0
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 160 160" width="170" height="170" role="img" aria-label="Reports by status">
        <g transform="rotate(-90 80 80)">
          {data.filter((d) => d.value).map((d) => {
            const len = (d.value / total) * C
            const el = <circle key={d.key} cx="80" cy="80" r={R} fill="none" stroke={d.color} strokeWidth="26" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-offset} />
            offset += len
            return el
          })}
        </g>
        <text x="80" y="86" textAnchor="middle" fontSize="24" fontWeight="800" fill="#0b1f3a">{total}</text>
      </svg>
      <ul className="legend">
        {data.map((d) => <li key={d.key}><i style={{ background: d.color }} />{d.label}: <b>{d.value}</b></li>)}
      </ul>
    </div>
  )
}

function Bars({ data }) {
  const max = Math.max(1, ...data.map((d) => d.value))
  if (!data.length) return <p className="muted">No data yet.</p>
  return (
    <div className="bars">
      {data.map((d) => (
        <div className="bar-row" key={d.label}>
          <span className="bar-label">{d.label}</span>
          <span className="bar-track"><span style={{ width: `${(d.value / max) * 100}%` }} /></span>
          <b>{d.value}</b>
        </div>
      ))}
    </div>
  )
}

function ReportMap({ points }) {
  const el = useRef(null)
  useEffect(() => {
    if (!el.current) return
    const map = L.map(el.current).setView([7.9465, -1.0232], 7) // Ghana
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '© OpenStreetMap contributors',
    }).addTo(map)
    const markers = points.map((p) =>
      L.circleMarker([p.latitude, p.longitude], { radius: 8, color: '#fff', weight: 2, fillColor: STATUS_COLORS[p.status], fillOpacity: 0.95 })
        .bindPopup(`<b>${p.tracking_number}</b><br>${p.title.replace(/</g, '&lt;')}<br>${STATUS_LABELS[p.status]}<br><a href="/admin/reports/${p.id}">Open</a>`)
        .addTo(map))
    if (markers.length) map.fitBounds(L.featureGroup(markers).getBounds().pad(0.2), { maxZoom: 16 })
    return () => map.remove()
  }, [points])
  return <div ref={el} className="map-box" />
}

export default function Dashboard() {
  const { profile } = useAuth()
  const [reports, setReports] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    supabase
      .from('reports')
      .select('id, tracking_number, title, status, created_at, latitude, longitude, feedback_rating, categories(name)')
      .order('created_at', { ascending: false })
      .limit(5000)
      .then(({ data, error: err }) => { if (err) setError(err.message); setReports(data || []) })
  }, [])

  if (reports === null) return <div className="center-note">Loading…</div>

  const count = (fn) => reports.filter(fn).length
  const open = count((r) => !['resolved', 'verified', 'rejected'].includes(r.status))
  const done = count((r) => ['resolved', 'verified'].includes(r.status))
  const rated = reports.filter((r) => r.feedback_rating)
  const avg = rated.length ? (rated.reduce((s, r) => s + r.feedback_rating, 0) / rated.length).toFixed(1) : '-'

  const byStatus = Object.keys(STATUS_LABELS).map((k) => ({ key: k, label: STATUS_LABELS[k], color: STATUS_COLORS[k], value: count((r) => r.status === k) }))
  const catMap = {}
  reports.forEach((r) => { const n = r.categories?.name || 'Other'; catMap[n] = (catMap[n] || 0) + 1 })
  const byCat = Object.entries(catMap).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 8)
  const points = reports.filter((r) => r.latitude != null && r.longitude != null)

  return (
    <>
      <div className="page-header"><h1>Dashboard</h1><p>{profile?.organizations?.name}</p></div>
      <div className="container list-wrap">
        {error && <div className="msg-error">{error}</div>}
        <div className="grid-4 stat-grid">
          {[['Total reports', reports.length], ['Open', open], ['Resolved / verified', done], ['Average rating', avg === '-' ? '-' : avg + ' / 5']].map(([l, v]) => (
            <div className="stat" key={l}><b>{v}</b><span>{l}</span></div>
          ))}
        </div>
        <div className="two-col" style={{ marginTop: 18 }}>
          <div className="content-card"><h3 style={{ marginTop: 0 }}>By status</h3><Donut data={byStatus} /></div>
          <div className="content-card"><h3 style={{ marginTop: 0 }}>By category</h3><Bars data={byCat} /></div>
        </div>
        <div className="content-card" style={{ marginTop: 18 }}>
          <h3 style={{ marginTop: 0 }}>Map ({points.length} report{points.length === 1 ? '' : 's'} with a location)</h3>
          <ReportMap points={points} />
        </div>
        <div className="content-card" style={{ marginTop: 18 }}>
          <h3 style={{ marginTop: 0 }}>Latest reports</h3>
          {reports.length === 0 ? <p className="muted">Nothing reported yet.</p> : (
            <div className="report-list">
              {reports.slice(0, 6).map((r) => (
                <Link key={r.id} to={`/admin/reports/${r.id}`} className="report-row">
                  <div><strong>{r.title}</strong><small>{r.tracking_number} · {formatDate(r.created_at)}</small></div>
                  <StatusBadge status={r.status} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
