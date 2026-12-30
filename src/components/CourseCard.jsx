import { useState } from 'react'
import { Link } from 'react-router-dom'
import CourseModal from './CourseModal.jsx'
import { fee, isFree } from '../services/courses.js'

const icons = {
  layers: <path d="m3 8 9-5 9 5-9 5-9-5Zm0 5 9 5 9-5M3 18l9 5 9-5" />,
  chart: <path d="M3 20V4m0 16h18M6 15l5-5 4 3 6-8" />,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>
}

export default function CourseCard({ course }) {
  const [open, setOpen] = useState(false)
  return (
    <article className="program-card">
      <div className="card-top">
        <span className="course-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[course.icon]}</svg></span>
        <span className="level">{course.level}</span>
      </div>
      <h3><Link to={`/courses/${course.slug}`}>{course.title}</Link></h3>
      <p>{course.description}</p>
      <div className={'course-fee ' + (isFree(course) ? 'free-fee' : 'paid-fee')}>{isFree(course) ? 'Free course' : `Paid · ${fee(course)}`}</div>
      <div className="card-meta">{course.duration} · Self-paced learning</div>
      <button type="button" className="text-button" onClick={() => setOpen(true)}>View program →</button>
      {open && <CourseModal course={course} onClose={() => setOpen(false)} />}
    </article>
  )
}
