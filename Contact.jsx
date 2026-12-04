import { useState } from 'react'

// TODO: replace with the real support address before going live.
const CONTACT_EMAIL = 'support@example.com'

export default function Contact() {
  const [f, setF] = useState({ name: '', email: '', message: '' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const send = (e) => {
    e.preventDefault()
    const body = `${f.message}\n\nFrom: ${f.name} (${f.email})`
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('CivicConnect enquiry')}&body=${encodeURIComponent(body)}`
  }

  return (
    <>
      <div className="page-header"><h1>Contact Us</h1><p>Questions, feedback or support? Send us a message.</p></div>
      <form className="form-card" onSubmit={send}>
        <div className="field"><label>Your name</label><input className="input" required value={f.name} onChange={set('name')} /></div>
        <div className="field"><label>Your email</label><input className="input" type="email" required value={f.email} onChange={set('email')} /></div>
        <div className="field"><label>Message</label><textarea className="input" rows="5" required value={f.message} onChange={set('message')} /></div>
        <button className="btn btn-primary btn-block">Send message</button>
      </form>
    </>
  )
}
