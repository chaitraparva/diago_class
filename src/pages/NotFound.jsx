import { Link } from 'react-router-dom'
import { Arrow, useTitle } from '../components/ui'

export default function NotFound() {
  useTitle('Page not found')
  return (
    <div className="wrap cta">
      <span className="kicker">Error 404</span>
      <h2>Off the <em>chart.</em></h2>
      <p className="muted" style={{ marginBottom: 32 }}>We couldn't find that page.</p>
      <Link to="/" className="btn btn-ink">Back home <Arrow /></Link>
    </div>
  )
}
