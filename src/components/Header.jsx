import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { allCourses, isFree } from '../services/courses.js'
import services from '../data/services.json'
import resources from '../data/resources.json'
import Brand from './Brand.jsx'
import SearchDialog from './SearchDialog.jsx'

const menu = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about', links: [['Our mission and vision', '/about'], ['Founder and mentor', '/about#founder'], ['Our values', '/about#values'], ['Why choose Parva', '/about#why']] },
  { label: 'Courses', to: '/courses', links: allCourses.map(c => [`${c.title} · ${isFree(c) ? 'Free' : 'Paid'}`, `/courses/${c.slug}`, c.syllabus.map((t, i) => [t.title, `/courses/${c.slug}#topic-${i + 1}`])]) },
  { label: 'Services', to: '/services', links: services.map(s => [s.title, `/services#${s.slug}`, s.includes.map((t, i) => [t.title, `/services#${s.slug}-${i + 1}`])]) },
  { label: 'Markets', to: '/markets', links: [['Market overview', '/markets'], ['Market conditions', '/markets#conditions'], ['Market insights', '/markets#insights']] },
  { label: 'Resources', to: '/resources', links: [...resources.items.map(r => [r.title, `/resources/${r.slug}`]), ['Market glossary', '/resources#glossary']] },
  { label: 'More', to: '/pricing', links: [['Pricing', '/pricing'], ['Student dashboard', '/dashboard'], ['Student voices', '/student-voices'], ['FAQs', '/faq']] },
  { label: 'Contact', to: '/contact', links: [['Contact details', '/contact'], ['Course enquiries', '/contact?interest=Market Fundamentals'], ['Book a consultation', '/contact?interest=Consultation']] }
]

export default function Header() {
  const { user, logOut } = useAuth()
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState('')
  const [searching, setSearching] = useState(false)
  const [theme, setTheme] = useState(() => { try { return localStorage.getItem('parva-theme') || 'dark' } catch { return 'dark' } })
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('parva-theme', theme) } catch { /* storage blocked */ }
  }, [theme])

  useEffect(() => { setOpen(false); setExpanded(''); setSearching(false) }, [location.key])

  useEffect(() => {
    const close = e => { if (e.type === 'keydown' ? e.key === 'Escape' : !e.target.closest('.nav-group')) setExpanded('') }
    document.addEventListener('click', close)
    document.addEventListener('keydown', close)
    return () => { document.removeEventListener('click', close); document.removeEventListener('keydown', close) }
  }, [])

  return (
    <header className="site-header">
      <div className="utility-bar">
        <div className="utility-inner shell">
          <span className="utility-identity"><span className="utility-dot" /> Parva Academy <span className="utility-tag"><span className="utility-divider">|</span> Trading education</span></span>
          <div className="utility-links">
            <Link className="utility-optional" to="/courses?type=free">Free courses</Link>
            <Link className="utility-optional" to="/contact">Contact academy</Link>
            {user ? (
              <>
                <Link to="/dashboard">My courses</Link>
                <button type="button" className="account-button" onClick={async () => { await logOut(); navigate('/') }}>Log out</button>
              </>
            ) : (
              <>
                <Link className="account-button" to="/login">Log in</Link>
                <Link className="account-button solid" to="/signup">Sign up</Link>
              </>
            )}
            <button type="button" id="academy-search" aria-label="Search academy" onClick={() => setSearching(true)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
            </button>
            <button type="button" id="theme-toggle" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? '☼' : '☾'}</button>
          </div>
        </div>
      </div>
      <div className="nav-wrap shell">
        <Brand />
        <button type="button" className="menu-toggle" aria-label="Open navigation" aria-expanded={open} onClick={() => setOpen(!open)}>☰</button>
        <nav className={'main-nav' + (open ? ' open' : '')} aria-label="Main navigation">
          {menu.map(item => item.links ? (
            <div key={item.label} className={'nav-group' + (expanded === item.label ? ' expanded' : '')}>
              <NavLink to={item.to}>{item.label}</NavLink>
              <button type="button" className="nav-expand" aria-label={`Show ${item.label} menu`} aria-expanded={expanded === item.label} onClick={() => setExpanded(expanded === item.label ? '' : item.label)}><span aria-hidden="true">⌄</span></button>
              <div className="nav-panel" aria-label={`${item.label} links`}>
                <div className="nav-panel-heading">{item.label}</div>
                {item.links.map(([title, to, topics]) => topics && item.label !== 'Courses' ? (
                  <details key={title} className="nav-subgroup">
                    <summary>{title}</summary>
                    <div className="nav-subtopics">
                      <Link to={to} onClick={() => setExpanded('')}>Overview</Link>
                      {topics.map(([name, link]) => <Link key={name} to={link} onClick={() => setExpanded('')}>{name}</Link>)}
                    </div>
                  </details>
                ) : <Link key={title} to={to} onClick={() => setExpanded('')}>{title}</Link>)}
              </div>
            </div>
          ) : <NavLink key={item.label} to={item.to} end>{item.label}</NavLink>)}
        </nav>
        <Link className="button nav-cta" to={user ? '/dashboard' : '/signup'}>{user ? 'My learning' : 'Start learning'} <span aria-hidden="true">↗</span></Link>
      </div>
      {searching && <SearchDialog onClose={() => setSearching(false)} />}
    </header>
  )
}
