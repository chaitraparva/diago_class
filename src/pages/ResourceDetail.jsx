import { Link, useParams } from 'react-router-dom'
import resources from '../data/resources.json'
import { downloadText } from '../services/download.js'
import { Page } from '../components/ui.jsx'
import NotFound from './NotFound.jsx'

const journal = 'LEARNING JOURNAL\n\nDate:\nInstrument:\nTimeframe:\nObservations:\nAssumptions:\nPossible risks:\nScenario and invalidation:\nWhat happened:\nLessons learned:\nNext question:\n'

export default function ResourceDetail() {
  const { slug } = useParams()
  const r = resources.items.find(x => x.slug === slug)
  if (!r) return <NotFound />
  return (
    <Page kicker={r.type.toUpperCase()} title={r.title} intro={r.summary}>
      {r.sections.map(([title, text]) => <div key={title}><h3 className="subheading">{title}</h3><p>{text}</p></div>)}
      {r.type === 'Template' && <button type="button" className="button primary" onClick={() => downloadText('learning-journal.txt', journal)}>Download journal →</button>}
      <p><Link className="text-button" to="/resources">← All resources</Link></p>
    </Page>
  )
}
