import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import * as api from '../services/api'
import { Art, Arrow, Loader, useTitle } from '../components/ui'
import { AdSlot } from '../components/Ads'
import { CtaBand, SecHead, BgVideo } from '../components/Sections'
import { P, V, img, blogPhoto } from '../data/media'
import { BlogCard } from './Home'
import NotFound from './NotFound'

const fd = d => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

export function BlogList() {
  useTitle('Blogs')
  const [p, setP] = useSearchParams(), cat = p.get('category') || ''
  const [all, setAll] = useState(null), [q, setQ] = useState(''), [page, setPage] = useState(1)
  useEffect(() => { api.getBlogs().then(setAll) }, [])
  useEffect(() => setPage(1), [cat, q])
  if (!all) return <Loader />
  const cats = [...new Set(all.map(b => b.category))]
  const list = all.filter(b => (!cat || b.category === cat) && (!q || (b.title + b.excerpt).toLowerCase().includes(q.toLowerCase())))
  const per = 6, pages = Math.max(1, Math.ceil(list.length / per)), shown = list.slice((page - 1) * per, page * per)
  const [f1, f2, f3] = all
  const ph = b => b.image || img(blogPhoto(b.id), 900, 560)
  return (
    <>
      <header className="bhero">
        <img className="bhero-bg" src={img(P.traderScreens, 1800)} alt="" />
        <div className="bhero-shade" />
        <div className="wrap bhero-in">
          <div className="crumbs-f"><Link to="/">Home</Link> › <b>Blogs</b></div>
          <h1>Market Insights.<br /><em>Smarter Decisions.</em></h1>
          <p>Short, practical articles on market basics, risk and trading psychology for Indian and international markets.</p>
          <a href="#articles" className="btn btn-gold">Explore Articles <Arrow /></a>
        </div>
      </header>

      <section className="sec">
        <div className="wrap">
          <SecHead pill="Featured Posts">Insights, Ideas, Stories &amp; Inspiration<br />That <em>Spark New Perspectives.</em></SecHead>
          {f1 && <div className="bfeat">
            <Link to={'/blog/' + f1.id} className="bf-main rv"><img src={ph(f1)} alt="" /><div className="bf-in"><span className="bf-meta">{fd(f1.date)} · {f1.readTime}</span><h3>{f1.title}</h3><p>{f1.excerpt}</p><span className="link">Read Article →</span></div></Link>
            <div className="bf-side">{[f2, f3].filter(Boolean).map(b => <Link key={b.id} to={'/blog/' + b.id} className="bf-s rv"><img src={ph(b)} alt="" /><div><span className="cat">{b.category}</span><h4>{b.title}</h4><span className="link">Read Article →</span></div></Link>)}</div>
          </div>}
        </div>
      </section>

      <section className="sec" id="articles" style={{ paddingTop: 20 }}>
        <div className="wrap">
          <SecHead pill="Explore By Category">Explore Stories That Interest You,<br />Broaden <em>Your Perspective.</em></SecHead>
          <div className="bbar">
            <div className="cats">
              <button className={'chip' + (!cat ? ' on' : '')} onClick={() => setP({})}>All</button>
              {cats.map(c => <button key={c} className={'chip' + (cat === c ? ' on' : '')} onClick={() => setP({ category: c })}>{c}</button>)}
            </div>
            <input className="search" placeholder="Search blogs…" value={q} onChange={e => setQ(e.target.value)} aria-label="Search blogs" />
          </div>
          <div className="blog-grid">{shown.map(b => <BlogCard key={b.id} b={b} />)}</div>
          {!list.length && <div className="empty"><h3>No articles found</h3></div>}
          {pages > 1 && <div className="pager"><button disabled={page === 1} onClick={() => setPage(page - 1)}>‹</button>{Array.from({ length: pages }, (_, i) => <button key={i} className={page === i + 1 ? 'on' : ''} onClick={() => setPage(i + 1)}>{i + 1}</button>)}<button disabled={page === pages} onClick={() => setPage(page + 1)}>›</button></div>}
        </div>
      </section>
      <CtaBand />
    </>
  )
}

export function BlogPost() {
  const { id } = useParams()
  const [b, setB] = useState(undefined), [all, setAll] = useState([])
  useEffect(() => { setB(undefined); api.getBlog(id).then(setB); api.getBlogs().then(setAll) }, [id])
  useTitle(b?.title)
  if (b === undefined) return <Loader />
  if (!b) return <NotFound />
  const more = all.filter(x => x.id !== b.id).slice(0, 4)
  return (
    <>
      <header className="phead" style={{ paddingBottom: 24 }}><div className="wrap">
        <div className="crumbs-f"><Link to="/">Home</Link> › <Link to="/blog">Blogs</Link> › <b>{b.title}</b></div>
        <h1 style={{ maxWidth: 900 }}>{b.title}</h1>
        <div className="post-meta"><span className="cat">{b.category}</span><span>{b.author}</span><span>·</span><span>{fd(b.date)}</span><span>·</span><span>{b.readTime}</span></div>
      </div></header>
      <div className="wrap post">
        <article>
          <div className="cover"><img src={b.image || img(blogPhoto(b.id), 1400, 620)} alt="" /></div>
          <div className="prose">
            <p style={{ fontSize: 19, color: '#E8E8E8' }}>{b.excerpt}</p>
            {b.body.map((para, i) => <p key={i}>{para}</p>)}
            <p style={{ fontSize: 13.5, color: 'var(--mute)', borderTop: '1px solid var(--line)', paddingTop: 18, marginTop: 32 }}>This article is for education only and is not investment advice. Markets involve risk, including possible loss of capital.</p>
          </div>
        </article>
        <aside>
          <div className="card"><h4>Learn this properly</h4><p className="muted" style={{ fontSize: 14, marginBottom: 16 }}>Our courses go deeper, with lessons on real charts and a free first lesson.</p><Link to="/courses" className="btn btn-ink btn-sm">Browse Courses</Link></div>
          <div className="card"><h4>More articles</h4>{more.map(m => <Link key={m.id} to={'/blog/' + m.id} className="mini">{m.title}<small>{m.category} · {m.readTime}</small></Link>)}</div>
        </aside>
      </div>
    </>
  )
}
