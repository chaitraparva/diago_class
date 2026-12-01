import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import * as api from '../services/api'
import { Art, CourseCard, EpisodeCard, Scroller, Arrow, inr, useTitle } from '../components/ui'
import { AdSlot } from '../components/Ads'
import VideoPlayer from '../components/VideoPlayer'

const SLIDES = [
  { h: <>The Path From<br /><em>Zero to Your First</em> Informed<br />Trade.</>, p: 'Structured courses, live sessions with market educators and honest conversations with traders, for Indian and international markets.', cta: ['Start Your Journey For Free', '/signup'] },
  { h: <>Learn to <em>Read the Market,</em><br />Not Follow Tips.</>, p: 'Candlesticks, price action and risk management, taught on real charts with a risk-first approach.', cta: ['Explore Courses', '/courses'] },
  { h: <>Live Training With<br /><em>Market Educators.</em></>, p: 'Join a live batch, ask questions in real time and get the recording afterwards.', cta: ['See the Live Calendar', '/live'] },
]

const MARKETS = [['NSE', 'India'], ['BSE', 'India'], ['MCX', 'Commodities'], ['NIFTY 50', 'Index'], ['FOREX', 'Currencies'], ['NASDAQ', 'US'], ['NYSE', 'US'], ['GOLD', 'Metals'], ['CRUDE OIL', 'Energy'], ['S&P 500', 'Index']]

