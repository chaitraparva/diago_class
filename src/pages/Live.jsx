import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import * as api from '../services/api'
import { useApp } from '../context/AppContext'
import VideoPlayer from '../components/VideoPlayer'
import { AdSlot } from '../components/Ads'
import { Arrow, fmtDate, fmtTime, Loader, useTitle } from '../components/ui'
import NotFound from './NotFound'

export function LiveList() {
  useTitle('Live training')
  const [list, setList] = useState(null), { version } = useApp()
  useEffect(() => { api.getLiveSessions().then(setList) }, [])
  if (!list) return <Loader />
  const regs = api.getLiveRegistrations()
  const upcoming = list.filter(s => s.seatsLeft > 0), past = list.filter(s => s.seatsLeft === 0)
  return (
    <>
      <header className="phead"><div className="wrap">
        <span className="kicker"><b>Live training</b> · all times IST</span>
        <h1>On the <em>calendar.</em></h1>
        <p>Join a mentor live, ask questions in real time and watch the recording afterwards. Dates below are a sample until batches are confirmed.</p>
      </div></header>
      <div className="wrap" style={{ paddingBottom: 120 }}>
        {upcoming.map(s => {
          const d = new Date(s.date + 'T00:00:00'), r = regs.includes(s.id)
          return (
            <Link to={'/live/' + s.id} className="lv" key={s.id}>
              <div className="d">{String(d.getDate()).padStart(2, '0')}<small>{d.toLocaleDateString('en-IN', { month: 'short', weekday: 'short' })}</small></div>
              <div><span className={'tag ' + (s.free ? 'rec' : 'live')}>{s.free ? 'Free open session' : 'Live cohort'}</span><h4>{s.title}</h4></div>
              <div className="info">{fmtTime(s.start)} – {fmtTime(s.end)} IST<br />{api.getMentorSync(s.mentorId).name}<div className="seatbar"><i style={{ width: (100 - s.seatsLeft / s.seats * 100) + '%' }} /></div>{s.seatsLeft} of {s.seats} seats left</div>
              <span className={r ? 'tag gold' : 'link'} style={{ justifySelf: 'end' }}>{r ? '✓ Seat reserved' : 'Details →'}</span>
            </Link>)
        })}
        <AdSlot style={{ margin: '64px 0' }} />
        <span className="kicker">Past sessions · recordings</span>
        <div style={{ marginTop: 18 }}>{past.map(s => (
          <Link to={'/live/' + s.id} className="lv" key={s.id}>
            <div className="d" style={{ opacity: .5 }}>{s.date.slice(8)}<small>{fmtDate(s.date).slice(3)}</small></div>
            <div><span className="tag">Recording</span><h4>{s.title}</h4></div>
            <div className="info">{api.getMentorSync(s.mentorId).name}</div>
            <span className="link" style={{ justifySelf: 'end' }}>Watch →</span>
          </Link>))}</div>
      </div>
    </>
  )
}

export function LiveDetail() {
  const { id } = useParams(), nav = useNavigate(), { user, toast, refresh } = useApp()
  const [s, setS] = useState(undefined)
  useEffect(() => { api.getLiveSession(id).then(setS) }, [id])
  useTitle(s?.title)
  if (s === undefined) return <Loader />
  if (!s) return <NotFound />
  const reg = user && api.getLiveRegistrations().includes(s.id)
  const course = s.courseId && api.getCourseSync(s.courseId), mentor = api.getMentorSync(s.mentorId)
  const needsCourse = course && !api.isEnrolled(course.id)
  const toggle = () => {
    if (!user) return nav('/login?next=/live/' + s.id)
    const on = api.toggleLiveRegistration(s.id); refresh(); toast(on ? 'Seat reserved. See you there.' : 'Seat released')
  }
  return (
    <>
      <section className="cd-hero dark">
        <div className="wrap cd-grid">
          <div>
            <span className="kicker"><Link to="/live">Live</Link> / <b>{s.recordingUrl ? 'Recording' : s.free ? 'Free open session' : 'Live cohort'}</b></span>
            <h1>{s.title.split(': ').pop()}</h1>
            <p className="lead">{s.description}</p>
            <div className="cd-facts">
              <div><b>{fmtDate(s.date)}</b>Date</div>
              <div><b>{fmtTime(s.start)}</b>Starts (IST)</div>
              <div><b>{mentor.name}</b>Mentor</div>
              {!s.recordingUrl && <div><b>{s.seatsLeft}/{s.seats}</b>Seats left</div>}
            </div>
          </div>
          <div className="buybox">
            {s.recordingUrl ? <VideoPlayer src={s.recordingUrl} poster={s.recordingUrl.replace('videos', 'posters').replace('.mp4', '.jpg')} />
              : <video src="/media/videos/trailer.mp4" poster="/media/posters/trailer.jpg" muted autoPlay loop playsInline />}
            <div className="in">
              {s.recordingUrl ? <p className="muted">This session has ended. The recording is available above.</p> : needsCourse ? <>
                <p className="muted" style={{ marginBottom: 18 }}>This session is part of <b style={{ color: 'var(--ink)' }}>{course.title}</b>. Enrol in the course to join.</p>
                <Link to={'/courses/' + course.id} className="btn btn-ink btn-block">View course <Arrow /></Link>
              </> : <>
                <button className={'btn btn-block ' + (reg ? 'btn-line' : 'btn-ink')} onClick={toggle}>{reg ? '✓ Seat reserved · release' : 'Reserve my seat'}</button>
                {reg && <p className="muted" style={{ fontSize: 13.5, textAlign: 'center', marginTop: 12 }}>The join link appears here 15 minutes before the start. (Connect Zoom, Google Meet or YouTube Live via <span className="mono">meetingUrl</span>.)</p>}
              </>}
              <ul><li>Format <b>Online, interactive</b></li><li>Duration <b>{fmtTime(s.start)} – {fmtTime(s.end)}</b></li><li>Recording <b>Shared after session</b></li></ul>
            </div>
          </div>
        </div>
      </section>
      <div className="wrap" style={{ padding: '72px 32px 120px' }}><AdSlot /></div>
    </>
  )
}
