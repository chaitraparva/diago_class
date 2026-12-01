import { useEffect, useMemo, useRef, useState } from 'react'
import VideoPlayer from './VideoPlayer'

/* ─────────────── helpers ─────────────── */
const fmt = (n, d = 2) => n.toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d })
function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647 }
function genCandles(seed, n, start, vol) {
  const r = seeded(seed); let p = start; const out = []
  for (let i = 0; i < n; i++) {
    const o = p, c = o * (1 + (r() - .48) * vol), h = Math.max(o, c) * (1 + r() * vol * .5), l = Math.min(o, c) * (1 - r() * vol * .5)
    out.push({ o, h, l, c, v: .3 + r() * .7 }); p = c
  }
  return out
}
export function useInView(ref, threshold = .25) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (!ref.current || seen) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold })
    io.observe(ref.current); return () => io.disconnect()
  }, [seen])
  return seen
}

/* ─────────────── Count-up number ─────────────── */
export function CountUp({ to, suffix = '', dur = 1400 }) {
  const ref = useRef(null), seen = useInView(ref), [v, setV] = useState(0)
  useEffect(() => {
    if (!seen) return; let raf, t0
    const step = t => { t0 ??= t; const k = Math.min(1, (t - t0) / dur); setV(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(step) }
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf)
  }, [seen, to])
  return <b ref={ref}>{v.toLocaleString('en-IN')}{suffix}</b>
}

/* ─────────────── Tilt card ─────────────── */
export function Tilt({ children, className = '', max = 8, ...rest }) {
  const ref = useRef(null)
  const move = e => {
    const el = ref.current, r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5
    el.style.transform = `perspective(900px) rotateY(${x * max}deg) rotateX(${-y * max}deg) translateY(-4px)`
    el.style.setProperty('--mx', `${(x + .5) * 100}%`); el.style.setProperty('--my', `${(y + .5) * 100}%`)
  }
  const leave = () => { ref.current.style.transform = '' }
  return <div ref={ref} className={'tilt ' + className} onMouseMove={move} onMouseLeave={leave} {...rest}>{children}</div>
}

/* ─────────────── Live ticker strip ─────────────── */
const TICKS = [['NIFTY 50', 24320.5], ['SENSEX', 80115.2], ['BANKNIFTY', 52240.8], ['USD/INR', 84.62], ['GOLD', 76840], ['CRUDE OIL', 5920], ['EUR/USD', 1.0582], ['NASDAQ', 19120.4], ['S&P 500', 6032.1], ['BTC/USD', 96320]]
export function LiveTicker() {
  const [rows, setRows] = useState(() => TICKS.map(([n, p]) => ({ n, p, base: p, d: 0 })))
  useEffect(() => {
    const t = setInterval(() => setRows(rs => rs.map(r => {
      if (Math.random() < .45) return { ...r, d: 0 }
      const p = r.p * (1 + (Math.random() - .5) * .0016); return { ...r, p, d: p > r.p ? 1 : -1 }
    })), 1300)
    return () => clearInterval(t)
  }, [])
  const items = [...rows, ...rows]
  return (
    <div className="lticker" aria-label="Illustrative market prices">
      <span className="lt-tag"><i />Markets</span>
      <div className="lt-mask"><div className="lt-track">{items.map((r, i) => {
        const ch = (r.p / r.base - 1) * 100, dec = r.base < 10 ? 4 : 2
        return <span key={i} className={'lt-it ' + (r.d > 0 ? 'fl-up' : r.d < 0 ? 'fl-dn' : '')}>
          <b>{r.n}</b><span>{fmt(r.p, dec)}</span><em className={ch >= 0 ? 'up' : 'dn'}>{ch >= 0 ? '▲' : '▼'} {Math.abs(ch).toFixed(2)}%</em>
        </span>
      })}</div></div>
      <span className="lt-note">Illustrative</span>
    </div>
  )
}

