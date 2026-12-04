import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { useAuth } from '../auth/AuthContext'

// Shrink big phone photos before upload (faster on slow connections).
function shrinkImage(file, maxSide = 1280, quality = 0.8) {
  return new Promise((resolve) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      canvas.toBlob((blob) => resolve(blob || file), 'image/jpeg', quality)
    }
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file) }
    img.src = url
  })
}

export default function ReportNew() {
  const { session, profile } = useAuth()
  const navigate = useNavigate()
  const [categories, setCategories] = useState(null)
  const [f, setF] = useState({ category: '', title: '', description: '', location: '' })
  const [coords, setCoords] = useState(null)
  const [geoMsg, setGeoMsg] = useState('')
  const [photo, setPhoto] = useState(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  useEffect(() => {
    supabase.from('categories').select('id, name').order('name').then(({ data }) => setCategories(data || []))
  }, [])

  useEffect(() => {
    if (!photo) return setPreview('')
    const url = URL.createObjectURL(photo)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [photo])

  const useMyLocation = () => {
    if (!navigator.geolocation) return setGeoMsg('Your browser cannot share location.')
    setGeoMsg('Finding your location…')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setGeoMsg('Location added ✓')
      },
      () => setGeoMsg('Could not get your location. You can type the place instead.'),
      { enableHighAccuracy: true, timeout: 15000 },
    )
  }

  const pickPhoto = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) return setError('Please choose an image file.')
    if (file.size > 15 * 1024 * 1024) return setError('That photo is too large (max 15 MB).')
    setError('')
    setPhoto(file)
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!f.category) return setError('Please choose a category.')
    setBusy(true)

    const { data: report, error: err } = await supabase.rpc('submit_report', {
      p_category: Number(f.category),
      p_title: f.title,
      p_description: f.description,
      p_location: f.location,
      p_lat: coords?.lat ?? null,
      p_lng: coords?.lng ?? null,
    })
    if (err) {
      setBusy(false)
      return setError(err.message)
    }

    let photoFailed = false
    if (photo) {
      try {
        const blob = await shrinkImage(photo)
        const path = `${session.user.id}/${crypto.randomUUID()}.jpg`
        const up = await supabase.storage.from('report-photos').upload(path, blob, { contentType: 'image/jpeg' })
        if (up.error) throw up.error
        const att = await supabase.rpc('add_attachment', { p_report: report.id, p_path: path, p_type: 'image/jpeg' })
        if (att.error) throw att.error
      } catch {
        photoFailed = true
      }
    }
    navigate(`/reports/${report.id}`, { state: { created: true, photoFailed } })
  }

  if (categories === null) return <div className="center-note">Loading…</div>

  if (!profile?.org_id) {
    return <div className="narrow"><div className="msg-error">Your account is not linked to an organization yet, so you cannot report issues. Please contact support.</div></div>
  }

  if (categories.length === 0) {
    return (
      <div className="narrow">
        <div className="content-card">
          <h3>No categories yet</h3>
          <p>Your organization has not set up issue categories yet, so reports cannot be submitted. Please ask your organization's admin to add some.</p>
          <Link className="btn btn-primary" to="/reports">My Reports</Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="page-header"><h1>Report an Issue</h1><p>Tell {profile.organizations?.name || 'your organization'} what needs fixing.</p></div>
      <form className="form-card wide" onSubmit={submit}>
        {error && <div className="msg-error">{error}</div>}
        <div className="field">
          <label>Category</label>
          <select className="input" required value={f.category} onChange={set('category')}>
            <option value="">Select…</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="field"><label>Title</label><input className="input" required maxLength={120} placeholder="e.g. Broken street light near the gate" value={f.title} onChange={set('title')} /></div>
        <div className="field"><label>Description</label><textarea className="input" rows="5" required placeholder="What is wrong, and how long has it been like this?" value={f.description} onChange={set('description')} /></div>
        <div className="field">
          <label>Where is it? (optional)</label>
          <input className="input" placeholder="Landmark, street or building" value={f.location} onChange={set('location')} />
          <div className="inline-row">
            <button type="button" className="btn btn-light" onClick={useMyLocation}>📍 Use my location</button>
            <small>{geoMsg}</small>
          </div>
        </div>
        <div className="field">
          <label>Photo (optional)</label>
          <input className="input" type="file" accept="image/*" onChange={pickPhoto} />
          {preview && <img className="photo-preview" src={preview} alt="Selected" />}
        </div>
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Submitting…' : 'Submit report'}</button>
      </form>
    </>
  )
}
