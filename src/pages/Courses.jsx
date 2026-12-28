import { useSearchParams } from 'react-router-dom'
import site from '../data/site.json'
import { allCourses, isFree } from '../services/courses.js'
import CourseCard from '../components/CourseCard.jsx'
import { Page } from '../components/ui.jsx'

const filters = [['all', 'All courses'], ['free', 'Free courses'], ['paid', 'Paid courses']]

export default function Courses() {
  const [params, setParams] = useSearchParams()
  const type = params.get('type') || 'all'
  const list = allCourses.filter(c => type === 'all' || (type === 'free') === isFree(c))
  return (
    <Page id="programs" kicker="LEARNING PATHS" title="Explore our courses" intro="Choose a structured path that fits your experience and learning goals. Fees below are proposed and should be confirmed before publication.">
      <div className="course-filters" aria-label="Filter courses">
        <div className="filter-buttons">{filters.map(([key, label]) => <button type="button" key={key} aria-pressed={type === key} onClick={() => setParams(key === 'all' ? {} : { type: key }, { replace: true })}>{label}</button>)}</div>
        <p className="fine-print">Paid course fees are proposed in {site.settings.courseCurrency}. Confirm fees and availability before enrolling.</p>
      </div>
      <div className="program-grid">{list.map(c => <CourseCard key={c.slug} course={c} />)}</div>
    </Page>
  )
}
