import { Link } from 'react-router-dom'
import site from '../data/site.json'
import { BulletList, Page } from '../components/ui.jsx'

export default function StudentVoices() {
  return (
    <Page id="voices" kicker="STUDENT VOICES" title="Student voices" intro="Share your learning experience. What helped you understand a difficult concept? What could we improve?">
      <p>Genuine student feedback can help future learners choose a course.</p>
      <h3 className="subheading">Review information</h3>
      <BulletList items={site.reviewFields} />
      <p className="fine-print">Genuine reviews are published only with permission. Feedback is currently prepared as a download.</p>
      <p><Link className="button primary" to="/contact#feedback">Share your feedback →</Link></p>
    </Page>
  )
}
