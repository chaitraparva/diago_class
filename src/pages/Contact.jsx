import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import site from '../data/site.json'
import services from '../data/services.json'
import { allCourses } from '../services/courses.js'
import { downloadText } from '../services/download.js'
import { BulletList, Details, Page } from '../components/ui.jsx'

const base = ['Consultation', ...allCourses.map(c => c.title), ...services.map(s => s.title)]

export default function Contact() {
  const [params] = useSearchParams()
  const interest = params.get('interest') || 'Consultation'
  const options = base.includes(interest) ? base : [...base, interest]
  const [sent, setSent] = useState('')
  const s = site.settings
  const details = [['Email', s.businessEmail], ['Phone', s.phone], ['WhatsApp', s.whatsapp], ['Address', s.address], ['Business hours', s.openingHours]]

  function submit(event, kind) {
    event.preventDefault()
    const data = [...new FormData(event.currentTarget)].map(([k, v]) => `${k}: ${v}`).join('\n')
    downloadText(`parva-${kind}.txt`, `Parva Academy ${kind}\n\n${data}`)
    setSent(kind)
    event.currentTarget.reset()
  }

  return (
    <Page id="contact" kicker="CONTACT US" title="Find your learning path." intro="Prepare your details and download a copy of your request to share with your academy contact.">
      <div className="about-grid">
        <form className="info-card" onSubmit={e => submit(e, 'enquiry')} key={interest}>
          <h3>Consultation request</h3>
          <label>Your name<input name="Name" required maxLength="100" autoComplete="name" /></label>
          <label>Email address<input name="Email" type="email" required autoComplete="email" /></label>
          <label>Phone number (optional)<input name="Phone" type="tel" maxLength="40" autoComplete="tel" /></label>
          <label>Course or service of interest<select name="Interest" defaultValue={interest}>{options.map(o => <option key={o}>{o}</option>)}</select></label>
          <label>Preferred format<select name="Format">{['Not specified', 'Self-paced', 'Mentor guided', 'Group training'].map(o => <option key={o}>{o}</option>)}</select></label>
          <label>Message<textarea name="Message" rows="3" maxLength="1000" placeholder="Tell us about your learning goals" /></label>
          <button className="button primary" type="submit">Download request →</button>
          {sent === 'enquiry' && <p role="status">Your request has been downloaded. Share the file with your academy contact.</p>}
        </form>
        <div>
          <h3>Contact details</h3>
          <div className="contact-details">{details.map(([label, value]) => <p key={label}>{label} · {value || 'to be confirmed'}</p>)}</div>
          <form id="feedback" className="info-card" onSubmit={e => submit(e, 'feedback')}>
            <h3>Share your learning experience</h3>
            <label>Course<select name="Course">{allCourses.map(c => <option key={c.slug}>{c.title}</option>)}</select></label>
            <label>Your feedback<textarea name="Feedback" required maxLength="1500" rows="4" /></label>
            <button className="button secondary" type="submit">Download feedback →</button>
            {sent === 'feedback' && <p role="status">Your feedback file has been downloaded. Nothing is published automatically.</p>}
            <Details className="card-details" title="Review information"><BulletList items={site.reviewFields} /></Details>
          </form>
        </div>
      </div>
    </Page>
  )
}