/* ─────────────── Live candlestick chart (canvas, hoverable) ─────────────── */
const INSTR = { 'NIFTY 50': [101, 24300, .004], 'BANKNIFTY': [202, 52200, .005], 'USD/INR': [303, 84.6, .0012], 'GOLD': [404, 76800, .003] }
export function LiveChart({ compact = false, height = 300 }) {
  const cv = useRef(null), wrap = useRef(null)
  const [sym, setSym] = useState('NIFTY 50'), [tf, setTf] = useState('5m'), [hover, setHover] = useState(null), [, force] = useState(0)
  const data = useRef([]), live = useRef(null), N = compact ? 46 : 70
  useEffect(() => {
    const [seed, start, vol] = INSTR[sym]; const m = { '1m': .5, '5m': 1, '15m': 1.7 }[tf]
    data.current = genCandles(seed + tf.length * 7, N, start, vol * m)
    const last = data.current[data.current.length - 1]; live.current = { o: last.c, h: last.c, l: last.c, c: last.c, v: .4, vol: vol * m }
    force(x => x + 1)
  }, [sym, tf])
  useEffect(() => {
    let ticks = 0
    const t = setInterval(() => {
      const L = live.current; if (!L) return
      L.c = L.c * (1 + (Math.random() - .49) * L.vol * .35); L.h = Math.max(L.h, L.c); L.l = Math.min(L.l, L.c); L.v = Math.min(1, L.v + .05)
      if (++ticks % 12 === 0) { data.current = [...data.current.slice(1), { ...L }]; live.current = { o: L.c, h: L.c, l: L.c, c: L.c, v: .3, vol: L.vol } }
      force(x => x + 1)
    }, 260)
    return () => clearInterval(t)
  }, [])
  const all = live.current ? [...data.current.slice(1), live.current] : data.current
  useEffect(() => {
    const c = cv.current; if (!c || !all.length) return
    const dpr = window.devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight
    if (c.width !== W * dpr) { c.width = W * dpr; c.height = H * dpr }
    const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H)
    const pr = 64, vh = H * .18, ch = H - vh - 8
    const hi = Math.max(...all.map(d => d.h)), lo = Math.min(...all.map(d => d.l)), pad = (hi - lo) * .1
    const Y = v => 6 + (hi + pad - v) / (hi - lo + 2 * pad) * (ch - 6), step = (W - pr) / all.length
    g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 1
    for (let i = 0; i < 5; i++) { const y = 6 + i * (ch - 6) / 4; g.beginPath(); g.moveTo(0, y); g.lineTo(W - pr, y); g.stroke() }
    // ema
    let e = all[0].c; g.beginPath(); all.forEach((d, i) => { e = d.c * .15 + e * .85; const x = i * step + step / 2; i ? g.lineTo(x, Y(e)) : g.moveTo(x, Y(e)) }); g.strokeStyle = '#E8E8E8'; g.lineWidth = 1.6; g.stroke()
    all.forEach((d, i) => {
      const x = i * step + step / 2, up = d.c >= d.o, col = up ? '#BA962C' : '#7A7A7A'
      g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); g.moveTo(x, Y(d.h)); g.lineTo(x, Y(d.l)); g.stroke()
      g.fillStyle = col; const bw = Math.max(2, step * .62); g.fillRect(x - bw / 2, Y(Math.max(d.o, d.c)), bw, Math.max(1.5, Math.abs(Y(d.o) - Y(d.c))))
      g.globalAlpha = .28; g.fillRect(x - bw / 2, H - d.v * vh, bw, d.v * vh); g.globalAlpha = 1
    })
    const L = all[all.length - 1], ly = Y(L.c), lc = L.c >= L.o ? '#BA962C' : '#7A7A7A'
    g.setLineDash([3, 3]); g.strokeStyle = lc; g.beginPath(); g.moveTo(0, ly); g.lineTo(W - pr, ly); g.stroke(); g.setLineDash([])
    g.fillStyle = lc; g.fillRect(W - pr + 2, ly - 10, pr - 2, 20); g.fillStyle = '#0B0B0B'; g.font = '600 11px Roboto, sans-serif'
    g.fillText(fmt(L.c, L.c < 100 ? 3 : 1), W - pr + 6, ly + 4)
    if (hover) {
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(hover.x, 0); g.lineTo(hover.x, H); g.moveTo(0, hover.y); g.lineTo(W - pr, hover.y); g.stroke(); g.setLineDash([])
    }
  })
  const onMove = e => {
    const r = cv.current.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, step = (r.width - 64) / all.length
    const i = Math.max(0, Math.min(all.length - 1, Math.floor(x / step))); setHover({ x, y, d: all[i] })
  }
  const L = all[all.length - 1], first = all[0]
  const chg = L && first ? (L.c / first.o - 1) * 100 : 0, dec = L && L.c < 100 ? 3 : 2
  const show = hover?.d || L
  return (
    <div className={'lchart' + (compact ? ' compact' : '')} ref={wrap}>
      <div className="lc-head">
        <div>
          <div className="lc-sym">{sym} <span className="live-dot">LIVE</span></div>
          {L && <div className="lc-px">{fmt(L.c, dec)} <em className={chg >= 0 ? 'up' : 'dn'}>{chg >= 0 ? '+' : ''}{chg.toFixed(2)}%</em></div>}
        </div>
        <div className="lc-tf">{['1m', '5m', '15m'].map(t => <button key={t} className={tf === t ? 'on' : ''} onClick={() => setTf(t)}>{t}</button>)}</div>
      </div>
      {!compact && <div className="lc-syms">{Object.keys(INSTR).map(s => <button key={s} className={sym === s ? 'on' : ''} onClick={() => setSym(s)}>{s}</button>)}</div>}
      <div className="lc-canvas" style={{ height }}>
        <canvas ref={cv} onMouseMove={onMove} onMouseLeave={() => setHover(null)} onTouchMove={e => onMove(e.touches[0])} onTouchEnd={() => setHover(null)} />
        {show && <div className="lc-ohlc">O <b>{fmt(show.o, dec)}</b> H <b>{fmt(show.h, dec)}</b> L <b>{fmt(show.l, dec)}</b> C <b className={show.c >= show.o ? 'up' : 'dn'}>{fmt(show.c, dec)}</b></div>}
      </div>
      <div className="lc-foot">Simulated data for learning · hover the chart to read each candle</div>
    </div>
  )
}

