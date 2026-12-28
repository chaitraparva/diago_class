import { Link, useParams } from 'react-router-dom'
import { fee, getCourse, isFree } from '../services/courses.js'
import { Page, TopicList } from '../components/ui.jsx'
import NotFound from './NotFound.jsx'

export default function CourseDetail() {
  const course = getCourse(useParams().slug)
  if (!course) return <NotFound />
  const free = isFree(course)
  return (
    <Page kicker={`${course.level.toUpperCase()} PROGRAM`} title={course.title} intro={course.description}>
      <p><strong>Proposed duration</strong> · {course.duration}</p>
      <p className="course-fee">{fee(course)}{free ? ' · Free course' : ' · Proposed course fee'}</p>
      <Link className="button primary" to={free ? `/learn/${course.slug}/1` : `/contact?interest=${encodeURIComponent(course.title)}`}>{free ? 'Start free course →' : 'Enquire about enrollment →'}</Link>
      <h3 className="subheading">Learning outcome</h3><p>{course.outcome}</p>
      <h3 className="subheading">{free ? 'Video lessons' : 'Lessons'}</h3>
      <div className="lesson-list">{course.lessons.map((l, i) => free
        ? <Link key={l.title} className="lesson-row" to={`/learn/${course.slug}/${i + 1}`}><span className="lesson-number">0{i + 1}</span><span>{l.title}</span><span className="lesson-action">▶ Watch</span></Link>
        : <div key={l.title} className="lesson-row"><span className="lesson-number">0{i + 1}</span><span>{l.title}</span><span className="lesson-action">Paid</span></div>)}</div>
      {!free && <>
        <h3 className="subheading">Sample lesson preview</h3>
        {course.lessons.map(l => <details key={l.title} className="guide-details"><summary>{l.title}</summary><p>{l.text}</p></details>)}
      </>}
      <h3 className="subheading">Course syllabus</h3><TopicList topics={course.syllabus} idPrefix="topic" />
    </Page>
  )
}
