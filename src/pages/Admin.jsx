/**
 * Admin panel — /admin
 * Login → manage courses, bundles, live sessions, podcast, mentors, ads;
 * view learners, orders and enquiries; export everything as JSON.
 * All reads/writes go through the admin* functions in services/api.js.
 */
import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, NavLink, useNavigate, useParams } from 'react-router-dom'
import * as api from '../services/api'
import { Mark } from '../components/Layout'
import { inr, useTitle, fmtDate } from '../components/ui'

const fd = d => d ? fmtDate(String(d).slice(0, 10)) : '—'

const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 60) || 'item-' + Date.now()
const usingDefaultCreds = !import.meta.env.VITE_ADMIN_PASSWORD

/* ═════════════ LOGIN ═════════════ */
export function AdminLogin() {
  useTitle('Admin login')
  const nav = useNavigate()
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [show, setShow] = useState(false)
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  if (api.currentAdmin()) return <Navigate to="/admin" replace />
  const submit = async e => {
    e.preventDefault(); setErr(''); setBusy(true)
    try { await api.adminLogin(email, pw); nav('/admin') } catch (x) { setErr(x.message) } finally { setBusy(false) }
  }
  return (
    <div className="adm-login dark">
      <div className="adm-login-card">
        <Link to="/" className="brand" style={{ color: 'var(--bone)' }}><Mark /> Diago <i style={{ color: 'var(--gold)' }}>ACADEMY</i></Link>
        <span className="kicker" style={{ marginTop: 40, display: 'block' }}>Restricted · Staff only</span>
        <h1>Admin <em>console.</em></h1>
        <form onSubmit={submit}>
          <div className="field"><label htmlFor="aem">Admin email</label>
            <input id="aem" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} /></div>
          <div className="field"><label htmlFor="apw">Password</label>
            <div className="pw-row">
              <input id="apw" type={show ? 'text' : 'password'} autoComplete="current-password" required value={pw} onChange={e => setPw(e.target.value)} />
              <button type="button" className="link" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
            </div></div>
          {err && <p className="err">{err}</p>}
          <button className="btn btn-gold btn-block" disabled={busy}>{busy ? 'Checking…' : 'Enter console'}</button>
        </form>
        {usingDefaultCreds && <div className="demo" style={{ marginTop: 24 }}>
          Demo login: <b>admin@diagoacademy.com</b> / <b>Diago@Admin2026</b><br />Set VITE_ADMIN_EMAIL and VITE_ADMIN_PASSWORD in Vercel to change it.
        </div>}
        <Link to="/" className="link" style={{ marginTop: 28, display: 'inline-block', color: 'var(--mute-d)' }}>← Back to site</Link>
      </div>
    </div>
  )
}

/* ═════════════ SHELL ═════════════ */
const SECTIONS = [
  ['', 'Overview'], ['courses', 'Courses'], ['bundles', 'Bundles'], ['live', 'Live sessions'], ['podcast', 'Podcast'],
  ['mentors', 'Mentors'], ['blogs', 'Blogs'], ['careers', 'Careers'], ['learners', 'Learners'], ['orders', 'Orders'], ['enquiries', 'Enquiries'], ['ads', 'Ads'], ['settings', 'Settings'],
]

export function AdminApp() {
  const { section = '' } = useParams()
  const nav = useNavigate()
  const [v, setV] = useState(0) // bump to re-read data
  const [msg, setMsg] = useState('')
  const [menu, setMenu] = useState(false)
  const admin = api.currentAdmin()
  useTitle('Admin · ' + (SECTIONS.find(s => s[0] === section)?.[1] || 'Overview'))
  useEffect(() => { setMenu(false) }, [section])
  useEffect(() => { if (msg) { const t = setTimeout(() => setMsg(''), 2600); return () => clearTimeout(t) } }, [msg])
  if (!admin) return <Navigate to="/admin/login" replace />
  const done = text => { setV(x => x + 1); setMsg(text) }
  const props = { v, done }
  const View = { '': Overview, courses: CoursesAdmin, bundles: BundlesAdmin, live: LiveAdmin, podcast: PodcastAdmin, mentors: MentorsAdmin, blogs: BlogsAdmin, careers: CareersAdmin,
    learners: Learners, orders: Orders, enquiries: Enquiries, ads: AdsAdmin, settings: Settings }[section]
  if (!View) return <Navigate to="/admin" replace />
  return (
    <div className="adm">
      <aside className={'adm-side dark' + (menu ? ' open' : '')}>
        <Link to="/" className="brand" style={{ color: 'var(--bone)' }}><Mark /> Diago <i style={{ color: 'var(--gold)' }}>ADMIN</i></Link>
        <nav>{SECTIONS.map(([k, label]) => <NavLink key={k} end to={'/admin' + (k ? '/' + k : '')}>{label}</NavLink>)}</nav>
        <div className="adm-who">
          <span className="mono">{admin.email}</span>
          <button className="btn btn-line btn-sm" onClick={() => { api.adminLogout(); nav('/admin/login') }}>Log out</button>
        </div>
      </aside>
      <main className="adm-main">
        <div className="adm-top">
          <button className="adm-burger" onClick={() => setMenu(!menu)} aria-label="Menu">☰</button>
          <h1>{SECTIONS.find(s => s[0] === section)[1]}</h1>
          <a className="btn btn-line btn-sm" href="/" target="_blank" rel="noreferrer">View site ↗</a>
        </div>
        <div className="adm-note">Demo mode: changes save in this browser only. Connect the database to make them live for everyone.</div>
        <View {...props} />
      </main>
      {msg && <div className="toast show">{msg}</div>}
    </div>
  )
}

