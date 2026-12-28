import { Link } from 'react-router-dom'
import { Page } from '../components/ui.jsx'

export default function NotFound() {
  return <Page kicker="404" title="Page not found"><Link className="button primary" to="/">Go home</Link></Page>
}
