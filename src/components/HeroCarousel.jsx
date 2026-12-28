import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

function Visual({ title, children, className, label }) {
  return (
    <div className={'slide-visual ' + className} aria-label={label}>
      <div className="visual-heading"><span className="visual-symbol">P</span><div><small>PARVA ACADEMY</small><strong>{title}</strong></div></div>
      {children}
    </div>
  )
}

const slides = [
  <>
    <div className="hero-copy">
      <div className="eyebrow"><span className="pulse" /> PROFESSIONAL TRADING EDUCATION</div>
      <h1>Trade with<br /><span>clarity.</span></h1>
      <p className="hero-description">Explore forex and financial markets through structured courses, practical chart studies and guided learning at Parva Academy.</p>
      <div className="hero-features"><span>Structured courses</span><span>Mentor guidance</span><span>Risk awareness</span></div>
      <div className="hero-actions"><Link to="/courses" className="button primary">Explore courses →</Link><Link className="button secondary" to="/contact?interest=Mentor support">Talk to a mentor</Link></div>
      <div className="hero-note"><span className="check-circle">✓</span> Beginner to advanced learning paths</div>
    </div>
  </>,
  <>
    <div className="hero-copy">
      <div className="eyebrow"><span className="pulse" /> PARVA ACADEMY · COURSE PATHWAYS</div>
      <h2 className="hero-title">Learn with<br /><span>structure.</span></h2>
      <p className="hero-description">Choose from free foundations and paid specialist courses, with clear syllabuses designed for every learning stage.</p>
      <div className="hero-actions"><Link className="button primary" to="/courses">Explore courses →</Link><Link className="button secondary" to="/pricing">View course fees</Link></div>
      <div className="hero-note"><span className="check-circle">✓</span> Free and paid learning options</div>
    </div>
    <Visual title="Learning pathways" className="learning-visual" label="Course pathway illustration">
      {[['01', 'Foundations', 'Currency markets and core concepts', 'Free'], ['02', 'Specialist study', 'Technical and fundamental analysis', 'Paid'], ['03', 'Advanced skills', 'Scenario planning and review', 'Paid']].map(([n, title, text, tag]) =>
        <div key={n} className="visual-step"><span>{n}</span><div><strong>{title}</strong><small>{text}</small></div><i>{tag}</i></div>)}
    </Visual>
  </>,
  <>
    <div className="hero-copy">
      <div className="eyebrow"><span className="pulse" /> PARVA ACADEMY · MENTORSHIP</div>
      <h2 className="hero-title">Study with<br /><span>guidance.</span></h2>
      <p className="hero-description">Explore mentor-led learning, chart discussions and practical study support tailored to your educational goals.</p>
      <div className="hero-actions"><Link className="button primary" to="/contact?interest=Mentor support">Enquire about mentoring →</Link><Link className="button secondary" to="/services">Explore services</Link></div>
      <div className="hero-note"><span className="check-circle">✓</span> Individual and group learning options</div>
    </div>
    <Visual title="Mentor support" className="mentor-visual" label="Mentorship learning plan illustration">
      <div className="mentor-plan">
        {['Discuss learning goals', 'Review chart observations', 'Plan next study topics'].map((text, i) => <div key={text} className="plan-line"><b>0{i + 1}</b><span>{text}</span></div>)}
      </div>
      <div className="visual-footer">Guided educational support</div>
    </Visual>
  </>
]

export default function HeroCarousel() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [hover, setHover] = useState(false)
  const go = i => setIndex((i + slides.length) % slides.length)

  useEffect(() => {
    if (paused || hover) return
    const timer = setTimeout(() => go(index + 1), 10000)
    return () => clearTimeout(timer)
  }, [index, paused, hover])

  return (
    <section id="home" className="hero" aria-roledescription="carousel" aria-label="Parva Academy highlights"
      onPointerEnter={e => e.pointerType === 'mouse' && setHover(true)} onPointerLeave={() => setHover(false)}>
      <video className="hero-video" src="/media/hero-loop.mp4" poster="/media/hero-loop.jpg" autoPlay muted loop playsInline aria-hidden="true" />
      <div className="hero-grid shell hero-slide hero-slide-enter" key={index}>{slides[index]}</div>
      <div className="hero-controls shell" aria-label="Slide controls">
        <div className="slide-dots">{slides.map((_, i) => <button key={i} type="button" aria-label={`Show slide ${i + 1}`} aria-current={i === index ? 'true' : undefined} onClick={() => go(i)} />)}</div>
        <span className="slide-count" aria-hidden="true">0{index + 1} / 0{slides.length}</span>
        <div className="slide-arrows">
          <button type="button" aria-label="Previous slide" onClick={() => go(index - 1)}>←</button>
          <button type="button" aria-label="Next slide" onClick={() => go(index + 1)}>→</button>
          <button type="button" aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} onClick={() => setPaused(!paused)}>{paused ? '▶' : 'Ⅱ'}</button>
        </div>
      </div>
    </section>
  )
}
