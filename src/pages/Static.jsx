import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import * as api from '../services/api'
import { useApp } from '../context/AppContext'
import { Arrow, SectionHead, useTitle } from '../components/ui'

export function About() {
  useTitle('About')
  return (
    <>
      <header className="phead stars"><div className="wrap">
        <div className="crumbs-f"><Link to="/">Home</Link> › <b>About</b></div>
        <span className="pill">About Diago</span>
        <h1 style={{ marginTop: 16 }}>Make the Markets <em>Understandable.</em></h1>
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
      <section className="sec-sm"><div className="wrap" style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link to="/leadership" className="btn btn-line">Meet the Leadership</Link><Link to="/testimonials" className="btn btn-line">Read Testimonials</Link></div></section>
      <section className="bigcta stars"><div className="wrap"><h2>Learn With <em>Us.</em></h2><p>Start with a free lesson from any course.</p><Link to="/courses" className="btn btn-ink">Explore Courses</Link></div></section>
    </>
  )
}

export function Contact() {
  useTitle('Contact')
  const [p] = useSearchParams(), { toast } = useApp(), c = api.getSiteContent().contact
  const [f, setF] = useState({ name: '', email: '', phone: '', topic: { advertise: 'Advertising & sponsorship', apply: '1-on-1 mentorship', careers: 'Careers' }[p.get('topic')] || 'Indian markets', message: '' }), [sent, setSent] = useState(false), [busy, setBusy] = useState(false)
  const b = k => ({ value: f[k], onChange: e => setF({ ...f, [k]: e.target.value }) })
  return (
    <>
      <header className="phead stars"><div className="wrap">
        <div className="crumbs-f"><Link to="/">Home</Link> › <b>{p.get('topic') === 'apply' ? 'Apply' : 'Contact'}</b></div>
        <span className="pill">{p.get('topic') === 'apply' ? 'Apply Now' : 'Contact'}</span>
        <h1 style={{ marginTop: 16 }}>{p.get('topic') === 'apply' ? <>Apply for <em>1-on-1 Mentorship.</em></> : <>Let's Find Your <em>Path.</em></>}</h1>
        <p>{p.get('topic') === 'apply' ? 'Tell us about your experience and goals. A mentor will review your application and get in touch. Limited spots each batch.' : 'Tell us what you want to learn, or ask about advertising and sponsorship on the site and the podcast.'}</p>
      </div></header>
      <div className="wrap co" style={{ paddingTop: 0 }}>
        {sent ? <div className="success" style={{ padding: '40px 0', textAlign: 'left' }}><div className="seal" style={{ margin: '0 0 24px' }}>✓</div><h1 style={{ fontSize: 56 }}>Thank <em>you.</em></h1><p className="muted">Your enquiry has been recorded. The team will get back to you.</p></div> :
          <form onSubmit={async e => { e.preventDefault(); setBusy(true); await api.submitEnquiry(f); setBusy(false); setSent(true); toast('Enquiry sent') }}>
            <div className="field"><label>Full name *</label><input required {...b('name')} /></div>
            <div className="field"><label>Email *</label><input type="email" required {...b('email')} /></div>
            <div className="field"><label>Mobile</label><input type="tel" {...b('phone')} /></div>
            <div className="field"><label>Interested in</label><select {...b('topic')}>{['Indian markets', 'International markets', 'Both', 'Live training', '1-on-1 mentorship', 'Advertising & sponsorship', 'Careers', 'Something else'].map(o => <option key={o}>{o}</option>)}</select></div>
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

export function Leadership() {
  useTitle('Leadership')
  const people = api.getSiteContent().leadership || []
  return (
    <>
      <header className="phead stars"><div className="wrap">
        <div className="crumbs-f"><Link to="/">Home</Link> › <Link to="/about">About</Link> › <b>Leadership</b></div>
        <span className="pill">Leadership</span>
        <h1 style={{ marginTop: 16 }}>The People <em>Behind Diago.</em></h1>
        <p>Profiles and photos will be added once confirmed by the academy.</p>
      </div></header>
      <section className="sec-sm"><div className="wrap">
        <div className="lead-grid">{people.map(m => (
          <div className="lcard rv" key={m.id}>
            <div className="ph" style={{ background: `linear-gradient(160deg, ${m.color}, #08100D)` }}>{m.name[0]}</div>
            <h4>{m.name}</h4><span>{m.role}</span><p>{m.bio}</p>
          </div>))}</div>
      </div></section>
      <section className="sec" style={{ paddingTop: 20 }}><div className="wrap">
        <div className="sh"><span className="pill">Faculty</span><h2>Our <em>Mentors</em></h2></div>
        <div className="lead-grid">{api.getMentorsSync().map(m => (
          <div className="lcard rv" key={m.id}>
            <div className="ph" style={{ background: `linear-gradient(160deg, ${m.color}, #08100D)` }}>{m.initial || m.name[0]}</div>
            <h4>{m.name}</h4><span>{m.role}</span><p>{m.bio}</p>
          </div>))}</div>
      </div></section>
    </>
  )
}

export function Testimonials() {
  useTitle('Testimonials')
  const t = api.getSiteContent().testimonials
  return (
    <>
      <header className="phead stars"><div className="wrap">
        <div className="crumbs-f"><Link to="/">Home</Link> › <Link to="/about">About</Link> › <b>Testimonials</b></div>
        <span className="pill">Testimonials</span>
        <h1 style={{ marginTop: 16 }}>What Our <em>Learners Say.</em></h1>
        <p>Sample quotes and videos, to be replaced with real learner stories once collected with their permission.</p>
      </div></header>
      <section className="sec-sm"><div className="wrap">
        <div className="tcards" style={{ marginBottom: 40 }}>{t.map((q, i) => (
          <div className="tcard rv" key={i}>
            <div className="big">{q.course}</div><div className="sub">Course completed</div>
            <div className="vid"><video src={`/media/videos/testimonial-${(i % 3) + 1}.mp4`} poster={`/media/posters/testimonial-${(i % 3) + 1}.jpg`} controls playsInline preload="none" /></div>
            <div className="who-l">Video to be replaced</div><div className="nm">{q.name}</div>
          </div>))}</div>
        <div className="tgrid-page">{[...t, ...t].map((q, i) => (
          <figure className="tquote rv" key={i}><blockquote>{q.quote}</blockquote>
            <cite><i>{q.name[0]}</i><div><b>{q.name}</b><span>{q.course}</span></div></cite></figure>))}</div>
        <div className="center" style={{ marginTop: 40 }}><Link to="/contact?topic=testimonial" className="btn btn-line">Share Your Story</Link></div>
      </div></section>
    </>
  )
}
