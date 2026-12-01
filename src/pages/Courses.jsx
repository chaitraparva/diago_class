import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import * as api from '../services/api'
import { CourseCard, Arrow, inr, useTitle } from '../components/ui'
import { PageHero, SecHead, VideoTestimonials, ThreeThings, CtaBand, FormatsPricing } from '../components/Sections'
import { V, P, img } from '../data/media'

export default function Courses() {
  useTitle('Courses')
  const [params, setParams] = useSearchParams()
  const type = params.get('type') || '', level = params.get('level') || '', category = params.get('category') || ''
  const [q, setQ] = useState(''), [courses, setCourses] = useState(null), [bundles, setBundles] = useState([]), [show, setShow] = useState(6)
  useEffect(() => { api.getBundles().then(setBundles) }, [])
  useEffect(() => { if (type !== 'bundle') api.getCourses({ type, level, category, q }).then(setCourses); setShow(6) }, [type, level, category, q])
  const set = (k, v) => { const p = new URLSearchParams(params); v ? p.set(k, v) : p.delete(k); setParams(p, { replace: true }) }
  const BPH = [P.bookLaptop, P.multiScreens, P.goldCoins]

  return (
    <>
      <PageHero video={V.analyst} crumbs={[['/', 'Home'], [null, 'Courses']]}
        title={<>Our Courses For<br /><em>Zero to Your First</em> Steps Of<br />Financial Learning.</>}
        sub="Live cohorts, recorded courses and value bundles across Indian and international markets. The first lesson of every course is free to preview."
        cta={<a href="#catalogue" className="btn btn-gold">Start Your Journey For Free <Arrow /></a>} />

      <section className="sec" id="catalogue">
        <div className="wrap">
          <SecHead pill="Our Courses">Everything You Need To Launch<br />Your <em>First Successful Trade.</em></SecHead>
          <div className="filters">
            {[['', 'All'], ['live', 'Live'], ['recorded', 'Recorded'], ['bundle', 'Bundles']].map(([v, l]) =>
              <button key={l} className={'chip' + (type === v ? ' on' : '')} onClick={() => set('type', v)}>{l}</button>)}
            {type !== 'bundle' && <>
              <select value={level} onChange={e => set('level', e.target.value)} aria-label="Level"><option value="">All levels</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select>
              <select value={category} onChange={e => set('category', e.target.value)} aria-label="Topic"><option value="">All topics</option>{api.getCategories().map(c => <option key={c}>{c}</option>)}</select>
              <input className="search" placeholder="Search courses…" value={q} onChange={e => setQ(e.target.value)} aria-label="Search" />
            </>}
          </div>

          {type === 'bundle' ? (
            <div className="bgrid">
              {bundles.map((b, i) => (
                <div key={b.id} className={'bundc rv' + (b.featured ? ' feat' : '')}>
                  <div className="bph"><img src={img(BPH[i % 3], 700, 380)} alt="" loading="lazy" /><span className="tag gold">{b.featured ? 'Best value' : b.level}</span></div>
                  <div className="bbd">
                    <h3>{b.title}</h3>
                    <p className="muted">{b.description}</p>
                    <ul className="dotl">{b.courseIds.map(id => <li key={id}>{api.getCourseSync(id).title}</li>)}</ul>
                    <div className="bfoot"><div><b className="price">{inr(b.price)}</b> <s className="muted">{inr(b.mrp)}</s><div className="ind">Save {Math.round((1 - b.price / b.mrp) * 100)}% · indicative fee</div></div>
                      <Link to={`/checkout/bundle/${b.id}`} className={'btn btn-sm ' + (b.featured ? 'btn-gold' : 'btn-line')}>Choose <Arrow /></Link></div>
                  </div>
                </div>))}
            </div>
          ) : courses === null ? <div className="loader">Loading…</div>
            : courses.length ? <>
              <div className="cgrid">{courses.slice(0, show).map((c, i) => <CourseCard key={c.id} c={c} i={i} />)}</div>
              {show < courses.length && <div className="center" style={{ marginTop: 40 }}><button className="btn btn-gold" onClick={() => setShow(s => s + 6)}>Load More</button></div>}
            </> : <div className="empty"><h3>No courses found</h3><p>Try a different filter or search.</p></div>}
        </div>
      </section>

      <VideoTestimonials />
      <FormatsPricing />
      <ThreeThings />
      <CtaBand />
    </>
  )
}
