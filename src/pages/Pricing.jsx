import { Link } from 'react-router-dom'
import pricing from '../data/pricing.json'
import site from '../data/site.json'
import { allCourses, fee } from '../services/courses.js'
import { BulletList, Details, Page, TopicList } from '../components/ui.jsx'

export default function Pricing() {
  return (
    <Page id="pricing" kicker="COURSE PRICING" title="Free and paid learning" intro="Compare proposed course fees below. Mentor sessions and group training can be quoted separately. Confirm availability and refund terms before enrolling.">
      <div className="fee-table">
        <h3>Course fee overview</h3><p>Proposed fees in USD. Confirm availability and terms before enrollment.</p><p className="fine-print">Proposed fees · {site.settings.courseCurrency}</p>
        {allCourses.map(c => <div key={c.slug} className="fee-row"><span>{c.title}</span><strong>{fee(c)}</strong><Link className="text-button" to={`/courses/${c.slug}`}>View →</Link></div>)}
      </div>
      <div className="service-grid">{pricing.plans.map(p => (
        <article key={p.title} className="info-card">
          <span>{p.tag}</span><h3>{p.title}</h3><p>{p.text}</p>
          <Details className="card-details" title="Package inclusions"><TopicList topics={p.includes} /></Details>
          <p className="price">{p.price}</p>
          <Link className="button secondary" to={`/contact?interest=${encodeURIComponent(p.title)}`}>{p.cta}</Link>
        </article>
      ))}</div>
      <Details title="What to confirm before enrolling"><BulletList items={pricing.confirm} /></Details>
    </Page>
  )
}
