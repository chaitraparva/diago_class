import { useState } from 'react'
import { Link } from 'react-router-dom'
import site from '../data/site.json'
import { useAuth } from '../context/AuthContext.jsx'
import { freeCourses } from '../services/courses.js'
import { doneCount, getProgress, resetProgress } from '../services/progress.js'
import { BulletList, Details, Page, TopicList } from '../components/ui.jsx'

export default function Dashboard() {
  const { user } = useAuth()
  const [progress, setProgress] = useState(() => getProgress(user.email))
  const [confirming, setConfirming] = useState(false)
  const portal = site.portal.map(([title, ...points]) => ({ title, points }))

  return (
    <Page id="learning" kicker="STUDENT AREA" title={`Welcome, ${user.name}`} intro="Continue your free courses and track your progress.">
      <div className="program-grid">{freeCourses.map(course => {
        const done = doneCount(progress, course)
        const total = course.lessons.length
        const next = course.lessons.findIndex((_, i) => !progress[`${course.slug}-${i}`])
        return (
          <article key={course.slug} className="program-card">
            <h3>{course.title}</h3>
            <p>{course.description}</p>
            <div className="progress-line"><strong>{done} of {total} lessons</strong><span>{Math.round(done / total * 100)}%</span></div>
            <div className="progress-track"><div style={{ width: `${done / total * 100}%` }} /></div>
            <Link className="button primary" to={`/learn/${course.slug}/${next < 0 ? 1 : next + 1}`}>{done === 0 ? 'Start course' : done === total ? 'Watch again' : 'Continue'} →</Link>
          </article>
        )
      })}</div>
      <p>{confirming
        ? <>Clear all completion marks? <button type="button" className="text-button" onClick={() => { setProgress(resetProgress(user.email)); setConfirming(false) }}>Yes, reset</button> <button type="button" className="text-button" onClick={() => setConfirming(false)}>Cancel</button></>
        : <button type="button" className="text-button" onClick={() => setConfirming(true)}>Reset progress</button>}</p>
      <p>The learning dashboard preview allows visitors to open sample lessons and track progress on the current device. Free courses show the available sample lessons. Paid courses show an introductory preview and an enrollment enquiry.</p>
      <Details title="Student portal features"><TopicList topics={portal} /><BulletList items={site.portalNotes} /><p className="fine-print">Account-based features, certificates and payments require additional integration.</p></Details>
    </Page>
  )
}
