import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import * as api from '../services/api'
import { Art, Loader, useTitle } from '../components/ui'
import { AdSlot } from '../components/Ads'
import { BlogCard } from './Home'
import NotFound from './NotFound'

const fd = d => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

export function BlogList() {
  useTitle('Blogs')
  const [p, setP] = useSearchParams(), cat = p.get('category') || ''
  const [all, setAll] = useState(null)
  useEffect(() => { api.getBlogs().then(setAll) }, [])
  if (!all) return <Loader />
  const cats = [...new Set(all.map(b => b.category))]
  const list = all.filter(b => !cat || b.category === cat)
  const [feat, ...rest] = list
  return (
    <>
      <header className="phead stars"><div className="wrap">
        <div className="crumbs-f"><Link to="/">Home</Link> › <b>Blogs</b></div>
        <span className="pill">Blogs</span>
        <h1 style={{ marginTop: 16 }}>Guides for the <em>Curious Trader.</em></h1>
        <p>Short, practical articles on market basics, risk and trading psychology. Sample articles until the team publishes its own.</p>
      </div></header>
      <div className="wrap" style={{ paddingBottom: 96 }}>
        <div className="cats">
          <button className={'chip' + (!cat ? ' on' : '')} onClick={() => setP({})}>All</button>
          {cats.map(c => <button key={c} className={'chip' + (cat === c ? ' on' : '')} onClick={() => setP({ category: c })}>{c}</button>)}
        </div>
        {feat && <Link to={'/blog/' + feat.id} className="blog-feat rv">
          <div className="media"><Art seed={feat.id} w={800} h={500} n={44} /></div>
          <div className="in"><span className="pill">{feat.category}</span><h2>{feat.title}</h2><p>{feat.excerpt}</p><span className="muted" style={{ fontSize: 13 }}>{fd(feat.date)} · {feat.readTime}</span><span className="btn btn-ink btn-sm" style={{ marginTop: 22, alignSelf: 'flex-start' }}>Read Article</span></div>
        </Link>}
        <div className="blog-grid">{rest.map(b => <BlogCard key={b.id} b={b} />)}</div>
        {!list.length && <div className="empty"><h3>No articles yet</h3></div>}
        <AdSlot style={{ marginTop: 56 }} />
      </div>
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
          <div className="cover"><Art seed={b.id} w={1200} h={525} n={60} /></div>
          <div className="prose">
            <p style={{ fontSize: 19, color: '#E3ECE9' }}>{b.excerpt}</p>
            {b.body.map((para, i) => <p key={i}>{para}</p>)}
            {b.body.length > 2 && <AdSlot style={{ margin: '32px 0' }} />}
            <p style={{ fontSize: 13.5, color: 'var(--mute)', borderTop: '1px solid var(--line)', paddingTop: 18, marginTop: 32 }}>This article is for education only and is not investment advice. Markets involve risk, including possible loss of capital.</p>
          </div>
        </article>
        <aside>
          <div className="card"><h4>Learn this properly</h4><p className="muted" style={{ fontSize: 14, marginBottom: 16 }}>Our courses go deeper, with lessons on real charts and a free first lesson.</p><Link to="/courses" className="btn btn-ink btn-sm">Browse Courses</Link></div>
          <div className="card"><h4>More articles</h4>{more.map(m => <Link key={m.id} to={'/blog/' + m.id} className="mini">{m.title}<small>{m.category} · {m.readTime}</small></Link>)}</div>
          <AdSlot type="box" />
        </aside>
      </div>
    </>
  )
}
