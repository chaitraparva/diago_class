import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import * as api from '../services/api'
import { useApp } from '../context/AppContext'
import { Art, CourseCard, inr, Loader, useTitle } from '../components/ui'
import VideoPlayer from '../components/VideoPlayer'
import { ThreeThings, CtaBand } from '../components/Sections'
import { courseMedia, img } from '../data/media'
import NotFound from './NotFound'

const AUDIENCE = {
  Beginner: ['Students', 'Working professionals new to markets', 'Anyone opening their first trading account', 'Career switchers'],
  Intermediate: ['Learners who know the basics', 'Part-time traders', 'Investors who want to use charts', 'Finance students'],
  Advanced: ['Active traders', 'Learners ready to build systems', 'Finance and tech professionals'],
}

export default function CourseDetail() {
  const { id } = useParams(), nav = useNavigate(), { user, toast, refresh, version } = useApp()
  const [c, setC] = useState(undefined), [tab, setTab] = useState('course'), [trailer, setTrailer] = useState(false), [others, setOthers] = useState([])
  useEffect(() => { setC(undefined); setTrailer(false); setTab('course'); api.getCourse(id).then(setC); api.getCourses().then(l => setOthers(l.filter(x => x.id !== id).slice(0, 3))) }, [id])
  useTitle(c?.title)
  if (c === undefined) return <Loader />
  if (!c) return <NotFound />
  const owned = api.isEnrolled(c.id), mentor = api.getMentorSync(c.mentorId) || { name: 'Mentor', role: '', color: '#BA962C' }
  const first = c.modules[0]?.lessons[0]
  const prog = api.getProgress(c.id), done = prog.completed.length, pct = Math.round(done / Math.max(1, c.lessonCount) * 100)
  const wished = user && api.getWishlist().includes(c.id), carted = api.inCart(c.id)
  const off = c.mrp > c.price ? Math.round((1 - c.price / c.mrp) * 100) : 0

  const wish = () => { if (!user) return nav('/login?next=/courses/' + c.id); const on = api.toggleWishlist(c.id); refresh(); toast(on ? 'Added to wishlist' : 'Removed from wishlist') }
  const share = () => navigator.clipboard?.writeText(location.href).then(() => toast('Link copied'), () => toast('Copy the link from the address bar'))
  const addCart = () => { api.addToCart(c.id, 'course'); refresh(); toast('Added to cart') }

  return (
    <>
      <section className="cdf-hero stars" style={{ paddingBottom: 0 }}>
        <div className="wrap">
          <div className="crumbs-f"><Link to="/">Home</Link> › <Link to="/courses">Courses</Link> › <b>{c.title}</b></div>
          <div className="cdf-title">
            <div><h1>{c.title}</h1><p>{c.shortDescription}</p></div>
            <div className="acts"><button className={wished ? 'on' : ''} onClick={wish}>{wished ? '♥ Wishlisted' : '♡ Wishlist'}</button><button onClick={share}>Share</button></div>
          </div>
          <div className="cdf-grid">
            <div>
              <div className="cdf-media">
                {trailer ? <VideoPlayer src={courseMedia(c.id).video.src} poster={courseMedia(c.id).video.poster} autoPlay />
                  : <><img className="cdf-img" src={c.thumbnail || img(courseMedia(c.id).photo, 1200, 750)} alt={c.title} /><button className="play" onClick={() => setTrailer(true)} aria-label="Play trailer"><span /><em>▶ Watch the course trailer</em></button></>}
              </div>
            </div>
            <aside>
              <div className="wcard">
                {owned ? (
                  <div className="top">
                    <h4>Course in Progress</h4>
                    <div className="pr"><span>{done}/{c.lessonCount}</span><span>{pct}% Complete</span></div>
                    <div className="bar"><i style={{ width: pct + '%' }} /></div>
                    <button className="btn btn-ink btn-block" onClick={() => nav(`/learn/${c.id}/${prog.lastLessonId || first.id}`)}>{pct === 100 ? 'View Certificate' : done ? 'Continue Learning' : 'Start Learning'}</button>
                    <div className="note">You're enrolled in this course</div>
                  </div>
                ) : (
                  <div className="top">
                    <div className="priceline"><b>{inr(c.price)}</b>{off > 0 && <><s>{inr(c.mrp)}</s><span>{off}% off</span></>}</div>
                    <div className="pr" style={{ marginBottom: 16 }}><span>Indicative fee · to be confirmed</span></div>
                    <Link to={`/checkout/course/${c.id}`} className="btn btn-ink btn-block">Buy Now</Link>
                    <button className="btn btn-line btn-block" style={{ marginTop: 10 }} onClick={carted ? () => nav('/cart') : addCart}>{carted ? 'Go to Cart →' : 'Add to Cart'}</button>
                    {first && <button className="btn btn-line btn-block" style={{ marginTop: 10 }} onClick={() => nav(`/learn/${c.id}/${first.id}`)}>▶ Watch Free Preview</button>}
                  </div>
                )}
                <div className="bd">
                  <ul className="facts">
                    <li><i>◆</i>{c.level}</li>
                    <li><i>◆</i>{c.learners ? `${c.learners}+ learners enrolled` : 'New course'}</li>
                    <li><i>◆</i>{c.duration} · {c.lessonCount} lessons</li>
                    <li><i>◆</i>{c.type === 'live' ? 'Live cohort + recordings' : 'Recorded · lifetime access'}</li>
                    <li><i>◆</i>{c.language}</li>
                    <li><i>◆</i>Certificate of completion</li>
                  </ul>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="wrap cdf-body">
        <div>
          <div className="ftabs">{[['course', 'Course'], ['reviews', 'Reviews'], ['qa', 'Q&A']].map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>

          {tab === 'course' && <>
            <h3>About Course</h3>
            <p className="txt">{c.description}</p>
            <h3>What Will You Learn?</h3>
            <ul className="learn2">{c.outcomes.map(o => <li key={o}>{o}</li>)}</ul>
            <h3>Course Content <span className="muted" style={{ fontWeight: 400, fontSize: 13 }}>· {c.modules.length} modules · {c.lessonCount} lessons</span></h3>
            {c.modules.map((m, mi) => (
              <details className="accf" key={m.id} open={mi === 0}>
                <summary>{m.title}<span className="cnt">{m.lessons.length} lessons</span></summary>
                {m.lessons.map(l => {
                  const can = owned || l.free
                  return (
                    <div className="ls" key={l.id}>
                      <span className="ic">{can ? '▶' : '🔒'}</span><span>{l.title}</span>
                      {can ? <button onClick={() => nav(`/learn/${c.id}/${l.id}`)}>{l.free && !owned ? 'Preview' : 'Watch'}</button> : <span />}
                      <span className="t">{l.duration}</span>
                    </div>)
                })}
              </details>))}
          </>}

          {tab === 'reviews' && <div className="reviews">
            <p className="muted" style={{ fontSize: 14 }}>Reviews from enrolled learners will appear here. The examples below are placeholders.</p>
            {api.getSiteContent().testimonials.map((t, i) => <div className="rv-c" key={i}><div className="stars-r">★★★★★</div><p style={{ margin: '8px 0', color: '#E8E8E8' }}>{t.quote}</p><span className="muted" style={{ fontSize: 13 }}>{t.name} · sample review</span></div>)}
          </div>}

          {tab === 'qa' && <div className="qa">
            {[['Do I need any prior experience?', c.requirements.join('. ') + '.'], ['How long do I have access?', c.type === 'live' ? 'You attend the live sessions and get the recordings afterwards.' : 'Recorded courses come with lifetime access.'], ['Is there a free preview?', 'Yes. The first lesson is free to watch before you buy.'], ['Is this investment advice?', 'No. All content is educational. Markets involve risk, including possible loss of capital.']].map(([q, a]) =>
              <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
            <p className="muted" style={{ fontSize: 13.5, marginTop: 18 }}>Have another question? <Link to="/contact" className="link">Ask the team</Link></p>
          </div>}
        </div>

        <aside>
          <div className="wcard"><div className="bd">
            <h4>A Course By</h4>
            <div className="by"><i style={{ background: mentor.color }}>{mentor.name[0]}</i><div><b>{mentor.name}</b><span>{mentor.role}</span></div></div>
          </div></div>
          <div className="wcard">
            <div className="bd"><h4>Course Includes:</h4><ul className="dotl"><li>{c.lessonCount} video lessons</li><li>Practice worksheets</li><li>Chart examples</li>{c.type === 'live' && <li>Live Q&amp;A sessions</li>}<li>Certificate of completion</li></ul></div>
            <hr />
            <div className="bd"><h4>Requirements:</h4><ul className="dotl">{c.requirements.map(r => <li key={r}>{r}</li>)}</ul></div>
            <hr />
            <div className="bd"><h4>Audience:</h4><ul className="dotl">{(AUDIENCE[c.level] || AUDIENCE.Beginner).map(a => <li key={a}>{a}</li>)}</ul></div>
          </div>
          {api.bundlesFor(c.id).length > 0 && <div className="wcard"><div className="bd">
            <h4>Save With a Bundle</h4>
            <ul className="dotl" style={{ marginBottom: 14 }}>{api.bundlesFor(c.id).map(b => <li key={b.id}>{b.title} · {inr(b.price)}</li>)}</ul>
            <Link to="/courses?type=bundle" className="btn btn-line btn-sm">View Bundles</Link>
          </div></div>}
        </aside>
      </section>

      <section className="sec wm left" style={{ paddingTop: 20 }}>
        <div className="wrap">
          <div className="sh"><span className="pill">Other Courses</span><h2>Our Other <em>Courses</em></h2></div>
          <div className="cgrid">{others.map((o, i) => <CourseCard key={o.id} c={o} i={i} />)}</div>
        </div>
      </section>
      <ThreeThings />
      <CtaBand />
    </>
  )
}
