import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import * as api from '../services/api'
import { useApp } from '../context/AppContext'
import VideoPlayer from '../components/VideoPlayer'
import { Arrow, Loader, useTitle } from '../components/ui'
import NotFound from './NotFound'

export default function Learn() {
  const { courseId, lessonId } = useParams(), nav = useNavigate(), { user, toast, version, refresh } = useApp()
  const [c, setC] = useState(undefined)
  useEffect(() => { api.getCourse(courseId).then(setC) }, [courseId])
  const lessons = c ? c.modules.flatMap(m => m.lessons.map(l => ({ ...l, module: m.title }))) : []
  const idx = lessons.findIndex(l => l.id === lessonId), lesson = lessons[idx]
  useTitle(lesson?.title)
  const owned = c && user && api.isEnrolled(c.id)
  const canWatch = lesson && (lesson.free || owned)
  useEffect(() => { if (owned && lesson) api.setLastLesson(c.id, lesson.id) }, [owned, lessonId])

  if (c === undefined) return <div className="dark" style={{ minHeight: '80vh' }}><Loader /></div>
  if (!c || !lesson) return <NotFound />
  const prog = user ? api.getProgress(c.id) : { completed: [] }
  const pct = Math.round(prog.completed.length / lessons.length * 100)
  const isDone = prog.completed.includes(lesson.id)
  const next = lessons[idx + 1], prev = lessons[idx - 1]

  const complete = () => {
    if (!owned) return
    api.markLesson(c.id, lesson.id, !isDone); refresh()
    if (!isDone) toast(prog.completed.length + 1 === lessons.length ? 'Course complete. Well done!' : 'Lesson marked complete')
  }
  const onEnded = () => { if (owned && !isDone) { api.markLesson(c.id, lesson.id, true); refresh() } }

  return (
    <div className="learn">
      <div className="learn-main">
        <div className="crumbs"><Link to="/courses">Courses</Link> / <Link to={'/courses/' + c.id}>{c.title}</Link> / {lesson.module}</div>
        {canWatch
          ? <VideoPlayer key={lesson.id} src={lesson.videoUrl} poster={lesson.videoUrl.replace('videos', 'posters').replace('.mp4', '.jpg')} autoPlay onEnded={onEnded} />
          : <div className="player"><div className="locked">
              <span className="kicker">Lesson {idx + 1} · locked</span>
              <h3>Enrol to unlock <em>this lesson.</em></h3>
              <p className="muted">The first lesson is free. Enrol to watch all {lessons.length} lessons.</p>
              <Link to={`/checkout/course/${c.id}`} className="btn btn-gold">Enrol now <Arrow /></Link>
            </div></div>}
        <span className="kicker" style={{ display: 'block', marginTop: 28 }}>Lesson {idx + 1} of {lessons.length} · {lesson.duration}{lesson.free && !owned ? ' · Free preview' : ''}</span>
        <h1>{lesson.title}</h1>
        <p className="muted" style={{ maxWidth: 680 }}>In this lesson we cover {lesson.title.toLowerCase()} step by step, with examples on real charts. Lesson notes and exercises will appear here once the course content is uploaded.</p>
        <div className="learn-actions">
          {prev && <button className="btn btn-line btn-sm" onClick={() => nav(`/learn/${c.id}/${prev.id}`)}>← Previous</button>}
          {owned && <button className="btn btn-line btn-sm" onClick={complete}>{isDone ? '✓ Completed' : 'Mark as complete'}</button>}
          {next && <button className="btn btn-gold btn-sm" onClick={() => nav(`/learn/${c.id}/${next.id}`)}>Next lesson →</button>}
          {!owned && <Link to={`/checkout/course/${c.id}`} className="btn btn-gold btn-sm">Enrol to continue</Link>}
        </div>
      </div>
      <aside className="learn-side">
        <div className="hd">
          <h4>{c.title}</h4>
          {owned ? <><div className="pbar"><i style={{ width: pct + '%' }} /></div><span className="mono" style={{ fontSize: 11, color: 'var(--mute-d)' }}>{pct}% complete</span></>
            : <span className="mono" style={{ fontSize: 11, color: 'var(--mute-d)' }}>PREVIEW MODE</span>}
        </div>
        {c.modules.map(m => (
          <div key={m.id}>
            <div className="mod">{m.title}</div>
            {m.lessons.map(l => {
              const open = l.free || owned, d = prog.completed.includes(l.id)
              return (
                <Link key={l.id} to={`/learn/${c.id}/${l.id}`} className={'ls' + (l.id === lesson.id ? ' on' : '')}>
                  <span className={'ck' + (d ? ' done' : '')}>{d ? '✓' : open ? '' : '🔒'}</span>
                  <span>{l.title}</span><small>{l.duration}</small>
                </Link>)
            })}
          </div>))}
      </aside>
    </div>
  )
}
