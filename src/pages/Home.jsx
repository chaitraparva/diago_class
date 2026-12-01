import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import * as api from '../services/api'
import { CourseCard, EpisodeCard, Scroller, SectionHead, Arrow, inr, fmtTime, useTitle } from '../components/ui'
import { AdSlot } from '../components/Ads'

export default function Home() {
  useTitle()
  const [courses, setCourses] = useState([]), [bundles, setBundles] = useState([]), [seasons, setSeasons] = useState([]), [live, setLive] = useState([]), [mentors, setMentors] = useState([])
  useEffect(() => {
    api.getCourses().then(setCourses); api.getBundles().then(setBundles); api.getSeasons().then(setSeasons)
    api.getLiveSessions().then(l => setLive(l.filter(s => s.seatsLeft > 0).slice(0, 4))); api.getMentors().then(setMentors)
  }, [])
  const site = api.getSiteContent()
  const featured = courses.filter(c => ['stock-market-foundations', 'candlestick-trading-mastery', 'technical-analysis-pro'].includes(c.id))
  const eps = seasons.flatMap(s => s.episodes)

  return (
    <>
      {/* ═══ HERO ═══ */}
      <section className="hero dark">
        <video className="bg" src="/media/videos/hero-loop.mp4" autoPlay muted loop playsInline poster="/media/posters/hero-loop.jpg" />
        <div className="veil" />
        <span className="scroll">Scroll to explore</span>
        <div className="wrap">
          <span className="kicker"><b>Financial markets education</b> · India &amp; global</span>
          <h1><span className="ln"><span>The art of</span></span><span className="ln"><span><em>reading markets.</em></span></span></h1>
          <div className="hero-foot">
            <p>Structured courses, live sessions with market educators and honest conversations with traders, for Indian and international markets.</p>
            <div className="hero-stats">
              <div><b>{courses.length || 9}</b>Courses</div>
              <div><b>{eps.length || 11}</b>Episodes</div>
              <div><b>3</b>Ways to learn</div>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/signup" className="btn btn-gold">Begin free <Arrow /></Link>
              <Link to="/courses" className="btn btn-line">Courses</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ THREE WAYS ═══ */}
      <section className="sec">
        <div className="wrap">
          <SectionHead num="§ 01 — Formats" title={<>Three ways <em>to learn.</em></>} text="Learn at your own pace, learn alongside a mentor, or learn from the people who trade every day." />
          <div className="ways rv">
            {[['I', 'Live training', 'Scheduled batches with a mentor. Ask questions in real time and follow the market as it moves.', '/live', 'View the schedule'],
              ['II', 'Recorded courses', 'Short, focused video lessons you can watch any time. Buy one course or save with a bundle.', '/courses', 'Browse courses'],
              ['III', 'The Podcast', 'A series of candid conversations with traders about wins, losses and what they learned.', '/podcast', 'Watch episodes']].map(([n, t, p, to, cta]) => (
              <Link to={to} className="way" key={n}>
                <span className="roman">{n}.</span>
                <h3>{t}</h3><p>{p}</p>
                <span className="go">{cta}<span className="circle">→</span></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="wrap"><AdSlot /></div>

      {/* ═══ FEATURED COURSES ═══ */}
      <section className="sec">
        <div className="wrap">
          <SectionHead num="§ 02 — Programmes" title={<>Begin with <em>the foundations.</em></>} text="Hover a course to preview it. The first lesson of every course is free."
            action={<Link to="/courses" className="link">All {courses.length} courses →</Link>} />
          <div className="cgrid">{featured.map((c, i) => <CourseCard key={c.id} c={c} i={i} />)}</div>
        </div>
      </section>

      {/* ═══ MANIFESTO ═══ */}
      <section className="sec" style={{ background: 'var(--paper)' }}>
        <div className="wrap">
          <span className="kicker rv">§ 03 — Our approach</span>
          <p className="manifesto rv" style={{ marginTop: 28 }}>We don't sell tips. <span className="dim">We teach you to</span> <em>read the market</em> <span className="dim">for yourself, starting with the one thing most traders ignore:</span> risk.</p>
          <div className="pillars">
            {[['01', 'Risk first', 'Every course starts with protecting capital, before any strategy.'], ['02', 'Real charts', 'Concepts are explained on real market examples, not slides alone.'],
              ['03', 'India & global', 'NSE and BSE alongside forex, gold, crude and global indices.'], ['04', 'Honest voices', 'Traders share their mistakes as openly as their successes.']].map(([n, t, p]) =>
              <div key={n} className="rv"><b>{n}</b><h4>{t}</h4><p>{p}</p></div>)}
          </div>
        </div>
      </section>

      {/* ═══ BUNDLES ═══ */}
      <section className="sec dark">
        <div className="wrap">
          <SectionHead num="§ 04 — Bundles" title={<>Learn more, <em>pay less.</em></>} text="Combine recorded courses and live cohorts into one package." />
          <div className="bundles rv">
            {bundles.map(b => (
              <div className={'bundle' + (b.featured ? ' feat' : '')} key={b.id}>
                <span className={'tag ' + (b.featured ? 'gold' : '')}>{b.featured ? 'Best value' : b.level}</span>
                <h3>{b.title}</h3><p>{b.description}</p>
                <ul>{b.courseIds.slice(0, 6).map(id => <li key={id}>{api.getCourseSync(id).title}</li>)}{b.courseIds.length > 6 && <li>+ {b.courseIds.length - 6} more</li>}</ul>
                <div><span className="price">{inr(b.price)}</span> <s>{inr(b.mrp)}</s></div>
                <div className="save">Save {Math.round((1 - b.price / b.mrp) * 100)}% · indicative fee</div>
                <Link to={`/checkout/bundle/${b.id}`} className={'btn btn-block ' + (b.featured ? 'btn-gold' : 'btn-line')}>Choose bundle <Arrow /></Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ PODCAST ═══ */}
      <section className="sec dark" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="pod-hero rv">
            <video src="/media/videos/podcast-1.mp4" autoPlay muted loop playsInline poster="/media/posters/podcast-1.jpg" />
            <div className="veil" />
            <div className="in">
              <span className="kicker"><b>§ 05 — A Diago Original</b></span>
              <h2>The <em>Diago</em> Podcast</h2>
              <p>Traders sit down with us to talk about what really happens in the markets. New episodes every season, free to watch.</p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                {eps[0] && <Link to={'/podcast/' + eps[0].id} className="btn btn-gold">▶ Watch episode one</Link>}
                <Link to="/podcast" className="btn btn-line">All episodes</Link>
              </div>
            </div>
          </div>
          <Scroller title="Latest episodes" kicker="Season 1 & 2">{eps.slice(0, 8).map(e => <EpisodeCard key={e.id} e={e} />)}</Scroller>
        </div>
      </section>

      {/* ═══ LIVE ═══ */}
      <section className="sec">
        <div className="wrap">
          <SectionHead num="§ 06 — Live" title={<>On the <em>calendar.</em></>} text="Reserve a seat in an upcoming session. All times IST." action={<Link to="/live" className="link">Full schedule →</Link>} />
          <div className="rv">{live.map(s => {
            const d = new Date(s.date + 'T00:00:00')
            return (
              <Link to={'/live/' + s.id} className="lv" key={s.id}>
                <div className="d">{String(d.getDate()).padStart(2, '0')}<small>{d.toLocaleDateString('en-IN', { month: 'short', weekday: 'short' })}</small></div>
                <div><span className={'tag ' + (s.free ? 'rec' : 'live')}>{s.free ? 'Free open session' : 'Live cohort'}</span><h4>{s.title}</h4></div>
                <div className="info">{fmtTime(s.start)} – {fmtTime(s.end)} IST<br />{api.getMentorSync(s.mentorId).name}<div className="seatbar"><i style={{ width: (100 - s.seatsLeft / s.seats * 100) + '%' }} /></div>{s.seatsLeft} of {s.seats} seats left</div>
                <span className="link" style={{ justifySelf: 'end' }}>Reserve →</span>
              </Link>)
          })}</div>
        </div>
      </section>

      {/* ═══ MENTORS ═══ */}
      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <SectionHead num="§ 07 — Faculty" title={<>Your <em>mentors.</em></>} text="Mentor profiles will be added once confirmed." />
          <div className="mentors">{mentors.map(m => (
            <div className="mentor rv" key={m.id}>
              <div className="ph" style={{ background: `linear-gradient(160deg, ${m.color}, #0C0D0B)` }}>{m.initial}</div>
              <h4>{m.name}</h4><span>{m.role}</span>
            </div>))}</div>
        </div>
      </section>

      {/* ═══ QUOTES ═══ */}
      <section className="sec" style={{ background: 'var(--paper)' }}>
        <div className="wrap">
          <span className="kicker rv">§ 08 — From learners <span className="muted">(sample quotes, to be replaced)</span></span>
          <div className="quotes" style={{ marginTop: 48 }}>{site.testimonials.map((q, i) => (
            <figure className="quote rv" key={i}><blockquote>{q.quote}</blockquote><cite>{q.name} · {q.course}</cite></figure>))}</div>
        </div>
      </section>

      {/* ═══ FAQ ═══ */}
      <section className="sec">
        <div className="wrap faq">
          <div className="rv"><span className="kicker">§ 09 — Questions</span><h2 style={{ fontSize: 'clamp(40px,5vw,72px)', marginTop: 18 }}>Before you <em>begin.</em></h2>
            <p className="muted" style={{ marginTop: 18 }}>Something else? <Link to="/contact" className="link">Write to us</Link></p></div>
          <div className="rv">{site.faqs.map((f, i) => <details key={i}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section className="cta dark">
        <div className="wrap">
          <span className="kicker">Free account · No card required</span>
          <h2 className="rv">Start reading<br /><em>the market.</em></h2>
          <Link to="/signup" className="btn btn-gold">Create your account <Arrow /></Link>
        </div>
      </section>
    </>
  )
}
