import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { isEnrolled } from '../services/api'
import { courseMedia, img } from '../data/media'

export const inr = n => '₹' + Number(n).toLocaleString('en-IN')
export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
export const Arrow = () => <span className="arr">→</span>

/* Reveal-on-scroll wrapper */
export function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: .12 })
    const scan = () => document.querySelectorAll('.rv:not(.in)').forEach(el => io.observe(el))
    scan(); const mo = new MutationObserver(scan); mo.observe(document.body, { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect() }
  }, [])
}

export function useTitle(t) { useEffect(() => { document.title = t ? `${t} — Diago Academy` : 'Diago Academy — Learn the Markets' }, [t]) }

/* Generated candlestick artwork — a unique cover for each course, no image files needed */
function rng(seed) { let s = 0; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296) }
const TONES = [['#BA962C', '#0B0B0B'], ['#2A2A2A', '#080808'], ['#BA962C', '#0E0E0E'], ['#202020', '#080808'], ['#BA962C', '#0B0B0B']]
export function Art({ seed, n = 26, w = 400, h = 500 }) {
  const r = rng(seed), tone = TONES[Math.floor(r() * TONES.length)], id = 'a' + Math.floor(r() * 1e9)
  let y = h * .5; const cw = w / n, bars = []
  for (let i = 0; i < n; i++) {
    const o = y, c = Math.max(h * .2, Math.min(h * .78, y + (r() - .48) * h * .12)), hi = Math.min(o, c) - r() * h * .05, lo = Math.max(o, c) + r() * h * .05
    const col = c < o ? '#C9C4B3' : '#F6F6F6', x = i * cw + cw / 2
    bars.push(<g key={i} opacity=".85"><line x1={x} x2={x} y1={hi} y2={lo} stroke={col} strokeWidth="1" /><rect x={x - cw * .28} y={Math.min(o, c)} width={cw * .56} height={Math.max(1.5, Math.abs(c - o))} fill={col} /></g>)
    y = c
  }
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={tone[0]} /><stop offset="1" stopColor={tone[1]} /></linearGradient>
        <radialGradient id={id + 'g'} cx=".85" cy=".1" r=".8"><stop offset="0" stopColor="#C9C4B3" stopOpacity=".35" /><stop offset="1" stopColor="#C9C4B3" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#${id})`} /><rect width={w} height={h} fill={`url(#${id}g)`} />
      {[.25, .5, .75].map(f => <line key={f} x1="0" x2={w} y1={h * f} y2={h * f} stroke="#FFFFFF" strokeOpacity=".06" />)}
      {bars}
    </svg>
  )
}

/* Video that plays muted on hover (for cards) */
function HoverVideo({ src, poster }) {
  const v = useRef(), [ready, setReady] = useState(false), [load, setLoad] = useState(false)
  return (
    <div style={{ position: 'absolute', inset: 0 }}
      onMouseEnter={() => { setLoad(true); setTimeout(() => v.current?.play().catch(() => {}), 30) }}
      onMouseLeave={() => { v.current?.pause() }}>
      {poster && <img src={poster} alt="" loading="lazy" />}
      {load && <video ref={v} src={src} muted loop playsInline preload="none" className={ready ? 'ready' : ''} onPlaying={() => setReady(true)} />}
    </div>
  )
}

export function CourseCard({ c, i = 0 }) {
  const nav = useNavigate(), owned = isEnrolled(c.id)
  const m = c.thumbnail ? { photo: null, video: courseMedia(c.id).video } : courseMedia(c.id)
  return (
    <article className="ccard rv" onClick={() => nav('/courses/' + c.id)} tabIndex={0} onKeyDown={e => e.key === 'Enter' && nav('/courses/' + c.id)}>
      <div className="media">
        <HoverVideo src={m.video.src} poster={c.thumbnail || img(m.photo, 720, 480)} />
        <div className="top"><span className={'tag ' + (c.type === 'live' ? 'live' : 'rec')} style={{ background: 'rgba(5, 5, 5,.6)', borderColor: 'transparent' }}>{c.type === 'live' ? 'Live cohort' : 'Recorded'}</span>{owned && <span className="tag gold" style={{ background: 'rgba(5, 5, 5,.6)' }}>Enrolled</span>}</div>
        <span className="roman">{ROMAN[i % 12]}</span>
        <span className="prev">▶ Preview</span>
      </div>
      <div className="meta"><span>{c.level}</span><span>·</span><span>{c.lessonCount} lessons</span><span>·</span><span>{c.duration}</span></div>
      <h3>{c.title}</h3>
      <p>{c.shortDescription}</p>
      <div className="foot"><div><span className="price">{inr(c.price)}</span><s className="muted" style={{ fontSize: 13, marginLeft: 8 }}>{inr(c.mrp)}</s></div><span className="sel">{owned ? 'Continue →' : 'Select Course →'}</span></div>
    </article>
  )
}

export function EpisodeCard({ e }) {
  const nav = useNavigate()
  return (
    <div className="ep" onClick={() => nav('/podcast/' + e.id)} tabIndex={0} onKeyDown={k => k.key === 'Enter' && nav('/podcast/' + e.id)}>
      <div className="media">
        <HoverVideo src={e.videoUrl} poster={e.thumbnail} />
        <span className="num">{String(e.episode).padStart(2, '0')}</span>
        <span className="dur">{e.duration}</span>
      </div>
      <h4>{e.title}</h4>
      <span>S{e.season} · {e.guest}</span>
    </div>
  )
}

export function Scroller({ id, children, title, kicker }) {
  const ref = useRef()
  const go = d => ref.current.scrollBy({ left: d * ref.current.clientWidth * .8, behavior: 'smooth' })
  return (
    <div className="row">
      <div className="row-head"><div>{kicker && <span className="kicker">{kicker}</span>}<h3>{title}</h3></div>
        <div className="ctl"><button onClick={() => go(-1)} aria-label="Previous">←</button><button onClick={() => go(1)} aria-label="Next">→</button></div></div>
      <div className="scroller" ref={ref} id={id} tabIndex={0}
        onKeyDown={e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1) } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) } }}>{children}</div>
    </div>
  )
}

export function SectionHead({ num, title, text, action }) {
  return (
    <div className="shead rv">
      <span className="num">{num}</span>
      <div><h2>{title}</h2>{text && <p>{text}</p>}</div>
      {action}
    </div>
  )
}

export const fmtDate = d => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
export const fmtTime = t => { const [h, m] = t.split(':'); const H = +h; return `${(H % 12) || 12}:${m} ${H < 12 ? 'AM' : 'PM'}` }

export function Loader() { return <div className="loader">Loading…</div> }
export function NeedLogin({ text = 'Log in to continue' }) {
  return <div className="empty"><h3>{text}</h3><p style={{ marginBottom: 24 }}>Create a free account to keep your courses, live seats and saved episodes in one place.</p><Link to="/login" className="btn btn-ink">Log in <Arrow /></Link></div>
}
