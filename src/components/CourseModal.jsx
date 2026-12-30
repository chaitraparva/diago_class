import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { fee, isFree } from '../services/courses.js'

export default function CourseModal({ course, onClose, onBack, openTopic }) {
  const ref = useRef(null)
  useEffect(() => { if (!ref.current.open) ref.current.showModal() }, [])
  const free = isFree(course)
  return (
    <dialog ref={ref} className="course-modal" aria-label={course.title} onClose={onClose} onClick={e => e.target === ref.current && onClose()}>
      <div className="course-modal-inner">
        <button type="button" className="course-modal-close" aria-label="Close" onClick={onClose}>×</button>
        {onBack && <button type="button" className="course-modal-back" onClick={onBack}>← All courses</button>}
        <span className="course-modal-label">{course.level} program</span>
        <h2>{course.title}</h2>
        <p>{course.description}</p>
        <p><strong>Duration</strong> · {course.duration}</p>
        <p><strong>{fee(course)} · Course fee</strong></p>
        <h3>Learning outcome</h3>
        <p>{course.outcome}</p>
        <h3>Course syllabus</h3>
        <ol>{course.syllabus.map(topic => <li key={topic.title}><details open={topic.title === openTopic}><summary>{topic.title}</summary><ul>{topic.points.map(point => <li key={point}>{point}</li>)}</ul></details></li>)}</ol>
        <Link className="course-modal-cta" to={free ? `/learn/${course.slug}/1` : `/contact?interest=${encodeURIComponent(course.title)}`}>{free ? 'Start free course' : 'Enquire about enrollment'} →</Link>
        <Link className="course-modal-more" to={`/courses/${course.slug}`}>Open the course page</Link>
      </div>
    </dialog>
  )
}