/* ─────────────── Position size / risk calculator ─────────────── */
export function RiskCalc() {
  const [cap, setCap] = useState(200000), [risk, setRisk] = useState(1), [entry, setEntry] = useState(1520), [stop, setStop] = useState(1490), [rr, setRr] = useState(2)
  const perShare = Math.abs(entry - stop), maxLoss = cap * risk / 100
  const qty = perShare > 0 ? Math.floor(maxLoss / perShare) : 0, value = qty * entry, long = entry >= stop
  const target = long ? entry + perShare * rr : entry - perShare * rr, profit = qty * perShare * rr
  const tooBig = value > cap
  const rng = (label, v, set, min, max, stepv, f = x => x) => (
    <label className="rc-row"><span>{label}<b>{f(v)}</b></span><input type="range" min={min} max={max} step={stepv} value={v} onChange={e => set(+e.target.value)} style={{ '--p': `${(v - min) / (max - min) * 100}%` }} /></label>)
  return (
    <div className="rcalc">
      <div className="rc-in">
        {rng('Trading capital', cap, setCap, 10000, 1000000, 5000, v => '₹' + v.toLocaleString('en-IN'))}
        {rng('Risk per trade', risk, setRisk, .25, 5, .25, v => v + '%')}
        <div className="rc-two">
          <label className="rc-num"><span>Entry price (₹)</span><input type="number" value={entry} onChange={e => setEntry(+e.target.value || 0)} /></label>
          <label className="rc-num"><span>Stop-loss (₹)</span><input type="number" value={stop} onChange={e => setStop(+e.target.value || 0)} /></label>
        </div>
        {rng('Reward : risk', rr, setRr, 1, 5, .5, v => `${v} : 1`)}
      </div>
      <div className="rc-out">
        <div className="rc-big"><span>Position size</span><b>{qty.toLocaleString('en-IN')}</b><small>shares</small></div>
        <div className="rc-grid">
          <div><span>Max loss</span><b className="dn">₹{fmt(qty * perShare, 0)}</b></div>
          <div><span>Target price</span><b>₹{fmt(target, 2)}</b></div>
          <div><span>Potential gain</span><b className="up">₹{fmt(profit, 0)}</b></div>
          <div><span>Capital used</span><b>{cap ? Math.round(value / cap * 100) : 0}%</b></div>
        </div>
        <div className="rc-bar" aria-hidden="true">
          <div className="dn" style={{ flex: 1 }}><span>Stop · −1R</span></div>
          <div className="mid"><span>Entry</span></div>
          <div className="up" style={{ flex: rr }}><span>Target · +{rr}R</span></div>
        </div>
        <p className={'rc-msg' + (tooBig ? ' warn' : '')}>{perShare === 0 ? 'Set a stop-loss different from your entry.' : tooBig ? 'This position needs more capital than you have. Widen nothing — reduce size or skip the trade.' : `If the stop is hit you lose ${risk}% of your capital — and you can survive ${Math.floor(100 / risk)} losing trades in a row.`}</p>
      </div>
    </div>
  )
}

