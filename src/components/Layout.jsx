import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import * as api from '../services/api'
import { useReveal } from './ui'

/** Diago logo mark: two candles inside a ring */
export function Mark({ size = 38 }) {
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <defs><linearGradient id="mk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#C9C4B3" /><stop offset="1" stopColor="#BA962C" /></linearGradient></defs>
      <circle cx="20" cy="20" r="18.5" fill="none" stroke="url(#mk)" strokeWidth="2" />
      <line x1="15" y1="10" x2="15" y2="30" stroke="#fff" strokeWidth="1.5" /><rect x="12" y="15" width="6" height="10" rx="1" fill="#fff" />
      <line x1="25" y1="8" x2="25" y2="27" stroke="#C9C4B3" strokeWidth="1.5" /><rect x="22" y="11" width="6" height="11" rx="1" fill="url(#mk)" />
    </svg>
  )
}
export function Brand({ to = '/' }) {
  return <Link to={to} className="brand"><Mark /><span className="wordmark">Diago<i>ACADEMY</i></span></Link>
}

const MENUS = [
  { label: 'About Us', match: ['/about', '/leadership', '/testimonials'], items: [['/about', 'About Diago', 'Our story and approach'], ['/leadership', 'Leadership', 'The team behind the academy'], ['/testimonials', 'Testimonials', 'What learners say']] },
  { label: 'Courses', match: ['/courses', '/live', '/podcast'], items: [['/courses', 'All courses', 'Recorded and live programmes'], ['/courses?type=bundle', 'Bundles', 'Save with a combined package'], ['/live', 'Live training', 'Upcoming sessions and cohorts'], ['/podcast', 'The Diago Podcast', 'Conversations with traders']] },
  { label: 'Blogs', match: ['/blog'], items: [['/blog', 'All articles', 'Guides and market basics'], ['/blog?category=Risk', 'Risk management', ''], ['/blog?category=Candlesticks', 'Candlesticks', '']] },
]

const CartIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6" /><circle cx="10" cy="20.5" r="1.2" /><circle cx="17" cy="20.5" r="1.2" /></svg>

function Nav() {
  const { user, version } = useApp(), { pathname } = useLocation()
  const [solid, setSolid] = useState(false), [open, setOpen] = useState(false)
  const over = pathname === '/'
  useEffect(() => { const f = () => setSolid(window.scrollY > 40); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f) }, [])
  useEffect(() => { setOpen(false) }, [pathname])
  const cartCount = api.getCart().length
  return (
    <>
      <header className={'nav ' + (over ? 'over' + (solid ? ' solid' : '') : 'light')}>
        <div className="wrap">
          <Brand />
          <nav className="navlinks">
            <NavLink to="/" end>Home</NavLink>
            {MENUS.map(m => (
              <div key={m.label} className={'dd' + (m.match.some(p => pathname.startsWith(p)) ? ' active' : '')}>
                <button type="button" aria-haspopup="true">{m.label}</button>
                <div className="dd-menu">{m.items.map(([to, l, s]) => <Link key={to} to={to}>{l}{s && <small>{s}</small>}</Link>)}</div>
              </div>))}
            <NavLink to="/careers">Careers</NavLink>
          </nav>
          <div className="navright">
            <Link to="/cart" className="icon-btn" aria-label={`Cart, ${cartCount} items`}><CartIcon />{cartCount > 0 && <span className="count">{cartCount}</span>}</Link>
            {user
              ? <Link to="/dashboard" className="avatar" title="My learning">{user.name[0].toUpperCase()}</Link>
              : <Link to="/login" className="nav-login hide-m">Login</Link>}
            <Link to="/admin/login" className="nav-lock" title="Admin login" aria-label="Admin login"><LockIcon /></Link>
            <button className="burger" onClick={() => setOpen(true)} aria-label="Open menu"><i /><i /></button>
          </div>
        </div>
      </header>
      <div className={'menu' + (open ? ' open' : '')} aria-hidden={!open}>
        <button className="close" onClick={() => setOpen(false)} aria-label="Close menu">×</button>
        <Link to="/">Home</Link>
        {MENUS.map(m => <div key={m.label}><div className="sub">{m.label}</div>{m.items.map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}</div>)}
        <div className="sub">More</div>
        <Link to="/careers">Careers</Link>
        <Link to="/cart">Cart{cartCount ? ` (${cartCount})` : ''}</Link>
        {user ? <Link to="/dashboard">My learning</Link> : <Link to="/login">Login</Link>}
      </div>
    </>
  )
}

function LockIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2" /><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" /></svg>
}

