import { Link } from 'react-router-dom'
import resources from '../data/resources.json'
import { BulletList, Details, Page, TopicList } from '../components/ui.jsx'

export default function Resources() {
  return (
    <Page id="resources" kicker="LEARNING LIBRARY" title="Trading resources" intro="Read practical guides, review key terms and use a journal to organize your learning.">
      <div className="service-grid">{resources.items.map(r => <article key={r.slug}><span>{r.type.toUpperCase()}</span><h3>{r.title}</h3><p>{r.summary}</p><Link className="text-button" to={`/resources/${r.slug}`}>Open resource →</Link></article>)}</div>
      <div className="library-details">
        <h3 className="subheading" id="glossary">Market glossary</h3>
        <dl className="glossary">{resources.glossary.map(([term, meaning]) => <div key={term}><dt>{term}</dt><dd>{meaning}</dd></div>)}</dl>
        {resources.guides.map(g => <Details key={g.title} title={`${g.title} · Topics`}><TopicList topics={g.topics} /></Details>)}
        <Details title="Trading journal fields"><BulletList items={resources.journalFields} /></Details>
        <Details title="Video learning library · Planned topics"><BulletList items={resources.videoTopics} /><p className="fine-print">Recordings can be added when available.</p></Details>
      </div>
    </Page>
  )
}
