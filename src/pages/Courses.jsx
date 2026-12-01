import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import * as api from '../services/api'
import { CourseCard, Arrow, inr, useTitle } from '../components/ui'
import { AdSlot, NativeAd } from '../components/Ads'

export default function Courses() {
  useTitle('Courses')
  const [params, setParams] = useSearchParams()
  const type = params.get('type') || '', level = params.get('level') || '', category = params.get('category') || ''
  const [q, setQ] = useState(''), [courses, setCourses] = useState(null), [bundles, setBundles] = useState([])
  useEffect(() => { api.getBundles().then(setBundles) }, [])
  useEffect(() => { if (type !== 'bundle') api.getCourses({ type, level, category, q }).then(setCourses) }, [type, level, category, q])
  const set = (k, v) => { const p = new URLSearchParams(params); v ? p.set(k, v) : p.delete(k); setParams(p, { replace: true }) }

  const cards = []
  ;(courses || []).forEach((c, i) => { cards.push(<CourseCard key={c.id} c={c} i={i} />); if (i === 2) cards.push(<NativeAd key="ad1" index={0} />); if (i === 6) cards.push(<NativeAd key="ad2" index={1} />) })

  return (
    <>
      <header className="phead"><div className="wrap">
        <span className="kicker"><b>Catalogue</b> · Indian &amp; international markets</span>
        <h1>Courses <em>&amp; bundles.</em></h1>
        <p>Live cohorts, recorded courses and value bundles across Indian and international markets. The first lesson of every course is free to preview.</p>
      </div></header>
      <div className="wrap">
        <div className="filters">
          {[['', 'All'], ['live', 'Live'], ['recorded', 'Recorded'], ['bundle', 'Bundles']].map(([v, l]) =>
            <button key={l} className={'chip' + (type === v ? ' on' : '')} onClick={() => set('type', v)}>{l}</button>)}
          {type !== 'bundle' && <>
            <select value={level} onChange={e => set('level', e.target.value)} aria-label="Level"><option value="">All levels</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select>
            <select value={category} onChange={e => set('category', e.target.value)} aria-label="Topic"><option value="">All topics</option>{api.getCategories().map(c => <option key={c}>{c}</option>)}</select>
            <input className="search" placeholder="Search courses…" value={q} onChange={e => setQ(e.target.value)} aria-label="Search" />
          </>}
        </div>

        <div className="layout-side">
          {type === 'bundle' ? (
            <div className="cgrid" style={{ gridTemplateColumns: '1fr' }}>
              {bundles.map(b => (
                <div key={b.id} className="card rv" style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 32, alignItems: 'center', background: b.featured ? 'var(--noir)' : undefined, color: b.featured ? 'var(--bone)' : undefined }}>
                  <div>
                    <span className={'tag ' + (b.featured ? 'gold' : '')}>{b.featured ? 'Best value' : b.level}</span>
                    <h3 style={{ fontSize: 40, margin: '14px 0 8px' }}>{b.title}</h3>
                    <p style={{ opacity: .7 }}>{b.description}</p>
                    <p className="mono" style={{ fontSize: 12, marginTop: 14, opacity: .7 }}>{b.courseIds.map(id => api.getCourseSync(id).title).join(' · ')}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="price" style={{ fontSize: 44 }}>{inr(b.price)}</div>
                    <div className="ind" style={{ margin: '6px 0 18px' }}><s>{inr(b.mrp)}</s> · save {Math.round((1 - b.price / b.mrp) * 100)}%</div>
                    <Link to={`/checkout/bundle/${b.id}`} className={'btn ' + (b.featured ? 'btn-gold' : 'btn-ink')}>Choose <Arrow /></Link>
                  </div>
                </div>))}
            </div>
          ) : courses === null ? <div className="loader">Loading…</div>
            : <div className="cgrid">{cards.length ? cards : <div className="empty"><h3>No courses found</h3><p>Try a different filter or search.</p></div>}</div>}

          <aside className="aside">
            <div className="card"><span className="kicker">Not sure where to start?</span><h4 style={{ marginTop: 10 }}>The Beginner Bundle</h4><p className="muted" style={{ fontSize: 14.5, marginBottom: 18 }}>Market basics, candlesticks and risk management, together.</p><Link to="/checkout/bundle/beginner-bundle" className="btn btn-ink btn-sm">See bundle <Arrow /></Link></div>
            <AdSlot type="box" />
            <AdSlot type="box" />
          </aside>
        </div>
      </div>
    </>
  )
}