export default function Home() {
  useTitle()
  const [courses, setCourses] = useState([]), [bundles, setBundles] = useState([]), [seasons, setSeasons] = useState([]), [live, setLive] = useState([]), [blogs, setBlogs] = useState([])
  const [slide, setSlide] = useState(0), [acc, setAcc] = useState(0), [play, setPlay] = useState(null)
  useEffect(() => {
    api.getCourses().then(setCourses); api.getBundles().then(setBundles); api.getSeasons().then(setSeasons)
    api.getLiveSessions().then(setLive); api.getBlogs().then(setBlogs)
  }, [])
  useEffect(() => { const t = setInterval(() => setSlide(s => (s + 1) % SLIDES.length), 6500); return () => clearInterval(t) }, [])
  const site = api.getSiteContent()
  const eps = seasons.flatMap(s => s.episodes)
  const recorded = courses.filter(c => c.type === 'recorded'), liveC = courses.filter(c => c.type === 'live')
  const minPrice = l => l.length ? Math.min(...l.map(c => c.price)) : 0
  const featured = courses.slice(0, 3)
  const S = SLIDES[slide]
  const WWD = [
    ['Risk-First, Not Tip-Driven', 'Every course starts with protecting capital: position sizing, stop-losses and how much you can afford to lose. Strategy comes after.'],
    ['Taught on Real Charts', 'Concepts are shown on real NSE, BSE, forex and commodity charts, not just slides, so you see how ideas behave in live markets.'],
    ['India & Global, in One Place', 'Equity, derivatives, forex, gold, crude and global indices, with clear paths from beginner to advanced.'],
  ]

  return (
    <>
      {/* ═══ HERO (rotating slides) ═══ */}
      <section className="fhero">
        <video src="/media/videos/hero-loop.mp4" autoPlay muted loop playsInline poster="/media/posters/hero-loop.jpg" />
        <div className="in" key={slide}>
          <h1>{S.h}</h1>
          <p>{S.p}</p>
          <div className="btns"><Link to={S.cta[1]} className="btn btn-ink">{S.cta[0]}</Link></div>
        </div>
        <div className="dots">{SLIDES.map((_, i) => <button key={i} className={i === slide ? 'on' : ''} onClick={() => setSlide(i)} aria-label={`Slide ${i + 1}`} />)}</div>
      </section>

      {/* ═══ MARKETS MARQUEE ═══ */}
      <section className="marquee">
        <h5>The Markets We Teach</h5>
        <div className="marquee-mask"><div className="track">{[...MARKETS, ...MARKETS].map(([m, s], i) => <span className="lg" key={i}>{m} <small>{s}</small></span>)}</div></div>
      </section>

      {/* ═══ WHO WE ARE ═══ */}
      <section className="sec wm">
        <div className="wrap who">
          <div className="photo rv">
            <video src="/media/videos/founder-loop.mp4" autoPlay muted loop playsInline poster="/media/posters/founder-loop.jpg" />
            <span className="ph-note">Founder photo to be added</span>
          </div>
          <div className="rv">
            <span className="pill">Who is Diago Academy</span>
            <h2>From Your First Chart <em>to a Clear Trading Plan</em> — Step by Step.</h2>
            <p>Diago Academy is a financial markets education initiative for <b>Indian and international markets</b>, from how exchanges work to analysis methods and risk awareness.</p>
            <p>We teach through <b>three formats</b>: live training with market educators, recorded courses you can watch any time, and the Diago Podcast with traders.</p>
            <p>This isn't a tips service. It's structured learning, with a risk-first approach and practice on real charts.</p>
            <div className="featured-in"><span>Learn:</span>{['LIVE', 'RECORDED', 'PODCAST'].map(b => <span key={b} className="b">{b}</span>)}</div>
            <Link to="/about" className="btn btn-ink">Read Our Full Story</Link>
          </div>
        </div>
      </section>

      {/* ═══ TESTIMONIAL VIDEOS ═══ */}
      <section className="sec" style={{ paddingTop: 40 }}>
        <div className="wrap">
          <div className="sh rv"><span className="pill">Testimonials</span><h2>Three Learners. <em>Three Real Stories</em></h2></div>
          <div className="tcards">{site.testimonials.slice(0, 3).map((t, i) => (
            <div className="tcard rv" key={i}>
              <div className="big">{t.course}</div>
              <div className="sub">Course completed</div>
              <div className="vid" onClick={() => setPlay(`/media/videos/testimonial-${i + 1}.mp4`)} role="button" tabIndex={0} aria-label="Play video testimonial">
                <img src={`/media/posters/testimonial-${i + 1}.jpg`} alt="" loading="lazy" /><span className="play" />
              </div>
              <div className="who-l">Video to be replaced</div><div className="nm">{t.name}</div>
              <q>{t.quote}</q>
            </div>))}</div>
          <div className="center" style={{ marginTop: 36 }}><Link to="/testimonials" className="btn btn-line">See All Stories</Link></div>
        </div>
      </section>

      {/* ═══ NUMBERS ═══ */}
      <section className="sec-sm wm left">
        <div className="wrap">
          <div className="sh rv"><span className="pill">Facts &amp; Figures</span><h2>The Academy <em>in Numbers</em></h2></div>
          <div className="nums stars rv">
            <div><b>{courses.length}</b><span>Courses across Indian &amp; global markets</span></div>
            <div><b>{courses.reduce((n, c) => n + c.lessonCount, 0)}+</b><span>Video lessons</span></div>
            <div><b>{eps.length}</b><span>Podcast episodes with traders</span></div>
          </div>
        </div>
      </section>

      {/* ═══ THREE FORMATS (plans) ═══ */}
      <section className="sec">
        <div className="wrap">
          <div className="sh rv"><span className="pill">Curated Plans</span><h2>Three Formats. <em>Pick Yours.</em></h2></div>
          <div className="plans">
            <div className="plan rv">
              <h3>Recorded Courses</h3><div className="lbl">Learn at your own pace</div>
              <div className="amt">{inr(minPrice(recorded))}<small>onwards</small></div>
              <h4>Learn by Watching</h4>
              <ul><li>Short, focused video lessons</li><li>First lesson of every course free</li><li>Lifetime access, watch on any device</li><li>Save more with bundles</li></ul>
              <Link to="/courses?type=recorded" className="btn btn-ink btn-sm">Select Option</Link>
            </div>
            <div className="plan feat rv">
              <h3>Live Training</h3><div className="lbl">Learn with a mentor · most popular</div>
              <div className="amt">{inr(minPrice(liveC))}<small>onwards</small></div>
              <h4>Learn by Doing</h4>
              <ul><li>Live batches with market educators</li><li>Ask questions in real time</li><li>Recordings after every session</li><li>Free open sessions every month</li></ul>
              <Link to="/live" className="btn btn-white btn-sm">Select Option</Link>
            </div>
            <div className="plan rv">
              <h3>The Diago Podcast</h3><div className="lbl">Learn from traders</div>
              <div className="amt">Free</div>
              <h4>Learn by Listening</h4>
              <ul><li>Candid conversations with traders</li><li>Wins, losses and lessons learned</li><li>New episodes every season</li><li>Save episodes to watch later</li></ul>
              <Link to="/podcast" className="btn btn-ink btn-sm">Select Option</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ WHAT WE DO ═══ */}
      <section className="sec wm" style={{ paddingTop: 40 }}>
        <div className="wrap">
          <div className="sh rv"><span className="pill">What We Do</span><h2>Three Things No Other Trading Academy<br /><em>Does This Way.</em></h2></div>
          <div className="wwd">
            <div className="acc rv">{WWD.map(([t, d], i) => (
              <div key={t} className={'item' + (acc === i ? ' on' : '')}>
                <button onClick={() => setAcc(i)} aria-expanded={acc === i}>{t}<span className="ar">↗</span></button>
                {acc === i && <div className="body">{d}</div>}
              </div>))}</div>
            <div className="img rv"><video key={acc} src={`/media/videos/lesson-${acc + 4}.mp4`} autoPlay muted loop playsInline poster={`/media/posters/lesson-${acc + 4}.jpg`} /></div>
          </div>
        </div>
      </section>

      {/* ═══ FEATURED COURSES ═══ */}
      <section className="sec" style={{ paddingTop: 40 }}>
        <div className="wrap">
          <div className="sh rv"><span className="pill">Our Courses</span><h2>Begin With <em>the Foundations</em></h2><p>Hover a course to preview it. The first lesson of every course is free.</p></div>
          <div className="cgrid">{featured.map((c, i) => <CourseCard key={c.id} c={c} i={i} />)}</div>
          <div className="center" style={{ marginTop: 40 }}><Link to="/courses" className="btn btn-line">View All {courses.length} Courses <Arrow /></Link></div>
        </div>
      </section>

      <div className="wrap"><AdSlot /></div>

      {/* ═══ BUNDLES ═══ */}
      <section className="sec">
        <div className="wrap">
          <div className="sh rv"><span className="pill">Bundles</span><h2>Learn More, <em>Pay Less.</em></h2></div>
          <div className="bundles rv">
            {bundles.map(b => (
              <div className={'bundle' + (b.featured ? ' feat' : '')} key={b.id}>
                <span className={'tag ' + (b.featured ? 'gold' : '')} style={b.featured ? { color: '#fff', borderColor: 'rgba(255,255,255,.4)' } : {}}>{b.featured ? 'Best value' : b.level}</span>
                <h3>{b.title}</h3><p>{b.description}</p>
                <ul>{b.courseIds.slice(0, 5).map(id => <li key={id}>{api.getCourseSync(id)?.title}</li>)}{b.courseIds.length > 5 && <li>+ {b.courseIds.length - 5} more</li>}</ul>
                <div><span className="price">{inr(b.price)}</span> <s>{inr(b.mrp)}</s></div>
                <div className="save">Save {Math.round((1 - b.price / b.mrp) * 100)}% · indicative fee</div>
                <Link to={`/checkout/bundle/${b.id}`} className={'btn btn-block ' + (b.featured ? 'btn-white' : 'btn-ink')}>Choose Bundle</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ PODCAST ═══ */}
      <section className="sec" style={{ paddingTop: 40 }}>
        <div className="wrap">
          <div className="pod-hero rv">
            <video src="/media/videos/podcast-1.mp4" autoPlay muted loop playsInline poster="/media/posters/podcast-1.jpg" />
            <div className="veil" />
            <div className="in">
              <span className="pill">A Diago Original</span>
              <h2>The <em>Diago</em> Podcast</h2>
              <p>Traders sit down with us to talk about what really happens in the markets. New episodes every season, free to watch.</p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                {eps[0] && <Link to={'/podcast/' + eps[0].id} className="btn btn-ink">▶ Watch Episode One</Link>}
                <Link to="/podcast" className="btn btn-line">All Episodes</Link>
              </div>
            </div>
          </div>
          <Scroller title="Latest episodes" kicker="Season 1 & 2">{eps.slice(0, 8).map(e => <EpisodeCard key={e.id} e={e} />)}</Scroller>
        </div>
      </section>

      {/* ═══ BLOG ═══ */}
      <section className="sec" style={{ paddingTop: 40 }}>
        <div className="wrap">
          <div className="sh rv"><span className="pill">Blogs</span><h2>Read, Learn, <em>Repeat.</em></h2></div>
          <div className="blog-grid">{blogs.slice(0, 3).map(b => <BlogCard key={b.id} b={b} />)}</div>
        </div>
      </section>

      {/* ═══ FAQ ═══ */}
      <section className="sec" style={{ paddingTop: 40 }}>
        <div className="wrap faq">
          <div className="rv"><span className="pill">FAQ</span><h2 style={{ fontSize: 'clamp(30px,3.6vw,46px)', marginTop: 16 }}>Before You <em>Begin.</em></h2>
            <p className="muted" style={{ marginTop: 18 }}>Something else? <Link to="/contact" className="link">Write to us</Link></p></div>
          <div className="rv">{site.faqs.map((f, i) => <details key={i}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
        </div>
      </section>

      {/* ═══ SOCIAL ═══ */}
      <section className="sec" style={{ paddingTop: 40 }}>
        <div className="wrap">
          <div className="sh rv"><span className="pill">Social</span><h2>Connect With Us <em>To Stay Updated.</em></h2></div>
          <div className="social rv">
            {eps.slice(0, 4).map(e => <Link key={e.id} to={'/podcast/' + e.id}><img src={e.thumbnail} alt="" loading="lazy" /><span className="ov">▶ {e.title}</span></Link>)}
            {courses.slice(3, 7).map(c => <Link key={c.id} to={'/courses/' + c.id}><Art seed={c.id} w={400} h={400} /><span className="ov">{c.title}</span></Link>)}
          </div>
          <p className="center muted" style={{ marginTop: 22, fontSize: 13.5 }}>Instagram and YouTube feeds can be embedded here once the handles are confirmed.</p>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section className="bigcta stars">
        <div className="wrap">
          <h2 className="rv">Place Your First Informed Trade —<br /><em>in 90 Days.</em></h2>
          <p>Apply for 1-on-1 mentorship and build a trading plan with a market educator. Limited spots each batch.</p>
          <Link to="/contact?topic=apply" className="btn btn-ink">Apply for 1-on-1 Mentorship</Link>
        </div>
      </section>

      {play && <div className="video-modal" onClick={() => setPlay(null)}>
        <button className="x" aria-label="Close video">×</button>
        <div className="box" onClick={e => e.stopPropagation()}><VideoPlayer src={play} autoPlay /></div>
      </div>}
    </>
  )
}

export function BlogCard({ b }) {
  return (
    <Link to={'/blog/' + b.id} className="bcard rv">
      <div className="media"><Art seed={b.id} w={640} h={360} n={34} /><span className="cat">{b.category}</span></div>
      <div className="in">
        <div className="meta">{new Date(b.date + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · {b.readTime}</div>
        <h3>{b.title}</h3><p>{b.excerpt}</p><span className="more">Read article →</span>
      </div>
    </Link>
  )
}
