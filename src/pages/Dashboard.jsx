import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import * as api from '../services/api'
import { useApp } from '../context/AppContext'
import { Art, Arrow, CourseCard, EpisodeCard, NeedLogin, fmtDate, fmtTime, inr, useTitle } from '../components/ui'
import { AdSlot } from '../components/Ads'

export default function Dashboard() {
  useTitle('My learning')
  const { user, logout, toast, setUser, version } = useApp(), nav = useNavigate()
  const [tab, setTab] = useState('courses')
  const [form, setForm] = useState(() => ({ name: user?.name || '', phone: user?.phone || '', experience: user?.experience || 'Beginner' }))
  if (!user) return <div className="wrap" style={{ padding: '80px 32px' }}><NeedLogin text="Log in to see your learning" /></div>

  const courses = api.ownedCourseIds().map(api.getCourseSync)
  const regs = api.getLiveRegistrations(), saved = api.getSavedEpisodes(), orders = api.getOrders()
  const eps = api.allEpisodesSync().filter(e => saved.includes(e.id))
  const done = courses.reduce((n, c) => n + api.getProgress(c.id).completed.length, 0)
  const wish = api.getWishlist().map(api.getCourseSync).filter(Boolean)
  const tabs = [['courses', 'My courses', courses.length], ['wishlist', 'Wishlist', wish.length], ['live', 'Live sessions', regs.length], ['saved', 'Saved episodes', saved.length], ['orders', 'Orders', orders.length], ['profile', 'Profile']]

  return (
    <div className="wrap" style={{ paddingBottom: 120 }}>
      <div className="dash-head">
        <div><span className="kicker"><b>My learning</b> · member since {fmtDate(user.createdAt.slice(0, 10))}</span><h1 style={{ marginTop: 16 }}>Welcome Back,<br /><em>{user.name.split(' ')[0]}.</em></h1></div>
        <div style={{ display: 'flex', gap: 10 }}><Link to="/account/password" className="btn btn-line btn-sm">Update password</Link><button className="btn btn-line btn-sm" onClick={() => { logout(); toast('Logged out'); nav('/') }}>Log out</button></div>
      </div>
      <div className="stats">
        <div><b>{courses.length}</b>Courses</div><div><b>{done}</b>Lessons done</div><div><b>{regs.length}</b>Live seats</div><div><b>{saved.length}</b>Saved episodes</div>
      </div>
      <div className="tabs">{tabs.map(([k, l, n]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l} {n !== undefined && <sup>{n}</sup>}</button>)}</div>

      {tab === 'courses' && (courses.length ? courses.map(c => {
        const p = api.getProgress(c.id), pct = Math.round(p.completed.length / c.lessonCount * 100), first = c.modules[0].lessons[0].id
        return (
          <div className="prog" key={c.id}>
            <Link to={'/courses/' + c.id} className="media"><Art seed={c.id} w={400} h={250} /></Link>
            <div><span className={'tag ' + (c.type === 'live' ? 'live' : 'rec')}>{c.type === 'live' ? 'Live cohort' : 'Recorded'}</span><h3>{c.title}</h3>
              <div className="pbar"><i style={{ width: pct + '%' }} /></div><span className="mono muted" style={{ fontSize: 11.5 }}>{p.completed.length} of {c.lessonCount} lessons · {pct}%</span></div>
            <Link to={`/learn/${c.id}/${p.lastLessonId || first}`} className="btn btn-ink btn-sm">{pct === 100 ? 'Review' : pct ? 'Continue' : 'Start'} <Arrow /></Link>
          </div>)
      }) : <div className="empty"><h3>No courses yet</h3><p style={{ marginBottom: 24 }}>Browse the catalogue to begin. The first lesson of every course is free.</p><Link to="/courses" className="btn btn-ink">Browse courses <Arrow /></Link></div>)}

      {tab === 'live' && <LiveTab regs={regs} />}

      {tab === 'wishlist' && (wish.length ? <div className="cgrid">{wish.map((c, i) => <CourseCard key={c.id} c={c} i={i} />)}</div>
        : <div className="empty"><h3>Your wishlist is empty</h3><p style={{ marginBottom: 24 }}>Tap ♡ Wishlist on any course to save it here.</p><Link to="/courses" className="btn btn-ink">Browse courses</Link></div>)}

      {tab === 'saved' && (eps.length ? <div className="dark" style={{ padding: 32, borderRadius: 10 }}><div className="cgrid">{eps.map(e => <EpisodeCard key={e.id} e={e} />)}</div></div>
        : <div className="empty"><h3>Your list is empty</h3><p style={{ marginBottom: 24 }}>Save podcast episodes to watch later.</p><Link to="/podcast" className="btn btn-ink">Explore the podcast <Arrow /></Link></div>)}

      {tab === 'orders' && (orders.length ? <table className="orders"><thead><tr><th>Order</th><th>Item</th><th>Date</th><th>Method</th><th style={{ textAlign: 'right' }}>Amount</th></tr></thead>
        <tbody>{orders.map(o => <tr key={o.id}><td className="mono">{o.id}</td><td>{(o.type === 'bundle' ? api.getBundleSync(o.productId) : api.getCourseSync(o.productId))?.title}</td><td>{fmtDate(o.createdAt.slice(0, 10))}</td><td style={{ textTransform: 'uppercase' }} className="mono">{o.method}</td><td style={{ textAlign: 'right' }}>{inr(o.amount)}</td></tr>)}</tbody></table>
        : <div className="empty"><h3>No orders yet</h3></div>)}

      {tab === 'profile' && (
        <form style={{ maxWidth: 520 }} onSubmit={async e => { e.preventDefault(); setUser(await api.updateProfile(form)); toast('Profile saved') }}>
          <div className="field"><label>Full name</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
          <div className="field"><label>Email</label><input value={user.email} disabled /></div>
          <div className="field"><label>Mobile</label><input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
          <div className="field"><label>Experience</label><select value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })}><option>Beginner</option><option>Some market knowledge</option><option>Experienced learner</option></select></div>
          <button className="btn btn-ink">Save changes <Arrow /></button>
          <p className="muted" style={{ marginTop: 18, fontSize: 14 }}>Want to change your password? <Link to="/account/password" className="link">Update password</Link></p>
        </form>)}

      <AdSlot style={{ marginTop: 80 }} />
    </div>
  )
}

function LiveTab({ regs }) {
  const list = regs.map(api.getLiveSessionSync).filter(Boolean)
  if (!list.length) return <div className="empty"><h3>No live seats reserved</h3><p style={{ marginBottom: 24 }}>Reserve a seat in an upcoming session.</p><Link to="/live" className="btn btn-ink">View schedule <Arrow /></Link></div>
  return list.map(s => {
    const d = new Date(s.date + 'T00:00:00')
    return (
      <Link to={'/live/' + s.id} className="lv" key={s.id}>
        <div className="d">{String(d.getDate()).padStart(2, '0')}<small>{d.toLocaleDateString('en-IN', { month: 'short', weekday: 'short' })}</small></div>
        <div><span className="tag gold">✓ Seat reserved</span><h4>{s.title}</h4></div>
        <div className="info">{fmtTime(s.start)} – {fmtTime(s.end)} IST<br />{api.getMentorSync(s.mentorId).name}</div>
        <span className="link" style={{ justifySelf: 'end' }}>Details →</span>
      </Link>)
  })
}