/* ─────────────── Candlestick pattern explorer + quiz ─────────────── */
const PATTERNS = [
  { n: 'Hammer', bias: 'Bullish', c: [[60, 62, 40, 52], [52, 54, 34, 40], [40, 46, 10, 44]], d: 'A small body near the top with a long lower wick. Sellers pushed price down, but buyers took it back by the close. Most meaningful after a fall.' },
  { n: 'Bullish Engulfing', bias: 'Bullish', c: [[62, 64, 44, 46], [46, 48, 30, 34], [32, 66, 30, 64]], d: 'A large green candle completely covers the previous red body. Buyers overpowered the sellers from the prior session.' },
  { n: 'Shooting Star', bias: 'Bearish', c: [[30, 44, 28, 42], [42, 56, 40, 54], [54, 90, 50, 52]], d: 'A small body near the low with a long upper wick. Buyers pushed up, sellers rejected the high. Most meaningful after a rally.' },
  { n: 'Bearish Engulfing', bias: 'Bearish', c: [[30, 46, 28, 44], [44, 60, 42, 58], [62, 64, 26, 28]], d: 'A large red candle swallows the previous green body. Sellers took control after an up move.' },
  { n: 'Doji', bias: 'Neutral', c: [[40, 52, 38, 50], [50, 60, 48, 58], [56, 72, 40, 56]], d: 'Open and close are almost equal. Buyers and sellers are balanced — indecision. Wait for the next candle to confirm direction.' },
]
export function PatternExplorer() {
  const [i, setI] = useState(0), [quiz, setQuiz] = useState(false), [q, setQ] = useState(() => Math.floor(Math.random() * PATTERNS.length)), [ans, setAns] = useState(null), [score, setScore] = useState([0, 0])
  const P = quiz ? PATTERNS[q] : PATTERNS[i]
  const pick = b => { if (ans) return; const ok = b === P.bias; setAns(ok ? 'ok' : 'no'); setScore(([a, t]) => [a + (ok ? 1 : 0), t + 1]) }
  const next = () => { setAns(null); setQ(x => { let n; do { n = Math.floor(Math.random() * PATTERNS.length) } while (n === x); return n }) }
  return (
    <div className="pexp">
      <div className="px-tabs">
        <button className={!quiz ? 'on' : ''} onClick={() => setQuiz(false)}>Explore patterns</button>
        <button className={quiz ? 'on' : ''} onClick={() => { setQuiz(true); setAns(null) }}>Test yourself {score[1] > 0 && <small>{score[0]}/{score[1]}</small>}</button>
      </div>
      <div className="px-body">
        <div className="px-stage">
          <svg viewBox="0 0 240 200" key={P.n + quiz + q}>
            {[40, 80, 120, 160].map(y => <line key={y} x1="0" x2="240" y1={y} y2={y} stroke="rgba(255,255,255,.06)" />)}
            {P.c.map(([o, h, l, c], k) => {
              const vals = P.c.flat(), mn = Math.min(...vals), mx = Math.max(...vals), Yv = v => 180 - (v - mn) / (mx - mn) * 160, X = 50 + k * 70, up = c >= o, col = k === 2 ? (up ? '#BA962C' : '#7A7A7A') : (up ? 'rgba(186, 150, 44,.45)' : 'rgba(122,122,122,.45)')
              return <g key={k} className="px-c" style={{ animationDelay: `${k * .18}s` }}>
                <line x1={X} x2={X} y1={Yv(h)} y2={Yv(l)} stroke={col} strokeWidth="3" />
                <rect x={X - 18} width="36" y={Yv(Math.max(o, c))} height={Math.max(4, Math.abs(Yv(o) - Yv(c)))} rx="3" fill={col} />
              </g>
            })}
            {(!quiz || ans) && <circle cx="190" cy="100" r="70" fill="none" stroke="#E8E8E8" strokeWidth="2" strokeDasharray="6 5" className="px-ring" />}
          </svg>
        </div>
        <div className="px-info">
          {!quiz ? <>
            <div className="px-list">{PATTERNS.map((p, k) => <button key={p.n} className={k === i ? 'on' : ''} onClick={() => setI(k)}>{p.n}</button>)}</div>
            <span className={'px-bias ' + P.bias.toLowerCase()}>{P.bias}</span>
            <h3>{P.n}</h3><p>{P.d}</p>
          </> : <>
            <span className="px-q">Look at the highlighted last candle. What's the bias?</span>
            <div className="px-ans">{['Bullish', 'Bearish', 'Neutral'].map(b => <button key={b} onClick={() => pick(b)} className={ans && b === P.bias ? 'right' : ans === 'no' && b !== P.bias ? 'dim' : ''}>{b}</button>)}</div>
            {ans && <div className={'px-fb ' + ans}><p><b>{ans === 'ok' ? 'Correct!' : 'Not quite.'}</b> It's a <b>{P.n}</b> — {P.d}</p><button className="btn btn-ink btn-sm" onClick={next}>Next pattern →</button></div>}
          </>}
        </div>
      </div>
    </div>
  )
}

/* ─────────────── World market sessions (real local time) ─────────────── */
const MKTS = [
  ['NSE / BSE', 'Mumbai', 'Asia/Kolkata', [9, 15], [15, 30]], ['MCX', 'Mumbai', 'Asia/Kolkata', [9, 0], [23, 30]],
  ['Tokyo', 'TSE', 'Asia/Tokyo', [9, 0], [15, 30]], ['London', 'LSE', 'Europe/London', [8, 0], [16, 30]],
  ['New York', 'NYSE', 'America/New_York', [9, 30], [16, 0]], ['Forex', '24 × 5', 'UTC', [0, 0], [24, 0]],
]
function zoned(tz, now) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false }).formatToParts(now).map(x => [x.type, x.value]))
  return { h: +p.hour % 24, m: +p.minute, wd: p.weekday }
}
export function MarketClock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(t) }, [])
  const ist = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', weekday: 'long', hour12: true }).format(now)
  return (
    <div className="mclock">
      <div className="mc-now"><span>Right now in India</span><b>{ist}</b></div>
      <div className="mc-list">{MKTS.map(([n, s, tz, [oh, om], [ch, cm]]) => {
        const z = zoned(tz, now), mins = z.h * 60 + z.m, wk = !['Sat', 'Sun'].includes(z.wd)
        const open = wk && mins >= oh * 60 + om && mins < ch * 60 + cm
        const pct = Math.max(0, Math.min(100, (mins - (oh * 60 + om)) / ((ch * 60 + cm) - (oh * 60 + om)) * 100))
        return <div key={n} className={'mc-row' + (open ? ' open' : '')}>
          <i /><div><b>{n}</b><small>{s} · local {String(z.h).padStart(2, '0')}:{String(z.m).padStart(2, '0')}</small></div>
          <div className="mc-bar"><span style={{ width: open ? pct + '%' : 0 }} /></div>
          <em>{open ? 'Open' : 'Closed'}</em>
        </div>
      })}</div>
      <p className="mc-note">Regular session hours; exchange holidays not shown.</p>
    </div>
  )
}

