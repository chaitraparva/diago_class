import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import * as api from '../services/api'
import { useApp } from '../context/AppContext'
import { Arrow, inr, Loader, useTitle, ROMAN } from '../components/ui'
import NotFound from './NotFound'

export default function CourseDetail() {
  const { id } = useParams(), nav = useNavigate(), { version } = useApp()
  const [c, setC] = useState(undefined)
  useEffect(() => { api.getCourse(id).then(setC) }, [id])
  useTitle(c?.title)
  if (c === undefined) return <Loader />
  if (!c) return <NotFound />
  const owned = api.isEnrolled(c.id), mentor = api.getMentorSync(c.mentorId)
  const first = c.modules[0].lessons[0]
  const prog = api.getProgress(c.id), done = prog.completed.length

  return (
    <>
      <section className="cd-hero dark">
        <div className="wrap cd-grid">
          <div>
            <span className="kicker"><Link to="/courses">Courses</Link> / <b>{c.category}</b></span>
            <h1>{c.title.split(' ').slice(0, -1).join(' ')} <em>{c.title.split(' ').slice(-1)}</em></h1>
            <p className="lead">{c.description}</p>
            <div className="cd-facts">
              <div><b>{c.type === 'live' ? 'Live' : 'Recorded'}</b>Format</div>
              <div><b>{c.level}</b>Level</div>
              <div><b>{c.lessonCount}</b>Lessons</div>
              <div><b>{c.duration}</b>Duration</div>
              <div><b>{c.language}</b>Language</div>
            </div>
          </div>
          <div className="buybox">
            <video src={c.trailerUrl} poster="/media/posters/trailer.jpg" controls playsInline preload="metadata" />
            <div className="in">
              <div><span className="price">{inr(c.price)}</span> <s className="muted">{inr(c.mrp)}</s></div>
              <div className="ind" style={{ margin: '6px 0 22px' }}>Indicative fee · to be confirmed</div>
              {owned ? <>
                <button className="btn btn-ink btn-block" onClick={() => nav(`/learn/${c.id}/${prog.lastLessonId || first.id}`)}>{done ? 'Continue learning' : 'Start learning'} <Arrow /></button>
                <p className="muted" style={{ fontSize: 13.5, textAlign: 'center', marginTop: 12 }}>You're enrolled · {done}/{c.lessonCount} lessons complete</p>
              </> : <>
                <Link to={`/checkout/course/${c.id}`} className="btn btn-ink btn-block">Enrol now <Arrow /></Link>
                <button className="btn btn-line btn-block" style={{ marginTop: 10 }} onClick={() => nav(`/learn/${c.id}/${first.id}`)}>▶ Watch free preview</button>
              </>}
              <ul>
                <li>Mentor <b>{mentor.name}</b></li>
                <li>Access <b>{c.type === 'live' ? 'Live + recordings' : 'Lifetime'}</b></li>
                <li>Certificate <b>Where offered</b></li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap cd-body">
        <div>
          <span className="kicker">What you'll learn</span>
          <h2 style={{ marginTop: 14 }}>Outcomes</h2>
          <div className="outcomes">{c.outcomes.map(o => <div key={o}>{o}</div>)}</div>

          <span className="kicker">{c.modules.length} modules · {c.lessonCount} lessons</span>
          <h2 style={{ marginTop: 14 }}>Curriculum</h2>
          {c.modules.map((m, mi) => (
            <details className="module" key={m.id} open={mi === 0}>
              <summary><span className="n">{ROMAN[mi]}.</span><h4>{m.title}</h4><span>{m.lessons.length} lessons</span></summary>
              {m.lessons.map((l, li) => (
                <div className="lesson" key={l.id}>
                  <span className="ic">{owned || l.free ? '▶' : '🔒'}</span>
                  <span>{l.title}</span>
                  {(owned || l.free) ? <button onClick={() => nav(`/learn/${c.id}/${l.id}`)}>{l.free && !owned ? 'Preview' : 'Watch'}</button> : <span />}
                  <span className="t">{l.duration}</span>
                </div>))}
            </details>))}
        </div>
        <aside>
          <span className="kicker">Your mentor</span>
          <div className="mentor-card" style={{ marginTop: 14 }}>
            <div className="ph" style={{ background: `linear-gradient(160deg, ${mentor.color}, #0C0D0B)` }}>{mentor.initial}</div>
            <div><h4 style={{ fontSize: 24 }}>{mentor.name}</h4><span className="muted" style={{ fontSize: 14 }}>{mentor.role}</span></div>
          </div>
          <div className="card" style={{ marginTop: 28 }}>
            <span className="kicker">Requirements</span>
            <ul style={{ margin: '14px 0 0 18px', color: 'var(--mute)', fontSize: 15 }}>{c.requirements.map(r => <li key={r} style={{ marginBottom: 6 }}>{r}</li>)}</ul>
          </div>
          <div className="card" style={{ marginTop: 20 }}>
            <span className="kicker">Save with a bundle</span>
            <p className="muted" style={{ fontSize: 14.5, margin: '10px 0 16px' }}>Included in: {api.bundlesFor(c.id).map(b => b.title).join(', ')}.</p>
            <Link to="/courses?type=bundle" className="link">View bundles →</Link>
          </div>
        </aside>
      </section>
    </>
  )
}