/* ═════════════ SHARED PIECES ═════════════ */
function Confirm({ onYes, label = 'Delete' }) {
  const [ask, setAsk] = useState(false)
  useEffect(() => { if (ask) { const t = setTimeout(() => setAsk(false), 3000); return () => clearTimeout(t) } }, [ask])
  return ask
    ? <button className="adm-act danger" onClick={onYes}>Confirm?</button>
    : <button className="adm-act" onClick={() => setAsk(true)}>{label}</button>
}

function Search({ value, onChange, placeholder = 'Search…' }) {
  return <input className="adm-search" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
}

function Empty({ children }) { return <div className="adm-empty">{children}</div> }

/** Generic form from a field list. type: text | number | textarea | select | checkbox | date | time | lines | multi */
function Fields({ fields, value, set }) {
  const up = (k, x) => set({ ...value, [k]: x })
  return (
    <div className="adm-grid">
      {fields.map(f => {
        const val = value[f.k]
        const id = 'f-' + f.k
        let input
        if (f.type === 'textarea') input = <textarea id={id} value={val ?? ''} onChange={e => up(f.k, e.target.value)} />
        else if (f.type === 'lines') input = <textarea id={id} value={(val || []).join('\n')} onChange={e => up(f.k, e.target.value.split('\n'))} onBlur={e => up(f.k, e.target.value.split('\n').map(s => s.trim()).filter(Boolean))} />
        else if (f.type === 'select') input = <select id={id} value={val ?? ''} onChange={e => up(f.k, e.target.value)}>{f.options.map(o => Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o}>{o}</option>)}</select>
        else if (f.type === 'checkbox') input = <label className="adm-check"><input id={id} type="checkbox" checked={!!val} onChange={e => up(f.k, e.target.checked)} /> {f.hint || 'Yes'}</label>
        else if (f.type === 'multi') input = <div className="adm-multi">{f.options.map(([oid, olabel]) =>
          <label key={oid} className="adm-check"><input type="checkbox" checked={(val || []).includes(oid)} onChange={e => up(f.k, e.target.checked ? [...(val || []), oid] : (val || []).filter(x => x !== oid))} /> {olabel}</label>)}</div>
        else input = <input id={id} type={f.type || 'text'} value={val ?? ''} required={f.required} onChange={e => up(f.k, f.type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value)} />
        return <div key={f.k} className={'field' + (f.wide || ['textarea', 'lines', 'multi'].includes(f.type) ? ' wide' : '')}>
          <label htmlFor={id}>{f.label}</label>{input}</div>
      })}
    </div>
  )
}

function Editor({ title, children, onSave, onCancel, saveLabel = 'Save changes' }) {
  return (
    <form className="adm-editor" onSubmit={e => { e.preventDefault(); onSave() }}>
      <div className="adm-editor-head"><h2>{title}</h2>
        <div className="row-btns"><button type="button" className="btn btn-line btn-sm" onClick={onCancel}>Cancel</button><button className="btn btn-ink btn-sm">{saveLabel}</button></div></div>
      {children}
      <div className="adm-editor-foot"><button type="button" className="btn btn-line btn-sm" onClick={onCancel}>Cancel</button><button className="btn btn-ink btn-sm">{saveLabel}</button></div>
    </form>
  )
}

function Status({ item }) { return item.hidden ? <span className="adm-pill off">Hidden</span> : <span className="adm-pill on">Live</span> }