/* ─────────────── Video bento gallery ─────────────── */
export function VideoBento({ items }) {
  const [play, setPlay] = useState(null)
  return (
    <>
      <div className="vbento">{items.map((v, i) => (
        <button key={v.src} className={'vb-it vb-' + i} onClick={() => setPlay(v.src)}
          onMouseEnter={e => e.currentTarget.querySelector('video')?.play().catch(() => { })}>
          <video src={v.src} poster={v.poster} muted loop playsInline autoPlay preload="metadata" />
          <span className="vb-ov"><span className="vb-tag">{v.tag}</span><b>{v.title}</b><small>{v.sub}</small></span>
          <span className="vb-play" aria-hidden="true">▶</span>
        </button>))}</div>
      {play && <div className="video-modal" onClick={() => setPlay(null)}>
        <button className="x" aria-label="Close video">×</button>
        <div className="box" onClick={e => e.stopPropagation()}><VideoPlayer src={play} autoPlay /></div>
      </div>}
    </>
  )
}

/* ─────────────── Cursor spotlight (for hero) ─────────────── */
export function useSpotlight() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current; if (!el) return
    const m = e => { const r = el.getBoundingClientRect(); el.style.setProperty('--sx', `${e.clientX - r.left}px`); el.style.setProperty('--sy', `${e.clientY - r.top}px`) }
    el.addEventListener('mousemove', m); return () => el.removeEventListener('mousemove', m)
  }, [])
  return ref
}

