import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { useReveal } from './ui'

const TICKS = [['NIFTY 50', '+0.42%', 1], ['SENSEX', '+0.38%', 1], ['BANK NIFTY', '−0.21%', 0], ['USD/INR', '+0.05%', 1], ['GOLD', '+0.64%', 1], ['CRUDE', '−1.12%', 0], ['EUR/USD', '−0.08%', 0], ['S&P 500', '+0.27%', 1], ['NASDAQ', '+0.51%', 1], ['SILVER', '+0.33%', 1]]

export function Mark({ size = 30 }) {
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 30 30" aria-hidden="true">
      <circle cx="15" cy="15" r="14.25" fill="none" stroke="currentColor" strokeOpacity=".35" />
      <line x1="11" y1="7" x2="11" y2="23" stroke="#E08A7C" /><rect x="8.6" y="11" width="4.8" height="8" fill="#E08A7C" />
      <line x1="19" y1="5.5" x2="19" y2="21" stroke="#C8A96A" /><rect x="16.6" y="8.5" width="4.8" height="9" fill="#C8A96A" />
    </svg>
  )
}

function Ticker() {
  const items = [...TICKS, ...TICKS]
  return (
    <div className="ticker" aria-hidden="true">
      <div className="track">{items.map(([s, v, up], i) => <span key={i}><b>{s}</b><span className={up ? 'up' : 'dn'}>{up ? '▲' : '▼'} {v}</span></span>)}</div>
      <span className="note">Illustrative · not live data</span>
    </div>
  )
}

function Nav() {
  const { user } = useApp(), { pathname } = useLocation()
  const [solid, setSolid] = useState(false), [open, setOpen] = useState(false)
  const over = pathname === '/' // transparent nav over the hero on the home page
  useEffect(() => { const f = () => setSolid(window.scrollY > 60); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f) }, [])
  useEffect(() => { setOpen(false) }, [pathname])
  const links = [['/courses', 'Courses'], ['/live', 'Live'], ['/podcast', 'Podcast'], ['/about', 'About']]
  return (
    <>
      <header className={'nav ' + (over ? 'over' + (solid ? ' solid' : '') : 'light')}>
        <div className="wrap">
          <Link to="/" className="brand"><Mark /> Diago <i>ACADEMY</i></Link>
          <nav className="navlinks">{links.map(([to, l]) => <NavLink key={to} to={to}>{l}</NavLink>)}</nav>
          <div className="navright">
            {user ? <>
              <Link to="/dashboard" className="btn btn-line btn-sm hide-m">My learning</Link>
              <Link to="/dashboard" className="avatar" title={user.name}>{user.name[0].toUpperCase()}</Link>
            </> : <>
              <Link to="/login" className="btn btn-line btn-sm hide-m">Log in</Link>
              <Link to="/signup" className="btn btn-ink btn-sm">Join free</Link>
            </>}
            <button className="burger" onClick={() => setOpen(true)} aria-label="Open menu"><i /><i /></button>
          </div>
        </div>
      </header>
      <div className={'menu' + (open ? ' open' : '')} aria-hidden={!open}>
        <button className="close" onClick={() => setOpen(false)} aria-label="Close menu">×</button>
        <Link to="/">Home</Link>
        {links.map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}
        {user ? <Link to="/dashboard">My learning</Link> : <Link to="/login">Log in</Link>}
      </div>
    </>
  )
}

function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="giant">Diago<em>.</em></div>
        <div className="fgrid">
          <div>
            <p style={{ color: 'var(--bone)', fontFamily: 'var(--serif)', fontSize: 28, lineHeight: 1.15, maxWidth: 380 }}>Structured education in Indian and international financial markets.</p>
          </div>
          <div><h5>Learn</h5><ul><li><Link to="/courses">All courses</Link></li><li><Link to="/courses?type=bundle">Bundles</Link></li><li><Link to="/live">Live training</Link></li><li><Link to="/podcast">The Diago Podcast</Link></li></ul></div>
          <div><h5>Academy</h5><ul><li><Link to="/about">About</Link></li><li><Link to="/contact">Contact</Link></li><li><Link to="/contact?topic=advertise">Advertise with us</Link></li><li><Link to="/dashboard">My learning</Link></li></ul></div>
          <div><h5>Legal</h5><ul><li><Link to="/privacy">Privacy policy</Link></li><li><Link to="/terms">Terms of use</Link></li><li><Link to="/disclaimer">Risk disclaimer</Link></li><li><Link to="/admin/login">Staff login</Link></li></ul></div>
        </div>
        <div className="disc">
          <p><b style={{ color: 'var(--bone)', fontWeight: 500 }}>Educational disclaimer.</b> Content on this website is for general educational purposes only. It is not investment advice, a recommendation, a solicitation or a promise of returns. Financial markets involve risk, including possible loss of capital. Course outlines, schedules and fees shown are indicative and must be confirmed by Diago Academy.</p>
          <p style={{ textAlign: 'right' }}>© 2026 Diago Academy<br />All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

export default function Layout() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  useReveal()
  const bare = pathname.startsWith('/learn')
  return (
    <>
      <Ticker />
      <Nav />
      <main><Outlet /></main>
      {!bare && <Footer />}
    </>
  )
}