/** List + editor for a simple catalogue table */
function CrudPage({ kind, v, done, columns, fields, blank, titleOf, prepare = x => x, extraEditor }) {
  const [q, setQ] = useState(''), [edit, setEdit] = useState(null)
  const list = useMemo(() => api.adminList(kind), [kind, v])
  const shown = list.filter(x => JSON.stringify(x).toLowerCase().includes(q.toLowerCase()))
  if (edit) return (
    <Editor title={edit._new ? 'New ' + ({ courses: 'course', bundles: 'bundle', live: 'live session', mentors: 'mentor', blogs: 'article', careers: 'job opening' }[kind]) : 'Edit · ' + titleOf(edit)} onCancel={() => setEdit(null)}
      onSave={() => { const { _new, ...item } = edit; if (_new && !item.id) item.id = slug(titleOf(item)); api.adminSave(kind, prepare(item)); setEdit(null); done('Saved') }}>
      <Fields fields={fields} value={edit} set={setEdit} />
      {extraEditor && extraEditor(edit, setEdit)}
    </Editor>
  )
  return (
    <>
      <div className="adm-bar"><Search value={q} onChange={setQ} /><span className="muted">{shown.length} of {list.length}</span>
        <button className="btn btn-gold btn-sm" onClick={() => setEdit({ ...structuredClone(blank), _new: true })}>+ Add new</button></div>
      {shown.length ? <div className="adm-table-wrap"><table className="adm-table">
        <thead><tr>{columns.map(c => <th key={c[0]}>{c[0]}</th>)}<th>Status</th><th /></tr></thead>
        <tbody>{shown.map(x => <tr key={x.id}>
          {columns.map(c => <td key={c[0]}>{c[1](x)}</td>)}
          <td><Status item={x} /></td>
          <td className="adm-acts">
            <button className="adm-act" onClick={() => setEdit(structuredClone(x))}>Edit</button>
            <button className="adm-act" onClick={() => { api.adminSave(kind, { ...x, hidden: !x.hidden }); done(x.hidden ? 'Now live' : 'Hidden from site') }}>{x.hidden ? 'Show' : 'Hide'}</button>
            <Confirm onYes={() => { api.adminDelete(kind, x.id); done('Deleted') }} />
          </td></tr>)}</tbody></table></div>
        : <Empty>Nothing here yet.</Empty>}
    </>
  )
}

/* ═════════════ OVERVIEW ═════════════ */
function Overview({ v }) {
  const s = useMemo(() => api.adminStats(), [v])
  const orders = useMemo(() => api.adminOrders().slice(0, 6), [v])
  const enq = useMemo(() => api.adminEnquiries().slice(0, 4), [v])
  const cards = [['Revenue', inr(s.revenue), 'orders'], ['Orders', s.orders, 'orders'], ['Learners', s.users, 'learners'], ['Live seats booked', s.seatsBooked, 'live'],
    ['Courses', s.courses, 'courses'], ['Bundles', s.bundles, 'bundles'], ['Episodes', s.episodes, 'podcast'], ['Enquiries', s.enquiries, 'enquiries']]
  return (
    <>
      <div className="adm-stats">{cards.map(([l, n, to]) => <Link key={l} to={'/admin/' + to} className="adm-stat"><span className="kicker">{l}</span><b>{n}</b></Link>)}</div>
      <div className="adm-two">
        <section className="adm-card"><h3>Latest orders</h3>
          {orders.length ? <table className="adm-table compact"><tbody>{orders.map(o => <tr key={o.id}><td className="mono">{o.id}</td><td>{o.email}</td><td>{productName(o)}</td><td>{inr(o.amount)}</td></tr>)}</tbody></table>
            : <Empty>No orders yet. They appear here when a learner checks out.</Empty>}</section>
        <section className="adm-card"><h3>Recent enquiries</h3>
          {enq.length ? enq.map((e, i) => <div key={i} className="adm-enq-mini"><b>{e.name}</b> <span className="muted">· {e.topic || 'general'}</span><p>{e.message}</p></div>)
            : <Empty>No enquiries yet.</Empty>}</section>
      </div>
    </>
  )
}
const productName = o => (o.type === 'bundle' ? api.getBundleSync(o.productId) : api.getCourseSync(o.productId))?.title || o.productId

