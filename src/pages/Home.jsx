import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import * as api from '../services/api'
import { Art, CourseCard, EpisodeCard, Scroller, Arrow, inr, useTitle } from '../components/ui'
import { AdSlot } from '../components/Ads'
import VideoPlayer from '../components/VideoPlayer'
import { LiveTicker, LiveChart, RiskCalc, PatternExplorer, MarketClock, VideoBento, CountUp, Tilt, useSpotlight } from '../components/Interactive'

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
  const spot = useSpotlight()
  const BENTO = [
    { src: '/media/videos/chart-replay.mp4', poster: '/media/posters/chart-replay.jpg', tag: 'Recorded lessons', title: 'Replay real charts, bar by bar', sub: 'Entries, stops and targets planned before the trade' },
    { src: '/media/videos/classroom-loop.mp4', poster: '/media/posters/classroom-loop.jpg', tag: 'Live training', title: 'Live classes with market educators', sub: 'Ask questions, see charts marked up in real time' },
    { src: '/media/videos/heatmap-loop.mp4', poster: '/media/posters/heatmap-loop.jpg', tag: 'Market reading', title: 'Read the whole market at a glance', sub: 'Sectors, breadth and leaders' },
    { src: '/media/videos/desk-loop.mp4', poster: '/media/posters/desk-loop.jpg', tag: 'Trading desk', title: 'Build your own trading workspace', sub: 'Charts, depth and sector views' },
    { src: '/media/videos/podcast-1.mp4', poster: '/media/posters/podcast-1.jpg', tag: 'Podcast', title: 'Conversations with traders', sub: 'Wins, losses and lessons' },
  ]
  const WWD = [
    ['Risk-First, Not Tip-Driven', 'Every course starts with protecting capital: position sizing, stop-losses and how much you can afford to lose. Strategy comes after.'],
    ['Taught on Real Charts', 'Concepts are shown on real NSE, BSE, forex and commodity charts, not just slides, so you see how ideas behave in live markets.'],
    ['India & Global, in One Place', 'Equity, derivatives, forex, gold, crude and global indices, with clear paths from beginner to advanced.'],
  ]

  return (
    <>
      {/* ═══ HERO ═══ */}
      <section className="fhero fhero2" ref={spot}>
        <video className="bgv" src="/media/videos/hero-loop.mp4" autoPlay muted loop playsInline poster="/media/posters/hero-loop.jpg" />
        <div className="spot" aria-hidden="true" />
        <div className="orb o1" aria-hidden="true" /><div className="orb o2" aria-hidden="true" />
        <div className="wrap h2grid">
          <div className="in" key={slide}>
            <span className="pill"><i className="pulse" />India's risk-first trading academy</span>
            <h1>{S.h}</h1>
            <p>{S.p}</p>
            <div className="btns"><Link to={S.cta[1]} className="btn btn-ink">{S.cta[0]} <Arrow /></Link><Link to="/courses" className="btn btn-line">Browse Courses</Link></div>
            <div className="hero-proof">
              <div><CountUp to={courses.length || 12} /><span>Courses</span></div>
              <div><CountUp to={courses.reduce((n, c) => n + c.lessonCount, 0) || 90} suffix="+" /><span>Lessons</span></div>
              <div><CountUp to={eps.length || 8} /><span>Podcast episodes</span></div>
            </div>
            <div className="dots">{SLIDES.map((_, i) => <button key={i} className={i === slide ? 'on' : ''} onClick={() => setSlide(i)} aria-label={`Slide ${i + 1}`} />)}</div>
          </div>
          <div className="h2vis">
            <Tilt className="h2frame" max={6}>
              <video src="/media/videos/desk-loop.mp4" autoPlay muted loop playsInline poster="/media/posters/desk-loop.jpg" />
            </Tilt>
            <div className="fcard fc-chart"><LiveChart compact height={150} /></div>
            <div className="fcard fc-live"><span className="live-dot">LIVE</span><b>Price Action Batch</b><small>Session 7 · 132 learners</small></div>
            <div className="fcard fc-risk"><span className="ic">🛡</span><div><b>1% rule</b><small>Risk-first, always</small></div></div>
          </div>
        </div>
      </section>
      <LiveTicker />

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

      {/* ═══ VIDEO BENTO ═══ */}
      <section className="sec" style={{ paddingTop: 40 }}>
        <div className="wrap">
          <div className="sh rv"><span className="pill">Inside Diago</span><h2>See How We <em>Teach.</em></h2><p>Hover to preview, tap to watch.</p></div>
          <VideoBento items={BENTO} />
        </div>
      </section>

      {/* ═══ INTERACTIVE LAB ═══ */}
      <section className="sec lab stars">
        <div className="wrap">
          <div className="sh rv"><span className="pill">Try It Now</span><h2>Learn by <em>Doing,</em> Right Here.</h2><p>A taste of the Diago classroom. Switch instruments and timeframes, hover the candles, then test your pattern reading.</p></div>
          <div className="lab-grid">
            <div className="lab-card rv"><LiveChart height={320} /></div>
            <div className="lab-card rv"><PatternExplorer /></div>
          </div>
        </div>
      </section>

      {/* ═══ NUMBERS ═══ */}
      <section className="sec-sm wm left">
        <div className="wrap">
          <div className="sh rv"><span className="pill">Facts &amp; Figures</span><h2>The Academy <em>in Numbers</em></h2></div>
          <div className="nums nums-v rv">
            <video src="/media/videos/heatmap-loop.mp4" autoPlay muted loop playsInline poster="/media/posters/heatmap-loop.jpg" />
            <div><CountUp to={courses.length} /><span>Courses across Indian &amp; global markets</span></div>
            <div><CountUp to={courses.reduce((n, c) => n + c.lessonCount, 0)} suffix="+" /><span>Video lessons</span></div>
            <div><CountUp to={eps.length} /><span>Podcast episodes with traders</span></div>
            <div><CountUp to={6} /><span>Markets: equity, F&amp;O, forex, gold, crude, global</span></div>
          </div>
        </div>
      </section>

      {/* ═══ THREE FORMATS (plans) ═══ */}
      <section className="sec">
        <div className="wrap">
          <div className="sh rv"><span className="pill">Curated Plans</span><h2>Three Formats. <em>Pick Yours.</em></h2></div>
          <div className="plans">
            <Tilt className="plan rv">
              <h3>Recorded Courses</h3><div className="lbl">Learn at your own pace</div>
              <div className="amt">{inr(minPrice(recorded))}<small>onwards</small></div>
              <h4>Learn by Watching</h4>
              <ul><li>Short, focused video lessons</li><li>First lesson of every course free</li><li>Lifetime access, watch on any device</li><li>Save more with bundles</li></ul>
              <Link to="/courses?type=recorded" className="btn btn-ink btn-sm">Select Option</Link>
            </Tilt>
            <Tilt className="plan feat rv">
              <h3>Live Training</h3><div className="lbl">Learn with a mentor · most popular</div>
              <div className="amt">{inr(minPrice(liveC))}<small>onwards</small></div>
              <h4>Learn by Doing</h4>
              <ul><li>Live batches with market educators</li><li>Ask questions in real time</li><li>Recordings after every session</li><li>Free open sessions every month</li></ul>
              <Link to="/live" className="btn btn-white btn-sm">Select Option</Link>
            </Tilt>
            <Tilt className="plan rv">
              <h3>The Diago Podcast</h3><div className="lbl">Learn from traders</div>
              <div className="amt">Free</div>
              <h4>Learn by Listening</h4>
              <ul><li>Candid conversations with traders</li><li>Wins, losses and lessons learned</li><li>New episodes every season</li><li>Save episodes to watch later</li></ul>
              <Link to="/podcast" className="btn btn-ink btn-sm">Select Option</Link>
            </Tilt>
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
            <div className="img rv"><video key={acc} src={['/media/videos/chart-replay.mp4', '/media/videos/classroom-loop.mp4', '/media/videos/globe-loop.mp4'][acc]} autoPlay muted loop playsInline poster={['/media/posters/chart-replay.jpg', '/media/posters/classroom-loop.jpg', '/media/posters/globe-loop.jpg'][acc]} /></div>
          </div>
        </div>
      </section>

      {/* ═══ RISK CALCULATOR ═══ */}
      <section className="sec" style={{ paddingTop: 40 }}>
        <div className="wrap">
          <div className="sh rv"><span className="pill">Risk-First Toolkit</span><h2>How Much Should You <em>Buy?</em></h2><p>The first thing every Diago learner masters. Move the sliders and see your position size, max loss and target update live.</p></div>
          <div className="rv"><RiskCalc /></div>
        </div>
      </section>

      {/* ═══ GLOBAL SESSIONS ═══ */}
      <section className="sec globe-sec">
        <div className="wrap globe-grid">
          <div className="globe-v rv"><video src="/media/videos/globe-loop.mp4" autoPlay muted loop playsInline poster="/media/posters/globe-loop.jpg" /></div>
          <div className="rv">
            <span className="pill">Global Markets</span>
            <h2>Which Markets Are <em>Open Right Now?</em></h2>
            <p className="muted" style={{ margin: '14px 0 22px' }}>We teach Indian and international markets, so you learn when each session matters and how they move together.</p>
            <MarketClock />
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
        <video className="bgv" src="/media/videos/desk-loop.mp4" autoPlay muted loop playsInline poster="/media/posters/desk-loop.jpg" />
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
