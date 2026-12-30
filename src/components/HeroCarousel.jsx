import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import BannerArt from './BannerArt.jsx'
import CourseExplorer from './CourseExplorer.jsx'

const slides = [
  { art: 'desk', title: <>Your <em>trading edge</em> starts here</>, text: 'Explore financial markets through structured courses, practical chart studies and guided learning.', actions: [['Explore courses', '/courses'], ['Talk to a mentor', '/contact?interest=Mentor support']] },
  { art: 'path', title: <>Learn with <em>structure.</em> Any day.</>, text: 'Choose from free foundations and paid specialist courses, with clear syllabuses for every learning stage.', actions: [['Explore courses', '/courses'], ['View course fees', '/pricing']] },
  { art: 'mentor', title: <>Study with <em>guidance</em> wherever you are</>, text: 'Mentor-led learning, chart discussions and practical study support tailored to your goals.', actions: [['Enquire about mentoring', '/contact?interest=Mentor support'], ['Explore services', '/services']] }
]

export default function HeroCarousel() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [hover, setHover] = useState(false)
  const [exploring, setExploring] = useState(false)
  const go = i => setIndex((i + slides.length) % slides.length)

  useEffect(() => {
    if (paused || hover || exploring) return
    const timer = setTimeout(() => go(index + 1), 7000)
    return () => clearTimeout(timer)
  }, [index, paused, hover, exploring])

  const s = slides[index]
  return (
    <section id="home" className={'banner-hero banner-' + s.art} aria-roledescription="carousel" aria-label="Parva Academy highlights"
      onPointerEnter={e => e.pointerType === 'mouse' && setHover(true)} onPointerLeave={() => setHover(false)}>
      <div className="banner-slide" key={index}>
        <BannerArt type={s.art} />
        <div className="shell banner-copy">
          <h1>{s.title}</h1>
          <p>{s.text}</p>
          <div className="banner-actions">{s.actions.map(([label, to], i) => to === '/courses'
            ? <button key={label} type="button" className="pill pill-solid" onClick={() => setExploring(true)}>{label} ›</button>
            : <Link key={label} className={i ? 'pill pill-line' : 'pill pill-solid'} to={to}>{label} ›</Link>)}</div>
        </div>
      </div>
      {exploring && <CourseExplorer onClose={() => setExploring(false)} />}
      <button type="button" className="banner-arrow prev" aria-label="Previous banner" onClick={() => go(index - 1)}>‹</button>
      <button type="button" className="banner-arrow next" aria-label="Next banner" onClick={() => go(index + 1)}>›</button>
      <div className="banner-dots">
        {slides.map((_, i) => <button key={i} type="button" aria-label={`Show banner ${i + 1}`} aria-current={i === index ? 'true' : undefined} onClick={() => go(i)} />)}
        <button type="button" className="banner-play" aria-label={paused ? 'Play banners' : 'Pause banners'} onClick={() => setPaused(!paused)}>{paused ? '▶' : 'Ⅱ'}</button>
      </div>
    </section>
  )
}