/* ═════════════ COURSES ═════════════ */
function CoursesAdmin(p) {
  const mentors = api.adminList('mentors').map(m => [m.id, m.name])
  return <CrudPage {...p} kind="courses" titleOf={c => c.title || 'course'}
    columns={[['Course', c => <><b>{c.title}</b><div className="muted small">{c.category} · {c.level}</div></>], ['Type', c => c.type],
      ['Lessons', c => c.modules.reduce((n, m) => n + m.lessons.length, 0)], ['Price', c => inr(c.price)]]}
    fields={[
      { k: 'title', label: 'Title', required: true, wide: true },
      { k: 'type', label: 'Format', type: 'select', options: [['recorded', 'Recorded'], ['live', 'Live cohort']] },
      { k: 'level', label: 'Level', type: 'select', options: ['Beginner', 'Intermediate', 'Advanced'] },
      { k: 'category', label: 'Category' },
      { k: 'mentorId', label: 'Mentor', type: 'select', options: mentors },
      { k: 'price', label: 'Price (₹)', type: 'number' }, { k: 'mrp', label: 'MRP (₹, struck through)', type: 'number' },
      { k: 'duration', label: 'Total duration', }, { k: 'language', label: 'Language' },
      { k: 'trailerUrl', label: 'Trailer video URL', wide: true },
      { k: 'shortDescription', label: 'Short description (cards)', type: 'textarea' },
      { k: 'description', label: 'Full description', type: 'textarea' },
      { k: 'outcomes', label: 'What you’ll learn (one per line)', type: 'lines' },
      { k: 'requirements', label: 'Requirements (one per line)', type: 'lines' },
      { k: 'hidden', label: 'Visibility', type: 'checkbox', hint: 'Hide from the website' },
    ]}
    blank={{ title: '', type: 'recorded', level: 'Beginner', category: 'Trading', price: 0, mrp: 0, mentorId: mentors[0]?.[0], shortDescription: '', description: '',
      thumbnail: null, trailerUrl: '/media/videos/trailer.mp4', language: 'English', duration: '', lessonCount: 0, rating: 0, learners: 0, outcomes: [], requirements: [],
      modules: [{ id: 'm1', title: 'Module 1', lessons: [] }] }}
    extraEditor={(c, set) => <Curriculum course={c} set={set} />} />
}

function Curriculum({ course, set }) {
  const mods = course.modules
  const put = m => set({ ...course, modules: m })
  const upMod = (i, patch) => put(mods.map((m, j) => j === i ? { ...m, ...patch } : m))
  const upLesson = (i, k, patch) => upMod(i, { lessons: mods[i].lessons.map((l, j) => j === k ? { ...l, ...patch } : l) })
  const baseId = course.id || slug(course.title || 'course')
  return (
    <div className="adm-curr">
      <div className="adm-curr-head"><h3>Curriculum</h3><span className="muted small">Tick “Free” to make a lesson a free preview.</span></div>
      {mods.map((m, i) => (
        <div key={m.id} className="adm-mod">
          <div className="adm-mod-head">
            <span className="mono">{String(i + 1).padStart(2, '0')}</span>
            <input value={m.title} onChange={e => upMod(i, { title: e.target.value })} aria-label="Module title" />
            <button type="button" className="adm-act" disabled={i === 0} onClick={() => { const n = [...mods];[n[i - 1], n[i]] = [n[i], n[i - 1]]; put(n) }}>↑</button>
            <button type="button" className="adm-act" onClick={() => put(mods.filter((_, j) => j !== i))}>Remove</button>
          </div>
          {m.lessons.map((l, k) => (
            <div key={l.id} className="adm-lesson">
              <input value={l.title} placeholder="Lesson title" onChange={e => upLesson(i, k, { title: e.target.value })} aria-label="Lesson title" />
              <input value={l.duration} placeholder="8:00" className="short" onChange={e => upLesson(i, k, { duration: e.target.value })} aria-label="Duration" />
              <input value={l.videoUrl} placeholder="Video URL" onChange={e => upLesson(i, k, { videoUrl: e.target.value })} aria-label="Video URL" />
              <label className="adm-check"><input type="checkbox" checked={!!l.free} onChange={e => upLesson(i, k, { free: e.target.checked })} /> Free</label>
              <button type="button" className="adm-act" onClick={() => upMod(i, { lessons: m.lessons.filter((_, j) => j !== k) })}>✕</button>
            </div>
          ))}
          <button type="button" className="adm-add" onClick={() => upMod(i, { lessons: [...m.lessons, { id: `${baseId}-${m.id}-l${Date.now().toString(36)}`, title: '', duration: '10:00', videoUrl: '/media/videos/lesson-1.mp4', free: false }] })}>+ Add lesson</button>
        </div>
      ))}
      <button type="button" className="btn btn-line btn-sm" onClick={() => put([...mods, { id: 'm' + Date.now().toString(36), title: 'Module ' + (mods.length + 1), lessons: [] }])}>+ Add module</button>
    </div>
  )
}

