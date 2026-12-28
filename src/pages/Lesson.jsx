import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { getCourse, isFree, videoId } from '../services/courses.js'
import { getProgress, setLessonDone } from '../services/progress.js'
import { Page } from '../components/ui.jsx'

export default function Lesson() {
  const { slug, lesson } = useParams()
  const { user } = useAuth()
  const [progress, setProgress] = useState(() => getProgress(user.email))
  const course = getCourse(slug)
  const index = Number(lesson) - 1
  if (!course || !isFree(course) || !course.lessons[index]) return <Navigate to="/courses" replace />

  const item = course.lessons[index]
  const id = videoId(item.video)
  const done = !!progress[`${slug}-${index}`]

  return (
    <Page kicker={`LESSON ${index + 1} OF ${course.lessons.length} · ${course.title.toUpperCase()}`} title={item.title}>
      <div className="lesson-layout">
        <div>
          {id ? <>
            <div className="video-frame"><iframe key={id} src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`} title={`${item.title} video lesson`} allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div>
            <p className="fine-print">Sample video from YouTube, made by its own channel. <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer">Open on YouTube</a></p>
          </> : <p className="fine-print">Video coming soon.</p>}
          <p>{item.text}</p>
          <h3 className="subheading">Study prompt</h3>
          <p>Summarize this concept in your own words and record one question in your learning journal.</p>
          <div className="lesson-nav">
            {index > 0 && <Link className="button secondary" to={`/learn/${slug}/${index}`}>← Previous</Link>}
            <button type="button" className="button primary" onClick={() => setProgress(setLessonDone(user.email, slug, index, !done))}>{done ? 'Mark as incomplete' : 'Mark complete'}</button>
            {index < course.lessons.length - 1 && <Link className="button secondary" to={`/learn/${slug}/${index + 2}`}>Next →</Link>}
          </div>
        </div>
        <aside>
          <h3>Course lessons</h3>
          <div className="lesson-list">{course.lessons.map((l, i) => <Link key={l.title} className={'lesson-row' + (i === index ? ' active' : '')} to={`/learn/${slug}/${i + 1}`}><span className="lesson-number">{progress[`${slug}-${i}`] ? '✓' : `0${i + 1}`}</span><span>{l.title}</span></Link>)}</div>
          <Link className="text-button" to="/dashboard">← My courses</Link>
        </aside>
      </div>
    </Page>
  )
}
