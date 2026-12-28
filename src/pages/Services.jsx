import { Link } from 'react-router-dom'
import services from '../data/services.json'
import { Details, Page, TopicList } from '../components/ui.jsx'

export default function Services() {
  return (
    <Page id="services" kicker="OUR SERVICES" title="Support beyond the classroom">
      <div className="service-grid">{services.map((s, i) => (
        <article key={s.slug} id={s.slug}>
          <span>0{i + 1}</span><h3>{s.title}</h3><p>{s.summary}</p>
          <Details className="card-details" title="What’s included"><TopicList topics={s.includes} idPrefix={s.slug} /></Details>
          <Link className="text-button" to={`/contact?interest=${encodeURIComponent(s.title)}`}>Enquire →</Link>
        </article>
      ))}</div>
    </Page>
  )
}