/* ═════════════ BUNDLES ═════════════ */
function BundlesAdmin(p) {
  const courses = api.adminList('courses')
  return <CrudPage {...p} kind="bundles" titleOf={b => b.title || 'bundle'}
    prepare={b => ({ ...b, mrp: b.courseIds.reduce((n, id) => n + (courses.find(c => c.id === id)?.mrp || 0), 0) })}
    columns={[['Bundle', b => <><b>{b.title}</b>{b.featured && <span className="adm-pill gold">Featured</span>}</>], ['Courses', b => b.courseIds.length], ['Price', b => inr(b.price)]]}
    fields={[
      { k: 'title', label: 'Title', required: true, wide: true },
      { k: 'level', label: 'Level', type: 'select', options: ['Beginner', 'Intermediate', 'Advanced', 'All levels'] },
      { k: 'price', label: 'Bundle price (₹)', type: 'number' },
      { k: 'description', label: 'Description', type: 'textarea' },
      { k: 'courseIds', label: 'Courses in this bundle (MRP is calculated from these)', type: 'multi', options: courses.map(c => [c.id, c.title]) },
      { k: 'featured', label: 'Featured', type: 'checkbox', hint: 'Highlight as “Most popular”' },
      { k: 'hidden', label: 'Visibility', type: 'checkbox', hint: 'Hide from the website' },
    ]}
    blank={{ title: '', level: 'Beginner', price: 0, featured: false, description: '', courseIds: [], mrp: 0, thumbnail: null }} />
}

/* ═════════════ LIVE ═════════════ */
function LiveAdmin(p) {
  const mentors = api.adminList('mentors').map(m => [m.id, m.name])
  const courses = [['', '— Open to everyone —'], ...api.adminList('courses').map(c => [c.id, c.title])]
  return <CrudPage {...p} kind="live" titleOf={s => s.title || 'session'}
    prepare={s => ({ ...s, courseId: s.courseId || null, seatsLeft: Math.min(Number(s.seatsLeft), Number(s.seats)) })}
    columns={[['Session', s => <b>{s.title}</b>], ['When', s => `${fd(s.date)} · ${s.start}`], ['Seats', s => `${s.seatsLeft} / ${s.seats} left`]]}
    fields={[
      { k: 'title', label: 'Title', required: true, wide: true },
      { k: 'date', label: 'Date', type: 'date', required: true }, { k: 'start', label: 'Starts', type: 'time' }, { k: 'end', label: 'Ends', type: 'time' },
      { k: 'mentorId', label: 'Mentor', type: 'select', options: mentors },
      { k: 'seats', label: 'Total seats', type: 'number' }, { k: 'seatsLeft', label: 'Seats left', type: 'number' },
      { k: 'courseId', label: 'Only for learners of', type: 'select', options: courses },
      { k: 'free', label: 'Price', type: 'checkbox', hint: 'Free session' },
      { k: 'meetingUrl', label: 'Meeting link (Zoom / Meet)', wide: true },
      { k: 'recordingUrl', label: 'Recording URL (after the session)', wide: true },
      { k: 'description', label: 'Description', type: 'textarea' },
      { k: 'hidden', label: 'Visibility', type: 'checkbox', hint: 'Hide from the website' },
    ]}
    blank={{ title: '', date: new Date().toISOString().slice(0, 10), start: '19:00', end: '20:00', mentorId: mentors[0]?.[0], seats: 50, seatsLeft: 50, free: true, courseId: '', description: '', meetingUrl: '' }} />
}

/* ═════════════ MENTORS ═════════════ */
function MentorsAdmin(p) {
  return <CrudPage {...p} kind="mentors" titleOf={m => m.name || 'mentor'}
    prepare={m => ({ ...m, initial: (m.name || '?')[0].toUpperCase() })}
    columns={[['Mentor', m => <span className="adm-mentor"><i style={{ background: m.color }}>{(m.name || '?')[0]}</i><b>{m.name}</b></span>], ['Role', m => m.role]]}
    fields={[{ k: 'name', label: 'Name', required: true }, { k: 'role', label: 'Speciality' }, { k: 'color', label: 'Avatar colour', type: 'color' }, { k: 'bio', label: 'Bio', type: 'textarea' }]}
    blank={{ name: '', role: '', color: '#1F8A5B', bio: '' }} />
}

