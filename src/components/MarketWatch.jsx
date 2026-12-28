import { useState } from 'react'
import market from '../data/markets.json'

const frames = ['1H', '4H', '1D', '1W']

function Chart({ pair, seed }) {
  let previous = 27
  const values = Array.from({ length: 39 }, (_, i) => {
    const close = 25 + i * 1.12 + Math.sin(i * 0.43 + seed) * 5 + Math.sin(i * 1.8 + seed) * 2.8
    const open = previous
    previous = close
    return { open, close, high: Math.max(open, close) + 1.8 + (i % 3) * 0.6, low: Math.min(open, close) - 1.7 - (i % 4) * 0.4 }
  })
  const y = n => 211 - (n - 15) * 3.25
  const last = y(values[values.length - 1].close)
  const font = { fontSize: 10, fontFamily: 'Segoe UI, Arial' }
  return (
    <svg viewBox="0 0 480 236" role="img" aria-label="Illustrative candlestick price chart">
      {[0, 1, 2, 3, 4, 5].map(i => <g key={i}>
        <line x1="0" y1={12 + i * 38} x2="425" y2={12 + i * 38} stroke="#2b3550" strokeDasharray="3 4" />
        <text x="432" y={16 + i * 38} fill="#8b99b4" {...font}>{(pair.price * (1 + (2.5 - i) * 0.00055)).toFixed(pair.digits)}</text>
      </g>)}
      {[0, 1, 2, 3, 4, 5, 6, 7].map(i => <line key={i} x1={8 + i * 58} y1="0" x2={8 + i * 58} y2="210" stroke="#263149" />)}
      {values.map((v, i) => {
        const x = 7 + i * 10.55
        const color = v.close >= v.open ? '#46dcb2' : '#f47789'
        return <g key={i}>
          <line x1={x} y1={y(v.high)} x2={x} y2={y(v.low)} stroke={color} strokeWidth="1.4" />
          <rect x={x - 3.2} y={Math.min(y(v.open), y(v.close))} width="6.4" height={Math.max(2, Math.abs(y(v.open) - y(v.close)))} rx="1" fill={color} />
        </g>
      })}
      <line x1="0" y1={last} x2="425" y2={last} stroke="#55dabb" strokeDasharray="4 4" opacity=".65" />
      {['09:00', '12:00', '15:00', '18:00'].map((t, i) => <text key={t} x={12 + i * 111} y="233" fill="#8190aa" {...font}>{t}</text>)}
    </svg>
  )
}

const change = n => (n > 0 ? '+' : '') + n.toFixed(2) + '%'

export default function MarketWatch() {
  const [selected, setSelected] = useState(0)
  const [frame, setFrame] = useState('4H')
  const pair = market.pairs[selected]
  return (
    <>
      <section className="ticker" aria-label="Illustrative market prices">
        <div className="shell ticker-inner">
          <div className="ticker-label"><span className="pulse" /> Market watch <small>Sample prices</small></div>
          <div className="ticker-items">
            {market.pairs.map((p, i) => <button type="button" key={p.name} className="ticker-item" aria-pressed={i === selected} onClick={() => setSelected(i)}>
              <strong>{p.name}</strong><small>{p.price.toFixed(p.digits)} <span className={p.change >= 0 ? 'up' : 'down'}>{change(p.change)}</span></small>
            </button>)}
          </div>
        </div>
      </section>
      <div className="section shell">
        <div className="market-visual market-chart-panel">
          <div className="terminal">
            <div className="terminal-top"><div className="pair-title"><span className="pair-icon">{pair.symbol}</span><div><strong>{pair.name}</strong><small>{pair.full}</small></div></div><span className="demo-badge"><i /> DEMO</span></div>
            <div className="quote-row"><strong id="quote">{pair.price.toFixed(pair.digits)}</strong><span id="change" className={pair.change >= 0 ? 'up' : 'down'}>{change(pair.change)}</span></div>
            <div className="chart-area"><Chart pair={pair} seed={frames.indexOf(frame) + selected * 3} /></div>
            <div className="chart-controls"><div className="timeframes" aria-label="Chart timeframe">{frames.map(f => <button type="button" key={f} className={f === frame ? 'selected' : ''} aria-pressed={f === frame} onClick={() => setFrame(f)}>{f}</button>)}</div><span>Sample data</span></div>
          </div>
        </div>
      </div>
    </>
  )
}
