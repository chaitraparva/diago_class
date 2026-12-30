import { useState } from 'react'
import { Link } from 'react-router-dom'
import CourseModal from '../components/CourseModal.jsx'
import site from '../data/site.json'
import services from '../data/services.json'
import { allCourses, freeCourses } from '../services/courses.js'
import HeroCarousel from '../components/HeroCarousel.jsx'
import Banner from '../components/Banner.jsx'
import CourseCard from '../components/CourseCard.jsx'
import MarketWatch from '../components/MarketWatch.jsx'
import ContactBanner from '../components/ContactBanner.jsx'
import { FeatureGrid } from '../components/ui.jsx'

const topics = [[0, 4], [1, 4], [3, 2], [4, 0]].map(([c, t]) => ({ course: allCourses[c], title: allCourses[c].syllabus[t].title }))

export default function Home() {
  const [topic, setTopic] = useState(null)
  const metrics = [
    [allCourses.length, 'Learning programs'],
    [freeCourses.length, 'Free courses'],
    [allCourses.length - freeCourses.length, 'Specialist courses'],
    [allCourses.reduce((n, c) => n + c.syllabus.length, 0), 'Syllabus topics']
  ]
  return (
    <>
      <HeroCarousel />
      <section className="academy-metrics" aria-label="Academy course overview">
        <div className="shell metrics-inner">{metrics.map(([n, label]) => <div key={label}><strong>{n}</strong><span>{label}</span></div>)}</div>
      </section>
      <Banner className="announcement-banner" label="Academy updates" messages={site.banners.announcements} to="/courses" linkText="View courses" />
      <section className="section shell">
        <div className="section-heading"><div><div className="kicker">LEARNING PATHS</div><h2>All courses</h2></div><p>Start free, then move to specialist study when you are ready.</p></div>
        <div className="program-grid">{allCourses.map(c => <CourseCard key={c.slug} course={c} />)}</div>
        <p><Link className="text-button" to="/courses">See all courses →</Link></p>
      </section>
      <section id="learning-topics" className="section shell topic-section">
        <div className="section-heading"><div><div className="kicker">LEARNING LIBRARY</div><h2>Explore learning topics</h2></div><p>Open a topic to see the study points covered in its course.</p></div>
        <div className="topic-grid">{topics.map(t => <article key={t.title} className="topic-card"><span className="topic-category">{t.course.title}</span><h3>{t.title}</h3><p>{t.course.level} · Study topic</p><button type="button" className="text-button" onClick={() => setTopic(t)}>View topic →</button></article>)}</div>
      </section>
      {topic && <CourseModal course={topic.course} openTopic={topic.title} onClose={() => setTopic(null)} />}
      <section id="services" className="section service-section">
        <div className="shell">
          <div className="kicker">OUR SERVICES</div><h2>Support beyond the classroom</h2>
          <div className="service-grid">{services.map((s, i) => <article key={s.slug}><span>0{i + 1}</span><h3>{s.title}</h3><p>{s.summary}</p><Link className="text-button" to={`/services#${s.slug}`}>What’s included →</Link></article>)}</div>
        </div>
      </section>
      <MarketWatch />
      <section className="section shell"><div className="kicker">WHY LEARN WITH US</div><h2>Built around your learning</h2><FeatureGrid items={site.benefits} /></section>
      <Banner className="learning-banner" label="Learning highlights" messages={site.banners.learning} to="/resources" linkText="Browse resources" />
      <ContactBanner />
    </>
  )
}