/* ═════════════ BLOGS & CAREERS ═════════════ */
function BlogsAdmin(p) {
  return <CrudPage {...p} kind="blogs" titleOf={b => b.title || 'article'}
    columns={[['Article', b => <><b>{b.title}</b><div className="muted small">{b.excerpt}</div></>], ['Category', b => b.category], ['Date', b => fd(b.date)]]}
    fields={[
      { k: 'title', label: 'Title', required: true, wide: true },
      { k: 'category', label: 'Category' }, { k: 'date', label: 'Publish date', type: 'date' }, { k: 'readTime', label: 'Read time' },
      { k: 'author', label: 'Author' },
      { k: 'excerpt', label: 'Excerpt (shown on cards)', type: 'textarea' },
      { k: 'body', label: 'Article text (one paragraph per line)', type: 'lines' },
      { k: 'hidden', label: 'Visibility', type: 'checkbox', hint: 'Hide from the website' }]}
    blank={{ title: '', category: 'Risk', date: new Date().toISOString().slice(0, 10), readTime: '5 min read', author: 'Diago Academy', excerpt: '', body: [], cover: null }} />
}
function CareersAdmin(p) {
  return <CrudPage {...p} kind="careers" titleOf={j => j.title || 'job'}
    columns={[['Role', j => <><b>{j.title}</b><div className="muted small">{j.team}</div></>], ['Location', j => j.location], ['Type', j => j.type]]}
    fields={[
      { k: 'title', label: 'Job title', required: true, wide: true },
      { k: 'team', label: 'Team' }, { k: 'location', label: 'Location' },
      { k: 'type', label: 'Type', type: 'select', options: ['Full-time', 'Part-time', 'Internship', 'Contract'] },
      { k: 'summary', label: 'Summary', type: 'textarea' },
      { k: 'points', label: 'Responsibilities (one per line)', type: 'lines' },
      { k: 'hidden', label: 'Visibility', type: 'checkbox', hint: 'Hide from the website' }]}
    blank={{ title: '', team: '', location: 'Bengaluru', type: 'Full-time', summary: '', points: [] }} />
}

/* ═════════════ PODCAST ═════════════ */
function PodcastAdmin({ v, done }) {
  const seasons = useMemo(() => api.adminSeasons(), [v])
  const [edit, setEdit] = useState(null)
  if (edit) return (
    <Editor title={edit._new ? 'New episode' : 'Edit · ' + edit.title} onCancel={() => setEdit(null)}
      onSave={() => { const { _new, ...ep } = edit; if (!ep.id) ep.id = `s${ep.season}e${ep.episode}-${Date.now().toString(36)}`; api.adminSaveEpisode(ep); setEdit(null); done('Episode saved') }}>
      <Fields value={edit} set={setEdit} fields={[
        { k: 'title', label: 'Title', required: true, wide: true }, { k: 'guest', label: 'Guest' },
        { k: 'season', label: 'Season no.', type: 'number' }, { k: 'episode', label: 'Episode no.', type: 'number' },
        { k: 'duration', label: 'Duration' }, { k: 'publishedAt', label: 'Publish date', type: 'date' },
        { k: 'videoUrl', label: 'Video URL', wide: true }, { k: 'thumbnail', label: 'Thumbnail URL', wide: true },
        { k: 'description', label: 'Description', type: 'textarea' },
        { k: 'hidden', label: 'Visibility', type: 'checkbox', hint: 'Hide from the website' }]} />
    </Editor>
  )
  const nextNo = s => Math.max(0, ...s.episodes.map(e => e.episode)) + 1
  return (
    <>
      <div className="adm-bar"><span className="muted">{seasons.length} seasons</span>
        <button className="btn btn-gold btn-sm" onClick={() => { const s = seasons.at(-1); setEdit({ _new: true, title: '', guest: '', season: s?.number || 1, episode: s ? nextNo(s) : 1, duration: '45 min', publishedAt: new Date().toISOString().slice(0, 10), videoUrl: '/media/videos/podcast-1.mp4', thumbnail: '/media/posters/podcast-1.jpg', description: '', views: 0 }) }}>+ Add episode</button></div>
      {seasons.map(s => (
        <section key={s.id} className="adm-card" style={{ marginBottom: 24 }}>
          <SeasonTitle season={s} done={done} />
          {s.episodes.length ? <div className="adm-table-wrap"><table className="adm-table">
            <thead><tr><th>#</th><th>Episode</th><th>Guest</th><th>Views</th><th>Status</th><th /></tr></thead>
            <tbody>{s.episodes.map(e => <tr key={e.id}>
              <td className="mono">E{e.episode}</td><td><b>{e.title}</b></td><td>{e.guest}</td><td>{e.views?.toLocaleString('en-IN')}</td><td><Status item={e} /></td>
              <td className="adm-acts"><button className="adm-act" onClick={() => setEdit(structuredClone(e))}>Edit</button>
                <button className="adm-act" onClick={() => { api.adminSaveEpisode({ ...e, hidden: !e.hidden }); done(e.hidden ? 'Now live' : 'Hidden') }}>{e.hidden ? 'Show' : 'Hide'}</button>
                <Confirm onYes={() => { api.adminDeleteEpisode(e.id); done('Episode deleted') }} /></td></tr>)}</tbody></table></div>
            : <Empty>No episodes in this season.</Empty>}
        </section>
      ))}
    </>
  )
}
function SeasonTitle({ season, done }) {
  const [t, setT] = useState(season.title)
  return <div className="adm-season"><input value={t} onChange={e => setT(e.target.value)} aria-label="Season title" />
    {t !== season.title && <button className="btn btn-ink btn-sm" onClick={() => { api.adminSaveSeason({ id: season.id, title: t }); done('Season renamed') }}>Save</button>}</div>
}

