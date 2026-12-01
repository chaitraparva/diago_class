import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import * as api from '../services/api'
import { useApp } from '../context/AppContext'
import { Arrow, SectionHead, useTitle } from '../components/ui'

export function About() {
  useTitle('About')
  return (
    <>
      <header className="phead"><div className="wrap">
        <span className="kicker"><b>About</b> · Diago Academy</span>
        <h1>Make the markets <em>understandable.</em></h1>
        <p>Diago Academy is a financial markets education initiative. We help learners build a clear understanding of Indian and international markets, from how exchanges work to analysis methods and risk awareness.</p>
      </div></header>
      <section className="sec" style={{ background: 'var(--paper)' }}>
        <div className="wrap">
          <p className="manifesto rv">Our aim is to make learning <em>accessible, practical and relevant</em> <span className="dim">for beginners and for people who want to strengthen what they already know.</span></p>
          <div className="pillars">
            {[['01', 'Clear pathways', 'Courses ordered from foundation to advanced.'], ['02', 'India & global', 'Equity, derivatives, forex, commodities and indices.'], ['03', 'Practical', 'Demonstrations on real charts and platforms.'], ['04', 'Risk-aware', 'Volatility, leverage and loss are taught upfront.']].map(([n, t, p]) =>
              <div key={n} className="rv"><b>{n}</b><h4>{t}</h4><p>{p}</p></div>)}
          </div>
        </div>
      </section>
      <section className="cta dark"><div className="wrap"><h2>Learn with <em>us.</em></h2><Link to="/courses" className="btn btn-gold">Explore courses <Arrow /></Link></div></section>
    </>
  )
}

export function Contact() {
  useTitle('Contact')
  const [p] = useSearchParams(), { toast } = useApp(), c = api.getSiteContent().contact
  const [f, setF] = useState({ name: '', email: '', phone: '', topic: p.get('topic') === 'advertise' ? 'Advertising & sponsorship' : 'Indian markets', message: '' }), [sent, setSent] = useState(false), [busy, setBusy] = useState(false)
  const b = k => ({ value: f[k], onChange: e => setF({ ...f, [k]: e.target.value }) })
  return (
    <>
      <header className="phead"><div className="wrap">
        <span className="kicker"><b>Contact</b></span>
        <h1>Let's find your <em>path.</em></h1>
        <p>Tell us what you want to learn, or ask about advertising and sponsorship on the site and the podcast.</p>
      </div></header>
      <div className="wrap co" style={{ paddingTop: 0 }}>
        {sent ? <div className="success" style={{ padding: '40px 0', textAlign: 'left' }}><div className="seal" style={{ margin: '0 0 24px' }}>✓</div><h1 style={{ fontSize: 56 }}>Thank <em>you.</em></h1><p className="muted">Your enquiry has been recorded. The team will get back to you.</p></div> :
          <form onSubmit={async e => { e.preventDefault(); setBusy(true); await api.submitEnquiry(f); setBusy(false); setSent(true); toast('Enquiry sent') }}>
            <div className="field"><label>Full name *</label><input required {...b('name')} /></div>
            <div className="field"><label>Email *</label><input type="email" required {...b('email')} /></div>
            <div className="field"><label>Mobile</label><input type="tel" {...b('phone')} /></div>
            <div className="field"><label>Interested in</label><select {...b('topic')}>{['Indian markets', 'International markets', 'Both', 'Live training', 'Advertising & sponsorship', 'Something else'].map(o => <option key={o}>{o}</option>)}</select></div>
            <div className="field"><label>Message</label><textarea {...b('message')} /></div>
            <button className="btn btn-ink" disabled={busy}>{busy ? 'Sending…' : <>Send enquiry <Arrow /></>}</button>
          </form>}
        <aside className="summary">
          <span className="kicker">Reach us</span>
          <div className="row2" style={{ marginTop: 14 }}><span>Email</span><span>{c.email}</span></div>
          <div className="row2"><span>Phone</span><span>{c.phone}</span></div>
          <div className="row2"><span>Office</span><span>{c.address}</span></div>
          <p className="muted" style={{ fontSize: 13.5, marginTop: 14 }}>Official contact details will be added once confirmed (src/data/site.json).</p>
        </aside>
      </div>
    </>
  )
}

const LEGAL = {
  privacy: ['Privacy policy', [['What we collect', 'Your name, email, optional mobile number, the courses you enrol in, your learning progress and saved episodes.'], ['How we use it', 'To run your account, deliver courses, send one-time codes and receipts, and improve the academy.'], ['Advertising', 'This site shows ads, which may use cookies to show relevant ads. You can manage ad personalisation in your Google account settings.'], ['Your choices', 'You can update your profile at any time, or contact us to delete your account.']]],
  terms: ['Terms of use', [['Education only', 'All content is educational and is not investment advice.'], ['Your account', 'Keep your login details private. One account per learner.'], ['Fees & refunds', 'Fees shown are indicative. Final fees, refunds and enrolment terms will be confirmed by Diago Academy.'], ['Content', 'Course videos and materials are for your personal use and may not be shared or redistributed.']]],
  disclaimer: ['Risk disclaimer', [['Markets involve risk', 'Trading and investing in financial markets involves risk, including possible loss of capital. Derivatives and leveraged products carry a high level of risk.'], ['No advice', 'Nothing on this site is a recommendation to buy or sell any security. Diago Academy does not provide trade calls or guaranteed returns.'], ['Past performance', 'Examples and case studies are for illustration. Past performance is not a guide to future results.']]],
}
export function Legal({ page }) {
  const [title, items] = LEGAL[page]; useTitle(title)
  return (
    <>
      <header className="phead"><div className="wrap"><span className="kicker"><b>Legal</b> · draft for review</span><h1>{title}</h1></div></header>
      <div className="wrap prose">{items.map(([h, t]) => <div key={h}><h2>{h}</h2><p>{t}</p></div>)}<p style={{ marginTop: 48, fontSize: 13 }}>This is a draft and must be reviewed before the site goes live.</p></div>
    </>
  )
}