/* ═════════ Reference-style interactions (gold) ═════════ */

/* Scroll-linked rise: element tilts back and straightens as you scroll */
export function ScrollRise({ children, className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current; if (!el) return; let raf
    const f = () => {
      raf = null; const r = el.getBoundingClientRect(), vh = innerHeight
      const p = Math.max(0, Math.min(1, (vh - r.top) / (vh * .9)))
      el.style.setProperty('--rx', `${(1 - p) * 26}deg`); el.style.setProperty('--sc', `${.86 + p * .14}`); el.style.setProperty('--ty', `${(1 - p) * 40}px`); el.style.setProperty('--op', `${.35 + p * .65}`)
    }
    const on = () => { raf ??= requestAnimationFrame(f) }
    f(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on) }
  }, [])
  return <div className={'srise ' + className}><div ref={ref} className="srise-in">{children}</div></div>
}

/* Platform mock for the hero */
const WATCH = [['NIFTY 50', 24320.5], ['BANKNIFTY', 52240.8], ['SENSEX', 80115.2], ['GOLD', 76840], ['SILVER', 91250], ['USD/INR', 84.62], ['CRUDE', 5920]]
export function PlatformMock() {
  const [rows, setRows] = useState(() => WATCH.map(([n, p]) => ({ n, p, b: p, d: 0 })))
  useEffect(() => {
    const t = setInterval(() => setRows(rs => rs.map(r => { const p = r.p * (1 + (Math.random() - .5) * .0014); return { ...r, p, d: Math.random() < .5 ? 0 : p > r.p ? 1 : -1 } })), 1100)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="pmock">
      <div className="pm-top">
        <span className="pm-dots"><i /><i /><i /></span>
        <span className="pm-search">⌕ Search instruments</span>
        <span className="pm-tabs"><b>Chart</b><span>Journal</span><span>Risk</span><span>Lessons</span></span>
        <span className="pm-user">Learner · Demo</span>
      </div>
      <div className="pm-body">
        <aside className="pm-watch">
          <div className="pm-h">Watchlist</div>
          {rows.map(r => { const ch = (r.p / r.b - 1) * 100; return (
            <div key={r.n} className={'pm-row ' + (r.d > 0 ? 'fu' : r.d < 0 ? 'fd' : '')}>
              <span>{r.n}</span><b>{fmt(r.p, r.b < 100 ? 3 : 1)}</b><em className={ch >= 0 ? 'up' : 'dn'}>{ch >= 0 ? '+' : ''}{ch.toFixed(2)}%</em>
            </div>) })}
        </aside>
        <div className="pm-chart"><LiveChart height={250} /></div>
        <aside className="pm-side">
          <div className="pm-h">Today's lesson</div>
          <div className="pm-lesson"><span className="live-dot">LIVE</span><b>Price action: breakout & retest</b><small>Market Educator · 7:00 PM</small><div className="pm-prog"><i style={{ width: '62%' }} /></div></div>
          <div className="pm-h" style={{ marginTop: 14 }}>Risk check</div>
          <div className="pm-risk"><span>Risk / trade</span><b>1.0%</b></div>
          <div className="pm-risk"><span>Reward : risk</span><b>2.0R</b></div>
          <div className="pm-risk"><span>Journal streak</span><b>12 days</b></div>
        </aside>
      </div>
    </div>
  )
}

/* Learning paths (like the reference's funding programs) */
const PATHS = {
  Recorded: [
    { t: 'Foundations', ph: 'Phase 1', d: 'How markets work, reading charts and protecting your capital before you place a trade.', bars: [['Lessons', 30, '30+'], ['Practice charts', 45, '45%'], ['Risk basics', 80, 'Core'], ['Pace', 100, 'Your own']] },
    { t: 'Strategy', ph: 'Phase 2', d: 'Price action, candlestick patterns and building a simple, written trading plan you can test.', bars: [['Lessons', 55, '40+'], ['Practice charts', 70, '70%'], ['Risk basics', 90, 'Applied'], ['Pace', 100, 'Your own']], feat: true },
    { t: 'Mastery', ph: 'Phase 3', d: 'Derivatives, multi-market analysis and reviewing your own trades with a journal.', bars: [['Lessons', 75, '50+'], ['Practice charts', 90, '90%'], ['Risk basics', 100, 'Advanced'], ['Pace', 100, 'Your own']] },
  ],
  'Live Training': [
    { t: 'Open Session', ph: 'Step 1', d: 'Join a free live session, meet a market educator and see how a Diago class runs.', bars: [['Live hours', 10, '1 hr'], ['Q&A time', 40, '20 min'], ['Batch size', 100, 'Open'], ['Recording', 100, 'Yes']] },
    { t: 'Live Batch', ph: 'Step 2', d: 'A multi-week batch with a mentor: live charts, homework and questions answered in real time.', bars: [['Live hours', 70, '20+ hrs'], ['Q&A time', 80, 'Every class'], ['Batch size', 40, '40 seats'], ['Recording', 100, 'Yes']], feat: true },
    { t: '1-on-1 Mentorship', ph: 'Step 3', d: 'Build and review your personal trading plan with a market educator. Limited spots each batch.', bars: [['Live hours', 90, 'Custom'], ['Q&A time', 100, 'Unlimited'], ['Batch size', 8, '1 learner'], ['Recording', 100, 'Yes']] },
  ],
}
export function PathCards({ onPick }) {
  const [tab, setTab] = useState('Recorded'), ref = useRef(null), seen = useInView(ref, .2)
  return (
    <div ref={ref} className={'paths' + (seen ? ' in' : '')}>
      <div className="pt-tabs">{Object.keys(PATHS).map(k => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{k}</button>)}</div>
      <div className="pt-grid" key={tab}>{PATHS[tab].map((p, i) => (
        <div key={p.t} className={'pt-card' + (p.feat ? ' feat' : '')} style={{ animationDelay: `${i * .08}s` }}>
          <div className="pt-head"><span>{p.t}</span></div>
          <div className="pt-body">
            <div className="pt-ph">{p.ph}</div>
            <p>{p.d}</p>
            {p.bars.map(([l, v, lab], k) => (
              <div className="pt-bar" key={l}><div className="pt-l"><i />{l}<b>{lab}</b></div><div className="pt-track"><span style={{ width: seen ? v + '%' : 0, transitionDelay: `${.2 + k * .12 + i * .1}s` }} /></div></div>
            ))}
          </div>
        </div>))}</div>
      <div className="center" style={{ marginTop: 34 }}>{onPick}</div>
    </div>
  )
}

/* Why Diago card with 3D bars + light sweep */
export function WhyBars() {
  const ref = useRef(null), seen = useInView(ref, .3)
  const H = [34, 46, 40, 58, 52, 70, 64, 86, 100]
  return (
    <div ref={ref} className={'wbars' + (seen ? ' in' : '')} aria-hidden="true">
      {H.map((h, i) => <span key={i} style={{ height: seen ? h + '%' : '6%', transitionDelay: `${i * .07}s` }} className={i === H.length - 1 ? 'hi' : ''} />)}
      <i className="sweep" />
      {Array.from({ length: 18 }).map((_, i) => <em key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 90}%`, animationDelay: `${i * .3}s` }} />)}
    </div>
  )
}

/* Feature tile with cursor-follow glow border */
export function GlowCard({ icon, title, children }) {
  const ref = useRef(null)
  const m = e => { const r = ref.current.getBoundingClientRect(); ref.current.style.setProperty('--gx', `${e.clientX - r.left}px`); ref.current.style.setProperty('--gy', `${e.clientY - r.top}px`) }
  return <div ref={ref} className="gcard" onMouseMove={m}><span className="gc-ic">{icon}</span><div><b>{title}</b><p>{children}</p></div></div>
}

/* Testimonials carousel — centre card in focus */
export function TestiCarousel({ items, onPlay }) {
  const [i, setI] = useState(0), n = items.length, hold = useRef(false)
  useEffect(() => { const t = setInterval(() => { if (!hold.current) setI(x => (x + 1) % n) }, 5000); return () => clearInterval(t) }, [n])
  const go = d => setI(x => (x + d + n) % n)
  let sx = null
  return (
    <div className="tcar" onMouseEnter={() => hold.current = true} onMouseLeave={() => hold.current = false}
      onTouchStart={e => sx = e.touches[0].clientX} onTouchEnd={e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); sx = null }}>
      <div className="tc-stage">{items.map((t, k) => {
        let off = k - i; if (off > n / 2) off -= n; if (off < -n / 2) off += n
        const vis = Math.abs(off) <= 1
        return (
          <div key={k} className={'tc-card' + (off === 0 ? ' on' : '')} style={{ transform: `translateX(${off * 104}%) scale(${off === 0 ? 1 : .9})`, opacity: vis ? (off === 0 ? 1 : .35) : 0, pointerEvents: vis ? 'auto' : 'none' }} onClick={() => off !== 0 && setI(k)}>
            <q>{t.quote}</q>
            <div className="tc-who"><span className="tc-av">{t.name[0]}</span><div><b>{t.name}</b><small>{t.course}</small></div>
              {t.video && <button className="tc-play" onClick={e => { e.stopPropagation(); onPlay?.(t.video) }} aria-label="Play video testimonial">▶ Watch</button>}</div>
          </div>)
      })}</div>
      <div className="tc-ctl"><button onClick={() => go(-1)} aria-label="Previous">‹</button><span>{items.map((_, k) => <i key={k} className={k === i ? 'on' : ''} onClick={() => setI(k)} />)}</span><button onClick={() => go(1)} aria-label="Next">›</button></div>
    </div>
  )
}

/* Globe with connected tools */
export function ToolsGlobe() {
  const tools = ['Live chart', 'Risk calculator', 'Trading journal', 'Market clock', 'Pattern quiz']
  return (
    <div className="tglobe">
      <video src="/media/videos/globe-loop.mp4" autoPlay muted loop playsInline poster="/media/posters/globe-loop.jpg" />
      <div className="tg-nodes">{tools.map((t, i) => <span key={t} className="tg-node" style={{ top: `${14 + i * 17}%`, animationDelay: `${i * .4}s` }}><i />{t}</span>)}</div>
    </div>
  )
}
