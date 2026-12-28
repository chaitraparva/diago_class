import { Link } from 'react-router-dom'

export default function ContactBanner() {
  return (
    <section className="section shell">
      <div className="contact-banner">
        <div><div className="kicker">CONTACT US</div><h2>Find your learning path.</h2><p>Ask about courses, schedules, pricing or mentor availability.</p></div>
        <Link className="button primary" to="/contact">Prepare an enquiry →</Link>
      </div>
    </section>
  )
}
