import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import * as api from '../services/api'
import { useApp } from '../context/AppContext'
import { Loader, useTitle } from '../components/ui'

export default function Careers() {
  useTitle('Careers')
  const [jobs, setJobs] = useState(null)
  useEffect(() => { api.getCareers().then(setJobs) }, [])
  return (
    <>
      <header className="phead stars"><div className="wrap">
        <div className="crumbs-f"><Link to="/">Home</Link> › <b>Careers</b></div>
        <span className="pill">Join Us</span>
        <h1 style={{ marginTop: 16 }}>Help People <em>Understand Markets.</em></h1>
        <p>We're building a financial markets academy for learners across India. If you love teaching, content or technology, we'd like to hear from you.</p>
      </div></header>
      <section className="sec-sm"><div className="wrap">
        <div className="vals">
          {[['01', 'Learner first', 'Every decision starts with what helps a learner understand.'], ['02', 'Honest by default', 'We teach risk openly and never promise returns.'], ['03', 'Small team, real ownership', 'You will see your work go live and make a difference.']].map(([n, t, p]) =>
            <div key={n} className="rv"><b>{n}</b><h4>{t}</h4><p>{p}</p></div>)}
        </div>
      </div></section>
      <section className="sec" style={{ paddingTop: 20 }}><div className="wrap">
        <div className="sh"><span className="pill">Open Roles</span><h2>Current <em>Openings</em></h2><p>Sample openings until the team confirms its hiring plan.</p></div>
        {!jobs ? <Loader /> : <div className="jobs">{jobs.map(j => <Job key={j.id} j={j} />)}</div>}
        <p className="center muted" style={{ marginTop: 28, fontSize: 14 }}>Don't see your role? <Link to="/contact?topic=careers" className="link">Send us a general application</Link></p>
      </div></section>
    </>
  )
}

function Job({ j }) {
  const { toast } = useApp()
  const [f, setF] = useState({ name: '', email: '', phone: '', link: '', message: '' }), [sent, setSent] = useState(false), [busy, setBusy] = useState(false)
  const b = k => ({ value: f[k], onChange: e => setF({ ...f, [k]: e.target.value }) })
  const submit = async e => { e.preventDefault(); setBusy(true); await api.submitEnquiry({ ...f, topic: 'Careers: ' + j.title, message: `${f.message}\nProfile: ${f.link}` }); setBusy(false); setSent(true); toast('Application sent') }
  return (
    <details className="job rv">
      <summary><div><h4>{j.title}</h4><div className="m">{j.team} · {j.location}</div></div><span className="tg">{j.type}</span><span className="ar">+</span></summary>
      <div className="bd">
        <p>{j.summary}</p>
        <ul>{j.points.map(p => <li key={p}>{p}</li>)}</ul>
        {sent ? <div className="demo">Thanks, {f.name.split(' ')[0]}. Your application has been received.</div> :
          <form className="apply-form" onSubmit={submit}>
            <div className="field"><label>Full name *</label><input required {...b('name')} /></div>
            <div className="field"><label>Email *</label><input type="email" required {...b('email')} /></div>
            <div className="field"><label>Mobile</label><input type="tel" {...b('phone')} /></div>
            <div className="field"><label>LinkedIn / portfolio / CV link</label><input {...b('link')} /></div>
            <div className="field wide"><label>Why this role?</label><textarea {...b('message')} /></div>
            <div className="wide"><button className="btn btn-ink" disabled={busy}>{busy ? 'Sending…' : 'Apply for this Role'}</button></div>
          </form>}
      </div>
    </details>
  )
}
