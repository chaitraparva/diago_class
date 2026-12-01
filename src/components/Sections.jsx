import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import * as api from '../services/api'
import { P, V, TESTI, TEAM, img } from '../data/media'
import { Arrow, CourseCard } from './ui'

/* Full-screen video modal */
export function VideoModal({ v, onClose }) {
  useEffect(() => { const k = e => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [onClose])
  if (!v) return null
  return (
    <div className="video-modal" onClick={onClose}>
      <div className="vm-box" onClick={e => e.stopPropagation()}>
        <button className="vm-x" onClick={onClose} aria-label="Close">✕</button>
        <video src={v.src} poster={v.poster} controls autoPlay playsInline />
        {v.title && <div className="vm-cap">{v.title}</div>}
      </div>
    </div>
  )
}

/* Background video that only loads when on screen */
export function BgVideo({ v, className = 'bgv' }) {
  const ref = useRef(), [on, setOn] = useState(false)
  useEffect(() => { const io = new IntersectionObserver(([e]) => e.isIntersecting && setOn(true), { rootMargin: '200px' }); ref.current && io.observe(ref.current); return () => io.disconnect() }, [])
  return <video ref={ref} className={className} src={on ? v.src : undefined} poster={v.poster} autoPlay muted loop playsInline preload="none" />
}

/* Page hero (Figma: breadcrumb · centred headline · sub · CTA, photo / video behind) */
export function PageHero({ crumbs = [], pill, title, sub, cta, video, photo, children, compact }) {
  return (
    <header className={'phero' + (compact ? ' compact' : '')}>
      {video ? <BgVideo v={video} className="phero-bg" /> : photo ? <img className="phero-bg" src={img(photo, 1800)} alt="" /> : null}
      <div className="phero-shade" />
      <div className="wrap phero-in">
        {crumbs.length > 0 && <div className="crumbs-f">{crumbs.map(([to, l], i) => <span key={l}>{to ? <Link to={to}>{l}</Link> : <b>{l}</b>}{i < crumbs.length - 1 && ' › '}</span>)}</div>}
        {pill && <span className="pill">{pill}</span>}
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
        {cta}
        {children}
      </div>
    </header>
  )
}

export function SecHead({ pill, children, sub, left }) {
  return <div className={'sh' + (left ? ' left' : '')}>{pill && <span className="pill">{pill}</span>}<h2>{children}</h2>{sub && <p className="muted">{sub}</p>}</div>
}

/* Figma: "Three Operators. Three Real Stories" — portrait video cards */
export function VideoTestimonials({ items = TESTI, pill = 'Testimonials', title = <>Three Learners. <em>Three Real Stories.</em></> }) {
  const [v, setV] = useState(null)
  return (
    <section className="sec vtest">
      <div className="wrap">
        <SecHead pill={pill}>{title}</SecHead>
        <div className="vt-grid">
          {items.map((t, i) => (
            <article className="vt-card rv" key={i} style={{ transitionDelay: i * 90 + 'ms' }}>
              <div className="vt-top"><b>{t.head}</b><span>{t.sub}</span></div>
              <button className="vt-media" onClick={() => setV({ ...t.video, title: `${t.name} · ${t.course}` })} aria-label={'Play story from ' + t.name}>
                <img src={img(t.photo, 600, 760)} alt={t.name} loading="lazy" />
                <span className="vt-play"><i /></span>
              </button>
              <div className="vt-who"><span>{t.role}</span><b>{t.name}</b></div>
              <p className="vt-q">“{t.quote}”</p>
            </article>))}
        </div>
        <p className="center muted" style={{ fontSize: 12.5, marginTop: 22 }}>Sample stories with stock footage, to be replaced with real learner videos shared with permission.</p>
      </div>
      <VideoModal v={v} onClose={() => setV(null)} />
    </section>
  )
}

/* Figma: "Numbers Substantiated" — 3 big stats on a starfield/video */
export function StatsBand({ items = [['9', 'Structured courses'], ['62+', 'Video lessons'], ['6', 'Markets covered']], pill = 'Facts & Figures', title = <>Numbers <em>That Matter.</em></> }) {
  return (
    <section className="sec-sm">
      <div className="wrap">
        <SecHead pill={pill}>{title}</SecHead>
        <div className="sband rv">
          <BgVideo v={V.floating} className="sband-bg" />
          {items.map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}
        </div>
      </div>
    </section>
  )
}

/* Figma: "Three Formats. Pick Yours." pricing */
export function FormatsPricing() {
  const plans = [
    { name: 'Recorded Courses', tag: 'Learn by watching', price: '₹1,999', per: 'per course, from', pts: ['Lifetime access to lessons', 'Chart examples & worksheets', 'First lesson free', 'Certificate of completion'], to: '/courses?type=recorded', photo: P.headphones },
    { name: 'Live Training', tag: 'Learn with mentors', price: '₹5,999', per: 'per cohort, from', pts: ['Live sessions with educators', 'Ask questions in real time', 'Recordings after each class', 'Practice on real charts'], to: '/live', photo: P.lecture, feat: true },
    { name: '1-on-1 Mentorship', tag: 'Learn with a guide', price: '₹24,999', per: 'per programme', pts: ['Personal learning plan', 'Weekly review calls', 'Trading-journal feedback', 'Limited seats each batch'], to: '/contact?topic=apply', photo: P.twoColleagues },
  ]
  return (
    <section className="sec">
      <div className="wrap">
        <SecHead pill="Learning Plans">Three Formats. <em>Pick Yours.</em></SecHead>
        <div className="fp-grid">
          {plans.map((p, i) => (
            <div className={'fp-card rv' + (p.feat ? ' feat' : '')} key={p.name} style={{ transitionDelay: i * 90 + 'ms' }}>
              <div className="fp-ph"><img src={img(p.photo, 700, 360)} alt="" loading="lazy" />{p.feat && <span className="fp-badge">Most popular</span>}</div>
              <div className="fp-bd">
                <h4>{p.name}</h4>
                <div className="fp-price"><b>{p.price}</b><span>{p.per}</span></div>
                <span className="fp-tag">{p.tag}</span>
                <ul>{p.pts.map(x => <li key={x}>{x}</li>)}</ul>
                <Link to={p.to} className={'btn btn-block ' + (p.feat ? 'btn-gold' : 'btn-line')}>Select Option <Arrow /></Link>
              </div>
            </div>))}
        </div>
        <p className="center muted" style={{ fontSize: 12.5, marginTop: 18 }}>Indicative fees, to be confirmed by Diago Academy.</p>
      </div>
    </section>
  )
}

/* Figma: "Three Things No Other … Does This Way" — accordion + photo */
const THINGS = [
  ['Risk-First, Not Tip-Driven', 'Every course starts with protecting capital: position sizing, stop-losses and how much you can afford to lose. We never give buy/sell calls — we teach you to make your own decisions.', P.stylusChart],
  ['Taught on Real Charts', 'Concepts are shown on real NSE, BSE, forex and commodity charts, not just slides. You replay the market bar by bar and see how prices actually behave.', P.traderScreens],
  ['Educators Who Trade', 'Our mentors trade the markets they teach and walk you through their own process, including the losing trades and what they learned from them.', P.presenter],
]
export function ThreeThings({ title = <>Three Things We Do <em>Differently.</em></> }) {
  const [o, setO] = useState(0)
  return (
    <section className="sec">
      <div className="wrap">
        <SecHead pill="What We Do">{title}</SecHead>
        <div className="tt">
          <div className="tt-list">
            {THINGS.map(([h, p], i) => (
              <div className={'tt-item' + (o === i ? ' on' : '')} key={h}>
                <button onClick={() => setO(i)}><span>{h}</span><i>↗</i></button>
                <div className="tt-body"><p>{p}</p></div>
              </div>))}
          </div>
          <div className="tt-photo">{THINGS.map(([h, , ph], i) => <img key={h} src={img(ph, 1000, 700)} alt="" className={o === i ? 'on' : ''} loading="lazy" />)}</div>
        </div>
      </div>
    </section>
  )
}

/* Figma: "Connect With Us To Stay Updated" — photo/video mosaic */
export function ConnectGallery() {
  const tiles = [[P.presentation], [P.huddle], [null, V.analyst], [P.lectureHall], [P.teamLaptop], [null, V.womanTablet], [P.womenLaptop], [P.teamCelebrate]]
  return (
    <section className="sec">
      <div className="wrap">
        <SecHead pill="Social">Connect With Us <em>To Stay Updated.</em></SecHead>
        <div className="cg">
          {tiles.map(([ph, v], i) => (
            <a key={i} href="#" onClick={e => e.preventDefault()} className={'cg-t rv' + (i === 0 || i === 5 ? ' wide' : '')} style={{ transitionDelay: i * 60 + 'ms' }}>
              {v ? <BgVideo v={v} className="cg-m" /> : <img className="cg-m" src={img(ph, 700, 520)} alt="" loading="lazy" />}
              <span className="cg-ov">{['Live class highlights', 'Learner meet-up', 'Market replay', 'Workshop day', 'Study group', 'Mentor tips', 'Q&A session', 'Batch celebration'][i]}</span>
            </a>))}
        </div>
        <div className="cg-soc">{[['Instagram', 'ig'], ['YouTube', '▶'], ['LinkedIn', 'in'], ['Facebook', 'f'], ['X', 'X']].map(([n, s]) => <a key={n} href="#" onClick={e => e.preventDefault()} title={n + ' (link to be added)'}><i>{s}</i>{n}</a>)}</div>
      </div>
    </section>
  )
}

/* Figma: "Generate your first … in 90 days" CTA band */
export function CtaBand({ title = <>Build Your First Trading Plan —<br /><em>in 90 Days.</em></>, sub = 'Apply for 1-on-1 mentorship and learn with a guide who reviews your plan and journal every week. Limited spots each batch.', btn = 'Apply for 1-on-1 Mentorship', to = '/contact?topic=apply' }) {
  return (
    <section className="bigcta stars">
      <BgVideo v={V.goldParticles} />
      <div className="wrap"><h2>{title}</h2><p>{sub}</p><Link to={to} className="btn btn-gold">{btn} <Arrow /></Link></div>
    </section>
  )
}

export function OtherCourses({ exclude, title = <>Our Other <em>Courses</em></> }) {
  const [l, setL] = useState([])
  useEffect(() => { api.getCourses().then(x => setL(x.filter(c => c.id !== exclude).slice(0, 3))) }, [exclude])
  return (
    <section className="sec" style={{ paddingTop: 40 }}>
      <div className="wrap">
        <SecHead pill="Other Courses">{title}</SecHead>
        <div className="cgrid">{l.map((o, i) => <CourseCard key={o.id} c={o} i={i} />)}</div>
      </div>
    </section>
  )
}

/* Figma (About): "The Team Behind …" */
export function TeamGrid({ people = TEAM }) {
  return (
    <div className="team">
      {people.map((m, i) => (
        <div className="tm rv" key={i} style={{ transitionDelay: (i % 3) * 80 + 'ms' }}>
          <img src={img(m.photo, 600, 700)} alt="" loading="lazy" />
          <div className="tm-in"><b>{m.name}</b><span>{m.role}</span></div>
        </div>))}
    </div>
  )
}
