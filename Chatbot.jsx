import { useEffect, useRef, useState } from 'react'

const FAQ = [
  { keywords: ['report', 'submit', 'new issue'], answer: 'To report an issue, log in as a citizen and choose "Report an Issue" in the menu. Pick a category, add a short title and description, optionally share your location and a photo, then submit. You get a tracking number straight away.' },
  { keywords: ['track', 'status', 'tracking number', 'my report'], answer: 'After logging in, open "My Reports" to see each report and its status: Submitted, Reviewed, Assigned, In Progress, Resolved or Verified.' },
  { keywords: ['register organization', 'register your organization', 'create organization', 'my organization'], answer: 'Use "Register Your Organization" to set up your university, estate, NGO or business. This creates the organization and your first Admin account together.' },
  { keywords: ['register', 'sign up', 'create account', 'citizen account'], answer: 'Citizens can create a free account with "Register as Citizen" and choose their organization from the list. If it is not listed, the organization needs to register first.' },
  { keywords: ['forgot password', 'reset password', "can't log in", 'cant log in'], answer: 'On the login page choose "Forgot your password?", enter your email, and we will send you a reset link.' },
  { keywords: ['officer', 'assigned to me', 'assignment'], answer: 'Officers see the reports assigned to their department under "My Assignments" and update the status as they work.' },
  { keywords: ['category', 'categories', 'department'], answer: 'Admins manage categories and departments from the Admin menu. Citizens choose a category when reporting, and reports are assigned to a department.' },
  { keywords: ['contact', 'support', 'help', 'human', 'email'], answer: 'You can reach us from the Contact page, linked in the footer of every page.' },
  { keywords: ['what is civicconnect', 'about', 'what does this do'], answer: 'CivicConnect Ghana helps organizations receive, manage and resolve issues reported by their community, from a citizen report all the way to a verified fix.' },
  { keywords: ['hello', 'hi', 'hey'], answer: 'Hi! I can help with reporting issues, tracking status, or your account. What do you need?' },
  { keywords: ['thank'], answer: "You're welcome! Let me know if there's anything else." },
]

const FALLBACK = "I'm not sure about that one yet. Try asking about reporting an issue, tracking a report, registering, or resetting your password. For anything else, please use the Contact page."

function findAnswer(question) {
  const q = question.toLowerCase()
  const hit = FAQ.find((item) => item.keywords.some((k) => q.includes(k)))
  return hit ? hit.answer : FALLBACK
}

export default function Chatbot() {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [messages, setMessages] = useState([
    { who: 'bot', text: "Hi! I'm the CivicConnect Assistant. Ask me about reporting an issue, tracking a report, or your account." },
  ])
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  const send = () => {
    const question = text.trim()
    if (!question) return
    setMessages((m) => [...m, { who: 'user', text: question }])
    setText('')
    setTimeout(() => setMessages((m) => [...m, { who: 'bot', text: findAnswer(question) }]), 350)
  }

  return (
    <>
      <button className="chat-fab" aria-label="Chat assistant" onClick={() => setOpen((o) => !o)}>💬</button>
      {open && (
        <div className="chat-panel">
          <div className="chat-head">
            CivicConnect Assistant
            <small>Ask about reporting, tracking, or your account</small>
          </div>
          <div className="chat-msgs">
            {messages.map((m, i) => (
              <div key={i} className={'chat-msg ' + m.who}>{m.text}</div>
            ))}
            <div ref={endRef} />
          </div>
          <div className="chat-row">
            <input
              value={text}
              placeholder="Type a question..."
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
            />
            <button onClick={send}>Send</button>
          </div>
        </div>
      )}
    </>
  )
}