function Footer() {
  const { toast } = useApp(), [em, setEm] = useState('')
  const sub = e => { e.preventDefault(); try { const l = JSON.parse(localStorage.getItem('diago_newsletter') || '[]'); localStorage.setItem('diago_newsletter', JSON.stringify([...new Set([...l, em])])) } catch {} setEm(''); toast('Subscribed — thank you!') }
  const col = (title, links) => <div><h5>{title}</h5><ul>{links.map(([to, l]) => <li key={to}><Link to={to}>{l}</Link></li>)}</ul></div>
  return (
    <footer>
      <div className="wrap">
        <div className="fnews">
          <div><h4>Stay ahead of the <em>markets.</em></h4><p>One short email a week: new lessons, live sessions and podcast episodes.</p></div>
          <form onSubmit={sub}><input type="email" required placeholder="Enter your email" value={em} onChange={e => setEm(e.target.value)} aria-label="Email" /><button className="btn btn-gold">Subscribe</button></form>
        </div>
        <div className="fgrid">
          <div>
            <Brand />
            <p style={{ fontSize: 14, marginTop: 18, maxWidth: 260 }}>Structured education in Indian and international financial markets.</p>
            <div className="socials">{[['f', 'Facebook'], ['ig', 'Instagram'], ['in', 'LinkedIn'], ['▶', 'YouTube'], ['X', 'X']].map(([s, n]) => <a key={n} href="#" aria-label={n} onClick={e => e.preventDefault()} title={`${n} (link to be added)`}>{s}</a>)}</div>
          </div>
          {col('About', [['/about', 'About Diago'], ['/leadership', 'Leadership'], ['/testimonials', 'Testimonials'], ['/contact', 'Contact']])}
          {col('Products', [['/courses', 'All courses'], ['/courses?type=bundle', 'Bundles'], ['/live', 'Live training'], ['/contact?topic=apply', '1-on-1 Mentorship'], ['/podcast', 'Podcast']])}
          {col('Join Us?', [['/careers', 'Careers'], ['/contact?topic=advertise', 'Advertise with us'], ['/blog', 'Blogs']])}
          {col('Terms & Policy', [['/terms', 'Terms of use'], ['/privacy', 'Privacy policy'], ['/disclaimer', 'Risk disclaimer']])}
        </div>
        <div className="disc">
          <p><b style={{ color: 'var(--bone)', fontWeight: 600 }}>Educational disclaimer.</b> Content on this website is for general educational purposes only. It is not investment advice, a recommendation, a solicitation or a promise of returns. Financial markets involve risk, including possible loss of capital. Course outlines, schedules and fees shown are indicative and must be confirmed by Diago Academy.</p>
          <p style={{ textAlign: 'right' }}>© 2026 Diago Academy<br />All rights reserved.</p>
        </div>
      </div>
      <div className="fword" aria-hidden="true">DIAGO</div>
    </footer>
  )
}

/** Floating chat bubble with quick links and a short message form */
function Chat() {
  const [open, setOpen] = useState(false), [step, setStep] = useState('menu'), [f, setF] = useState({ name: '', email: '', message: '' })
  const { toast } = useApp(), nav = useNavigate(), { pathname } = useLocation()
  useEffect(() => { setOpen(false) }, [pathname])
  const send = async e => { e.preventDefault(); await api.submitEnquiry({ ...f, topic: 'Chat' }); setStep('sent'); toast('Message sent') }
  return (
    <>
      {open && (
        <div className="chat-panel" role="dialog" aria-label="Chat with Diago Academy">
          <div className="hd"><b>Hi there 👋</b><span>We usually reply within a few hours.</span></div>
          <div className="bd">
            {step === 'menu' && <>
              <div className="bubble">How can we help you today?</div>
              <div className="opts">
                <button onClick={() => nav('/courses')}>Help me choose a course</button>
                <button onClick={() => nav('/live')}>When is the next live session?</button>
                <button onClick={() => nav('/contact?topic=apply')}>Apply for 1-on-1 mentorship</button>
                <button onClick={() => setStep('form')}>Send us a message</button>
              </div>
            </>}
            {step === 'form' && <form onSubmit={send}>
              <input required placeholder="Your name" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} />
              <input required type="email" placeholder="Email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} />
              <textarea required rows="3" placeholder="Your message" value={f.message} onChange={e => setF({ ...f, message: e.target.value })} />
              <button className="btn btn-ink btn-block btn-sm">Send</button>
            </form>}
            {step === 'sent' && <div className="bubble">Thanks! Your message has reached the team. We'll reply by email.</div>}
          </div>
        </div>)}
      <button className="chat-fab" onClick={() => { setOpen(!open); setStep('menu') }} aria-label={open ? 'Close chat' : 'Open chat'}>
        {open ? <span style={{ fontSize: 22 }}>×</span>
          : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" /></svg>}
      </button>
    </>
  )
}

export default function Layout() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  useReveal()
  const bare = pathname.startsWith('/learn')
  useEffect(() => {
    const bar = document.querySelector('.sprog'); if (!bar) return
    const f = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%' }
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f)
  }, [pathname])
  return (
    <>
      <div className="sprog" aria-hidden="true" />
      <Nav />
      <main><Outlet /></main>
      {!bare && <Footer />}
      {!bare && <Link to="/contact?topic=apply" className="apply-tab">Apply Now</Link>}
      <Chat />
    </>
  )
}
