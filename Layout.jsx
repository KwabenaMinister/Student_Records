import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import Chatbot from './Chatbot'

// Which links each kind of user sees.
function linksFor(role, signedIn) {
  if (!signedIn) {
    return {
      main: [{ to: '/', label: 'Home' }, { to: '/about', label: 'About' }],
      auth: [
        { to: '/register', label: 'Register as Citizen' },
        { to: '/register-organization', label: 'Register Your Organization' },
        { to: '/login', label: 'Log in' },
      ],
    }
  }
  const main = [{ to: '/', label: 'Home' }]
  if (role === 'admin') {
    main.push(
      { to: '/admin/dashboard', label: 'Dashboard' },
      { to: '/admin/reports', label: 'Reports' },
      { to: '/admin/categories', label: 'Categories' },
      { to: '/admin/departments', label: 'Departments' },
      { to: '/admin/officers', label: 'Officers' },
      { to: '/admin/organization', label: 'Organization' },
    )
  } else if (role === 'officer') {
    main.push({ to: '/officer/assignments', label: 'My Assignments' })
  } else {
    main.push({ to: '/reports/new', label: 'Report an Issue' }, { to: '/reports', label: 'My Reports' })
  }
  return { main, auth: [] }
}

export default function Layout() {
  const { session, profile, signOut } = useAuth()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const links = linksFor(profile?.role, Boolean(session))
  const displayName = profile?.full_name || session?.user?.email || ''

  // Close the drawer whenever the page changes, and stop the page scrolling behind it.
  useEffect(() => setDrawerOpen(false), [location.pathname])
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [drawerOpen])
  useEffect(() => window.scrollTo(0, 0), [location.pathname])

  const handleSignOut = async () => {
    setDrawerOpen(false)
    await signOut()
    navigate('/')
  }

  return (
    <>
      <nav className="navbar">
        <div className="container">
          <Link to="/" className="brand">
            <img src="/images/logo.png" alt="" />
            CivicConnect Ghana
          </Link>

          <div className="nav-links">
            {links.main.map((l) => (
              <NavLink key={l.to} to={l.to} end>{l.label}</NavLink>
            ))}
            <span className="nav-spacer" />
            {session ? (
              <>
                <NavLink to="/account">Hello, {displayName}</NavLink>
                <button className="linklike" onClick={handleSignOut}>Log off</button>
              </>
            ) : (
              links.auth.map((l) => <NavLink key={l.to} to={l.to}>{l.label}</NavLink>)
            )}
          </div>

          <button className="hamburger" aria-label="Open menu" onClick={() => setDrawerOpen(true)}>☰</button>
        </div>
      </nav>

      {/* Mobile slide-out menu */}
      <div className={'drawer-overlay' + (drawerOpen ? ' open' : '')} onClick={() => setDrawerOpen(false)} />
      <aside className={'drawer' + (drawerOpen ? ' open' : '')}>
        <button className="drawer-close" aria-label="Close menu" onClick={() => setDrawerOpen(false)}>✕</button>
        <div className="drawer-brand">
          <img src="/images/logo.png" alt="" /> CivicConnect Ghana
        </div>
        {links.main.map((l) => (
          <NavLink key={l.to} to={l.to} end>{l.label}</NavLink>
        ))}
        <hr />
        {session ? (
          <>
            <NavLink to="/account">⚙️ Account Settings</NavLink>
            <button className="drawer-btn" onClick={handleSignOut}>🔒 Log off</button>
          </>
        ) : (
          links.auth.map((l) => <NavLink key={l.to} to={l.to}>{l.label}</NavLink>)
        )}
      </aside>

      <main>
        <Outlet />
      </main>

      <footer className="footer">
        <div className="container">
          <p>
            <Link to="/">Home</Link>
            <Link to="/about">About</Link>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/contact">Contact</Link>
          </p>
          <p>© {new Date().getFullYear()} CivicConnect Ghana. All rights reserved.</p>
        </div>
      </footer>

      <Chatbot />
    </>
  )
}
