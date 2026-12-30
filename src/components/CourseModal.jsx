import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { fee, isFree } from '../services/courses.js'

export default function CourseModal({ course, onClose }) {
  const ref = useRef(null)
  useEffect(() => { if (!ref.current.open) ref.current.showModal() }, [])
  const free = isFree(course)
  const rows = [['Course fee', fee(course)], ['Level', course.level], ['Duration', course.duration], ['Topics', course.syllabus.length], ['Format', 'Self-paced, online']]
  return (
    <dialog ref={ref} className="course-modal" aria-label={course.title} onClose={onClose} onClick={e => e.target === ref.current && onClose()}>
      <div className="course-modal-inner">
        <button type="button" className="course-modal-close" aria-label="Close" onClick={onClose}>×</button>
        <h3>{course.title}</h3>
        <p>{course.description}</p>
        <div className="course-modal-pills"><span>{free ? 'Free' : 'Paid'}</span><span>{course.level}</span></div>
        <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <Link className="course-modal-cta" to={free ? `/learn/${course.slug}/1` : `/contact?interest=${encodeURIComponent(course.title)}`}>{free ? 'Start free course' : 'Enrol now'} ›</Link>
        <Link className="course-modal-more" to={`/courses/${course.slug}`}>See the full syllabus</Link>
      </div>
    </dialog>
  )
}
