// Course data. Today it comes from JSON; later fetch it from your database here.
import courses from '../data/courses.json'
import settings from '../data/site.json'

export const allCourses = courses
export const getCourse = slug => courses.find(c => c.slug === slug)
export const isFree = course => course.price === 0
export const freeCourses = courses.filter(isFree)
export const fee = course => isFree(course) ? 'Free' : `${settings.settings.courseCurrency} ${course.price}`

export function videoId(value) {
  const match = String(value || '').match(/(?:v=|youtu\.be\/|embed\/|shorts\/)?([A-Za-z0-9_-]{11})(?:[?&#].*)?$/)
  return match ? match[1] : ''
}