/* ═════════════ LEARNERS / ORDERS / ENQUIRIES ═════════════ */
function Learners({ v, done }) {
  const [q, setQ] = useState('')
  const users = useMemo(() => api.adminUsers(), [v]).filter(u => (u.name + u.email + u.phone).toLowerCase().includes(q.toLowerCase()))
  return <>
    <div className="adm-bar"><Search value={q} onChange={setQ} placeholder="Search name, email, phone…" /><span className="muted">{users.length} learners</span>
      <button className="btn btn-line btn-sm" onClick={() => csv('learners', users, ['name', 'email', 'phone', 'experience', 'enrolments', 'spent', 'createdAt'])}>Export CSV</button></div>
    {users.length ? <div className="adm-table-wrap"><table className="adm-table">
      <thead><tr><th>Learner</th><th>Phone</th><th>Experience</th><th>Enrolments</th><th>Spent</th><th>Joined</th><th /></tr></thead>
      <tbody>{users.map(u => <tr key={u.email}><td><b>{u.name}</b><div className="muted small">{u.email}</div></td><td>{u.phone || '—'}</td><td>{u.experience || '—'}</td>
        <td>{u.enrolments}</td><td>{inr(u.spent)}</td><td>{fd(u.createdAt)}</td>
        <td className="adm-acts"><Confirm label="Remove" onYes={() => { api.adminDeleteUser(u.email); done('Learner removed') }} /></td></tr>)}</tbody></table></div>
      : <Empty>No learners yet. Sign up on the site and they’ll show here.</Empty>}
  </>
}

function Orders({ v }) {
  const orders = useMemo(() => api.adminOrders(), [v])
  const total = orders.reduce((n, o) => n + o.amount, 0)
  return <>
    <div className="adm-bar"><span className="muted">{orders.length} orders · {inr(total)} total</span>
      <button className="btn btn-line btn-sm" onClick={() => csv('orders', orders.map(o => ({ ...o, product: productName(o) })), ['id', 'createdAt', 'email', 'type', 'product', 'amount', 'method', 'status'])}>Export CSV</button></div>
    {orders.length ? <div className="adm-table-wrap"><table className="adm-table">
      <thead><tr><th>Order</th><th>Date</th><th>Learner</th><th>Product</th><th>Method</th><th>Amount</th><th>Status</th></tr></thead>
      <tbody>{orders.map(o => <tr key={o.id}><td className="mono">{o.id}</td><td>{fd(o.createdAt)}</td><td>{o.email}</td><td>{productName(o)} <span className="muted small">({o.type})</span></td>
        <td>{o.method}</td><td>{inr(o.amount)}</td><td><span className="adm-pill on">{o.status}</span></td></tr>)}</tbody></table></div>
      : <Empty>No orders yet.</Empty>}
  </>
}

function Enquiries({ v }) {
  const list = useMemo(() => api.adminEnquiries(), [v])
  return list.length ? <div className="adm-enqs">{list.map((e, i) => <article key={i} className="adm-card">
    <div className="adm-enq-head"><b>{e.name}</b><span className="adm-pill gold">{e.topic || 'general'}</span><span className="muted small">{fd(e.createdAt)}</span></div>
    <p className="muted small">{e.email}{e.phone ? ' · ' + e.phone : ''}</p><p style={{ marginTop: 10 }}>{e.message}</p>
    <a className="link" href={`mailto:${e.email}?subject=Re: your enquiry to Diago Academy`}>Reply by email →</a></article>)}</div>
    : <Empty>No enquiries yet. Messages from the Contact page land here.</Empty>
}

