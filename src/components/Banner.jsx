import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function Banner({ className, label, messages, to, linkText }) {
  const [paused, setPaused] = useState(false)
  return (
    <section className={`running-banner ${className}${paused ? ' banner-paused' : ''}`} aria-label={label}>
      <div className="banner-inner shell">
        <span className="banner-label"><span className="banner-dot" /> {label}</span>
        <div className="banner-window">
          <div className="banner-track">
            {[0, 1].map(copy => <div key={copy} className="banner-message-group" aria-hidden={copy === 1}>{messages.map(m => <span key={m} className="banner-message">{m}</span>)}</div>)}
          </div>
        </div>
        <Link className="banner-link" to={to}>{linkText} →</Link>
        <button className="banner-pause" type="button" aria-label={(paused ? 'Resume ' : 'Pause ') + label} aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? '▶' : 'Ⅱ'}</button>
      </div>
    </section>
  )
}
