import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import * as api from '../services/api'
import { useApp } from '../context/AppContext'
import { Art, Arrow, CourseCard, EpisodeCard, NeedLogin, fmtDate, fmtTime, inr, useTitle } from '../components/ui'
import { P, img, courseMedia } from '../data/media'

export default function Dashboard() {
  useTitle('My learning')
  const { user, logout, toast, setUser, version } = useApp(), nav = useNavigate()
  const [tab, setTab] = useState('overview')
  const [form, setForm] = useState(() => ({ name: user?.name || '', phone: user?.phone || '', experience: user?.experience || 'Beginner' }))
  if (!user) return <div className="wrap" style={{ padding: '80px 32px' }}><NeedLogin text="Log in to see your learning" /></div>

  const courses = api.ownedCourseIds().map(api.getCourseSync)
  const regs = api.getLiveRegistrations(), saved = api.getSavedEpisodes(), orders = api.getOrders()
  const eps = api.allEpisodesSync().filter(e => saved.includes(e.id))
  const done = courses.reduce((n, c) => n + api.getProgress(c.id).completed.length, 0)
  const wish = api.getWishlist().map(api.getCourseSync).filter(Boolean)
  const tabs = [['overview', 'Overview'], ['courses', 'My courses', courses.length], ['wishlist', 'Wishlist', wish.length], ['live', 'Live sessions', regs.length], ['saved', 'Saved episodes', saved.length], ['orders', 'Orders', orders.length], ['profile', 'Quick edit']]

  return (
    <div className="wrap" style={{ paddingBottom: 120 }}>
      <div className="crumbs-f" style={{ paddingTop: 30 }}><Link to="/">Home</Link> › <b>Dashboard</b></div>
      <div className="uhead">
        <div className="uav">{user.photo ? <img src={user.photo} alt="" /> : user.name[0].toUpperCase()}</div>
        <div className="uinfo"><h1>{user.name} <span className="ubadge">{user.experience === 'Experienced learner' ? 'PRO' : 'LEARNER'}</span></h1><span>Student · member since {fmtDate(user.createdAt.slice(0, 10))}</span></div>
        <div className="uact"><Link to="/account/profile" className="btn btn-gold btn-sm">Edit Profile</Link><button className="btn btn-line btn-sm" onClick={() => { logout(); toast('Logged out'); nav('/') }}>Log out</button></div>
      </div>
      <div className="tabs">{tabs.map(([k, l, n]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l} {n !== undefined && <sup>{n}</sup>}</button>)}</div>

      {tab === 'courses' && (courses.length ? courses.map(c => {
        const p = api.getProgress(c.id), pct = Math.round(p.completed.length / c.lessonCount * 100), first = c.modules[0].lessons[0].id
        return (
          <div className="prog" key={c.id}>
            <Link to={'/courses/' + c.id} className="media"><img src={img(courseMedia(c.id).photo, 500, 320)} alt="" /></Link>
            <div><span className={'tag ' + (c.type === 'live' ? 'live' : 'rec')}>{c.type === 'live' ? 'Live cohort' : 'Recorded'}</span><h3>{c.title}</h3>
              <div className="pbar"><i style={{ width: pct + '%' }} /></div><span className="mono muted" style={{ fontSize: 11.5 }}>{p.completed.length} of {c.lessonCount} lessons · {pct}%</span></div>
            <Link to={`/learn/${c.id}/${p.lastLessonId || first}`} className="btn btn-ink btn-sm">{pct === 100 ? 'Review' : pct ? 'Continue' : 'Start'} <Arrow /></Link>
          </div>)
      }) : <div className="empty"><h3>No courses yet</h3><p style={{ marginBottom: 24 }}>Browse the catalogue to begin. The first lesson of every course is free.</p><Link to="/courses" className="btn btn-ink">Browse courses <Arrow /></Link></div>)}

      {tab === 'overview' && <Overview courses={courses} done={done} regs={regs} saved={saved} orders={orders} wish={wish} go={setTab} />}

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

function Spark({ pts }) {
  const w = 520, h = 150, mx = Math.max(...pts), d = pts.map((v, i) => `${i ? 'L' : 'M'}${(i / (pts.length - 1)) * w},${h - (v / mx) * (h - 14) - 4}`).join(' ')
  return <svg viewBox={`0 0 ${w} ${h}`} className="spark" preserveAspectRatio="none"><defs><linearGradient id="spg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#D4AF37" stopOpacity=".35" /><stop offset="1" stopColor="#D4AF37" stopOpacity="0" /></linearGradient></defs><path d={d + ` L${w},${h} L0,${h} Z`} fill="url(#spg)" /><path d={d} fill="none" stroke="#D4AF37" strokeWidth="2.5" /></svg>
}

function Overview({ courses, done, regs, saved, orders, wish, go }) {
  const prog = courses.map(c => ({ c, p: api.getProgress(c.id) })).map(({ c, p }) => ({ c, pct: Math.round(p.completed.length / Math.max(1, c.lessonCount) * 100) }))
  const finished = prog.filter(x => x.pct === 100).length
  const tiles = [[finished, 'Done courses'], [courses.length - finished, 'Unfinished courses'], [done, 'Lessons completed'], [regs.length, 'Live seats'], [wish.length, 'Wishlist'], [saved.length, 'Saved episodes']]
  const quiz = [['Candlestick patterns', 80], ['Risk & position sizing', 65], ['Support & resistance', 50], ['Options basics', 30]]
  const qa = [['How do I set a stop-loss on a swing trade?', '2 answers'], ['Is a hammer valid without volume?', '1 answer'], ['Best time frame for beginners?', '4 answers']]
  const recent = [[P.w1, 'Ananya R.', 'Finished the Risk Basics module'], [P.m3, 'Karthik S.', 'Asked about MACD divergence'], [P.w3, 'Meera P.', 'Shared her trading-journal template'], [P.m1, 'Mentor', 'Posted notes from the live session']]
  return (
    <div className="ov">
      <div className="ov-tiles">{tiles.map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}</div>
      <div className="ov-3">
        <div className="ovc"><h4>Course Activity</h4>
          {prog.length ? prog.slice(0, 4).map(({ c, pct }) => <div className="ovbar" key={c.id}><div><span>{c.title}</span><b>{pct}%</b></div><i><u style={{ width: pct + '%' }} /></i></div>) : <p className="muted">Enrol in a course to track progress.</p>}
          <button className="link" onClick={() => go('courses')}>View all →</button></div>
        <div className="ovc"><h4>Q&amp;A Activity</h4>
          {qa.map(([q, a], i) => <div className="ovqa" key={q}><b>{12 - i * 3}</b><div><span>{q}</span><small>{a}</small></div></div>)}
          <Link to="/contact" className="link">Ask a question →</Link></div>
        <div className="ovc"><h4>Quiz Activity</h4>
          {quiz.map(([q, v]) => <div className="ovbar" key={q}><div><span>{q}</span><b>{v}%</b></div><i><u style={{ width: v + '%' }} /></i></div>)}
          <span className="muted" style={{ fontSize: 12 }}>Sample scores</span></div>
      </div>
      <div className="ov-2">
        <div className="ovc"><h4>Learning Hours</h4>
          <div className="ov-nums"><div><b>+{done * 12 || 42}</b><span>Minutes this week</span></div><div><b>{courses.length * 3 + 6}</b><span>Hours total</span></div><div><b>{orders.length}</b><span>Orders</span></div></div>
          <Spark pts={[4, 7, 5, 9, 8, 12, 10, 14, 13, 17, 15, 19]} />
        </div>
        <div className="ovc ov-photo"><img src={img(P.womenLaptop, 600, 500)} alt="" /><div><b>Keep going!</b><span>Learners who finish one lesson a day complete a course in 3 weeks.</span></div></div>
        <div className="ovc"><h4>Recent Activity</h4>
          {recent.map(([ph, n, t]) => <div className="ovr" key={n}><img src={img(ph, 80, 80)} alt="" /><div><b>{n}</b><span>{t}</span></div></div>)}
          <span className="muted" style={{ fontSize: 12 }}>Sample community feed</span></div>
      </div>
    </div>
  )
}
