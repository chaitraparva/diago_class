import { useEffect, useRef, useState } from 'react'
import { allCourses, fee } from '../services/courses.js'
import CourseModal from './CourseModal.jsx'

function CourseList({ onPick, onClose }) {
  const ref = useRef(null)
  useEffect(() => { if (!ref.current.open) ref.current.showModal() }, [])
  return (
    <dialog ref={ref} className="course-modal" aria-label="Explore courses" onClose={onClose} onClick={e => e.target === ref.current && onClose()}>
      <div className="course-modal-inner">
        <button type="button" className="course-modal-close" aria-label="Close" onClick={onClose}>×</button>
        <span className="course-modal-label">Learning paths</span>
        <h2>Explore courses</h2>
        <p>Choose a course to see its syllabus.</p>
        <div className="course-list">{allCourses.map(c => <button key={c.slug} type="button" onClick={() => onPick(c)}><span>{c.title}<small>{c.level} · {c.duration}</small></span><em>{fee(c)} ›</em></button>)}</div>
      </div>
    </dialog>
  )
}

export default function CourseExplorer({ onClose }) {
  const [course, setCourse] = useState(null)
  return course
    ? <CourseModal key={course.slug} course={course} onClose={onClose} onBack={() => setCourse(null)} />
    : <CourseList onPick={setCourse} onClose={onClose} />
}
