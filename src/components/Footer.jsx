import { Link } from 'react-router-dom'
import site from '../data/site.json'
import policies from '../data/policies.json'

export default function Footer() {
  return (
    <>
      <section className="social-section shell">
        <div className="kicker">STAY CONNECTED</div>
        <h3>Social channels</h3>
        <div className="social-links">
          {Object.entries(site.settings.socialLinks).map(([name, url]) => url
            ? <a key={name} href={url} target="_blank" rel="noopener noreferrer">{name}</a>
            : <span key={name}>{name} · Link pending</span>)}
        </div>
      </section>
      <footer className="shell footer">
        <div>
          <Link to="/" aria-label="Parva Academy home"><img className="footer-logo" src="/logo-full.png" alt="Parva Academy: learn, practice, trade, grow" width="230" /></Link>
          <span>© {new Date().getFullYear()} Parva Academy</span>
          <p>Educational content only. Market trading involves risk.</p>
        </div>
        <div className="footer-links">
          {[['Home', '/'], ['Courses', '/courses'], ['Services', '/services'], ['Markets', '/markets'], ['Resources', '/resources'], ['Pricing', '/pricing'], ['Student area', '/dashboard'], ['About', '/about'], ['Student voices', '/student-voices'], ['FAQ', '/faq'], ['Contact', '/contact']].map(([label, to]) => <Link key={to} to={to}>{label}</Link>)}
          {Object.entries(policies).map(([key, p]) => <Link key={key} to={`/legal/${key}`}>{p.title}</Link>)}
        </div>
      </footer>
    </>
  )
}
