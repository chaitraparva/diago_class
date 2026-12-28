import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { allCourses } from '../services/courses.js'
import services from '../data/services.json'
import resources from '../data/resources.json'

const entries = [
  ...allCourses.map(c => ({ title: c.title, type: 'Course', to: `/courses/${c.slug}` })),
  ...resources.items.map(r => ({ title: r.title, type: 'Resource', to: `/resources/${r.slug}` })),
  ...services.map(s => ({ title: s.title, type: 'Service', to: `/services#${s.slug}` })),
  ...[['Market conditions', '/markets#conditions'], ['Course pricing', '/pricing'], ['Student dashboard', '/dashboard'], ['Student voices', '/student-voices'], ['FAQs', '/faq'], ['Contact', '/contact']].map(([title, to]) => ({ title, to, type: 'Page' }))
]

export default function SearchDialog({ onClose }) {
  const ref = useRef(null)
  const [query, setQuery] = useState('')
  useEffect(() => { if (!ref.current.open) ref.current.showModal() }, [])
  const q = query.trim().toLowerCase()
  const matches = q ? entries.filter(e => e.title.toLowerCase().includes(q)) : entries.slice(0, 5)

  return (
    <dialog id="dialog" ref={ref} onClose={onClose} onClick={e => e.target === ref.current && onClose()}>
      <div className="dialog-inner">
        <button type="button" className="close" aria-label="Close dialog" onClick={onClose}>×</button>
        <div className="kicker">PARVA ACADEMY</div>
        <h2>Search the academy</h2>
        <label className="search-label" htmlFor="academy-query">Course, service or resource</label>
        <input id="academy-query" type="search" autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Search courses and resources" />
        <div className="search-results">
          {matches.map(m => <Link key={m.to + m.title} className="search-result" to={m.to} onClick={onClose}><strong>{m.title}</strong><span>{m.type}</span></Link>)}
          {!matches.length && <p>No matching results.</p>}
        </div>
      </div>
    </dialog>
  )
}
