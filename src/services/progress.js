import { read, write } from './db.js'

const key = email => 'parva-progress:' + email
export const getProgress = email => read(key(email), {})
export function setLessonDone(email, slug, index, done) {
  const progress = { ...getProgress(email), [`${slug}-${index}`]: done }
  write(key(email), progress)
  return progress
}
export function resetProgress(email) { write(key(email), {}); return {} }
export const doneCount = (progress, course) => course.lessons.filter((_, i) => progress[`${course.slug}-${i}`]).length
