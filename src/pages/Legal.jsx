import { useParams } from 'react-router-dom'
import policies from '../data/policies.json'
import { Page } from '../components/ui.jsx'
import NotFound from './NotFound.jsx'

export default function Legal() {
  const policy = policies[useParams().key]
  if (!policy) return <NotFound />
  return (
    <Page kicker="PARVA ACADEMY" title={policy.title}>
      {policy.sections.map(([title, text]) => <div key={title}><h3 className="subheading">{title}</h3><p>{text}</p></div>)}
    </Page>
  )
}