/* ═════════════ ADS ═════════════ */
function AdsAdmin({ v, done }) {
  const [ads, setAds] = useState(() => structuredClone(api.getAds()))
  useEffect(() => { setAds(structuredClone(api.getAds())) }, [v])
  const env = k => import.meta.env[k] ? <span className="adm-pill on">Connected</span> : <span className="adm-pill off">Not set</span>
  const upNative = (i, patch) => setAds({ ...ads, native: ads.native.map((n, j) => j === i ? { ...n, ...patch } : n) })
  return <>
    <section className="adm-card"><h3>Ad networks</h3>
      <table className="adm-table compact"><tbody>
        <tr><td>Google AdSense (banners, in-feed)</td><td className="mono small">VITE_ADSENSE_CLIENT</td><td>{env('VITE_ADSENSE_CLIENT')}</td></tr>
        <tr><td>Google Ad Manager / IMA (video pre-roll)</td><td className="mono small">VITE_IMA_AD_TAG</td><td>{env('VITE_IMA_AD_TAG')}</td></tr>
      </tbody></table>
      <p className="muted small" style={{ marginTop: 12 }}>These are set in Vercel → Project → Settings → Environment Variables, then redeploy. When they’re set, real ads replace the sponsor ads below.</p></section>

    <form onSubmit={e => { e.preventDefault(); api.adminSaveAds(ads); done('Ads saved') }}>
      <section className="adm-card" style={{ marginTop: 24 }}><h3>Video pre-roll (direct sponsor)</h3>
        <Fields value={ads.preroll} set={x => setAds({ ...ads, preroll: x })} fields={[
          { k: 'advertiser', label: 'Advertiser' }, { k: 'skipAfter', label: 'Skippable after (seconds)', type: 'number' },
          { k: 'videoUrl', label: 'Ad video URL', wide: true }, { k: 'clickUrl', label: 'Click-through URL', wide: true }]} /></section>
      <section className="adm-card" style={{ marginTop: 24 }}><h3>Sponsored cards (between courses)</h3>
        {ads.native.map((n, i) => <div key={n.id} className="adm-native">
          <Fields value={n} set={x => upNative(i, x)} fields={[{ k: 'advertiser', label: 'Advertiser' }, { k: 'cta', label: 'Button text' },
            { k: 'title', label: 'Headline', wide: true }, { k: 'body', label: 'Text', wide: true }, { k: 'url', label: 'Link', wide: true }]} />
          <button type="button" className="adm-act" onClick={() => setAds({ ...ads, native: ads.native.filter((_, j) => j !== i) })}>Remove card</button></div>)}
        <button type="button" className="btn btn-line btn-sm" onClick={() => setAds({ ...ads, native: [...ads.native, { id: 'native-' + Date.now().toString(36), advertiser: '', title: '', body: '', cta: 'Learn more', url: '#' }] })}>+ Add sponsored card</button>
      </section>
      <div className="adm-editor-foot"><button className="btn btn-ink btn-sm" disabled={!ads.native.length}>Save ads</button></div>
    </form>
  </>
}

/* ═════════════ SETTINGS ═════════════ */
function Settings({ done }) {
  const [cur, setCur] = useState(''), [next, setNext] = useState(''), [err, setErr] = useState(''), [reset, setReset] = useState(false)
  const change = async e => {
    e.preventDefault(); setErr('')
    if (next.length < 8) return setErr('Use at least 8 characters.')
    try { await api.adminChangePassword(cur, next); setCur(''); setNext(''); done('Password changed') } catch (x) { setErr(x.message) }
  }
  return <div className="adm-two">
    <form className="adm-card" onSubmit={change}><h3>Change admin password</h3>
      <div className="field"><label htmlFor="cp">Current password</label><input id="cp" type="password" value={cur} onChange={e => setCur(e.target.value)} required /></div>
      <div className="field"><label htmlFor="np">New password</label><input id="np" type="password" value={next} onChange={e => setNext(e.target.value)} required /></div>
      {err && <p className="err">{err}</p>}
      <button className="btn btn-ink btn-sm">Update password</button>
      <p className="muted small" style={{ marginTop: 14 }}>In demo mode this applies to this browser only. For the live site, set VITE_ADMIN_PASSWORD in Vercel.</p></form>
    <section className="adm-card"><h3>Data</h3>
      <p className="muted small">Download everything (catalogue, learners, orders, enquiries) as JSON. Handy for importing into the database later.</p>
      <button className="btn btn-line btn-sm" style={{ marginTop: 12 }} onClick={() => download('diago-export.json', JSON.stringify(api.adminExport(), null, 2), 'application/json')}>Export all data</button>
      <hr className="rule" style={{ margin: '24px 0' }} />
      <p className="muted small">Undo all catalogue edits and go back to the original sample courses, bundles, sessions, episodes and ads. Learners and orders are kept.</p>
      {reset ? <div className="row-btns" style={{ marginTop: 12 }}><button className="btn btn-sm danger-btn" onClick={() => { api.adminResetCatalogue(); setReset(false); done('Catalogue reset') }}>Yes, reset</button><button className="btn btn-line btn-sm" onClick={() => setReset(false)}>Cancel</button></div>
        : <button className="btn btn-line btn-sm" style={{ marginTop: 12 }} onClick={() => setReset(true)}>Reset catalogue</button>}
    </section>
  </div>
}

/* ═════════════ helpers ═════════════ */
function download(name, text, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
function csv(name, rows, cols) {
  const esc = x => `"${String(x ?? '').replace(/"/g, '""')}"`
  download(name + '.csv', [cols.join(','), ...rows.map(r => cols.map(c => esc(r[c])).join(','))].join('\n'), 'text/csv')
}
