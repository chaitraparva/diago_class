import site from '../data/site.json'
import { Page } from '../components/ui.jsx'

export default function Faq() {
  return (
    <Page id="faq" kicker="COMMON QUESTIONS" title="Frequently asked questions">
      <div className="faq">{site.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
    </Page>
  )
}
