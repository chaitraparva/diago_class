/**
 * ─────────────────────────────────────────────────────────────
 *  Diago Academy — data service (MOCK DATABASE)
 * ─────────────────────────────────────────────────────────────
 *  Every page reads and writes data ONLY through these functions.
 *  Right now they read the JSON files in /src/data and keep user
 *  data (accounts, enrolments, progress) in the browser's
 *  localStorage.
 *
 *  To connect a real database later, replace the body of each
 *  function with a call to your API / database client. Keep the
 *  same function names and return shapes, and no page needs to
 *  change. See database/DATABASE.md for the tables.
 * ─────────────────────────────────────────────────────────────
 */
import coursesData from '../data/courses.json'
import bundlesData from '../data/bundles.json'
import mentorsData from '../data/mentors.json'
import liveData from '../data/live-sessions.json'
import podcastData from '../data/podcast.json'
import adsData from '../data/ads.json'
import siteData from '../data/site.json'
import blogsData from '../data/blogs.json'
import careersData from '../data/careers.json'

const wait = (ms = 120) => new Promise(r => setTimeout(r, ms)) // simulates network latency

/* ---------- tiny localStorage "table" helper ---------- */
const mem = {}
const db = {
  get(key, fallback) {
    try { const v = localStorage.getItem('diago_' + key); return v ? JSON.parse(v) : fallback }
    catch { return key in mem ? mem[key] : fallback }
  },
  set(key, value) {
    try { localStorage.setItem('diago_' + key, JSON.stringify(value)) } catch { mem[key] = value }
  },
}

/* ---------- editable catalogue (seeded from /src/data, edited from /admin) ---------- */
const SEED = { courses: coursesData, bundles: bundlesData, mentors: mentorsData, live: liveData, podcast: podcastData, ads: adsData, blogs: blogsData, careers: careersData }
const cms = k => db.get('cms_' + k, null) || SEED[k]
const setCms = (k, v) => db.set('cms_' + k, v)
const coursesAll = () => cms('courses')
const pub = list => list.filter(x => !x.hidden)

async function hash(text) {
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
  } catch { let h = 0; for (const c of text) h = (h * 31 + c.charCodeAt(0)) | 0; return 'x' + h }
}
const publicUser = u => u && ({ id: u.id, email: u.email, name: u.name, phone: u.phone, experience: u.experience, createdAt: u.createdAt })

/* ═════════════════ CATALOGUE ═════════════════ */
export async function getCourses({ type, level, category, q } = {}) {
  await wait()
  return pub(coursesAll()).filter(c =>
    (!type || c.type === type) && (!level || c.level === level) && (!category || c.category === category) &&
    (!q || (c.title + c.shortDescription + c.category).toLowerCase().includes(q.toLowerCase())))
}
export async function getCourse(id) { await wait(); return coursesAll().find(c => c.id === id) || null }
export async function getBundles() { await wait(); return pub(cms('bundles')) }
export async function getBundle(id) { await wait(); return cms('bundles').find(b => b.id === id) || null }
export async function getMentors() { await wait(); return cms('mentors') }
export function getMentorsSync() { return cms('mentors') }
export function getMentorSync(id) { return cms('mentors').find(m => m.id === id) }
export function getCourseSync(id) { return coursesAll().find(c => c.id === id) }
export function getBundleSync(id) { return cms('bundles').find(b => b.id === id) }
export function getLiveSessionSync(id) { return cms('live').find(s => s.id === id) }
export function bundlesFor(courseId) { return pub(cms('bundles')).filter(b => b.courseIds.includes(courseId)) }
export function getCategories() { return [...new Set(pub(coursesAll()).map(c => c.category))] }

/* ═════════════════ LIVE SESSIONS ═════════════════ */
export async function getLiveSessions() { await wait(); return pub(cms('live')).sort((a, b) => a.date.localeCompare(b.date)) }
export async function getLiveSession(id) { await wait(); return cms('live').find(s => s.id === id) || null }

/* ═════════════════ PODCAST ═════════════════ */
export async function getSeasons() { await wait(); return cms('podcast').map(s => ({ ...s, episodes: pub(s.episodes) })) }
export async function getEpisode(id) {
  await wait()
  for (const s of cms('podcast')) { const e = s.episodes.find(x => x.id === id); if (e) return { ...e, seasonTitle: s.title } }
  return null
}
export function allEpisodesSync() { return cms('podcast').flatMap(s => pub(s.episodes).map(e => ({ ...e, seasonTitle: s.title }))) }

/* ═════════════════ BLOG & CAREERS ═════════════════ */
export async function getBlogs({ category } = {}) { await wait(); return pub(cms('blogs')).filter(b => !category || b.category === category).sort((a, b) => b.date.localeCompare(a.date)) }
export async function getBlog(id) { await wait(); return cms('blogs').find(b => b.id === id) || null }
export async function getCareers() { await wait(); return pub(cms('careers')) }

/* ═════════════════ SITE CONTENT & ADS ═════════════════ */
export function getSiteContent() { return siteData }
export function getAds() { return cms('ads') }

/* ═════════════════ AUTH (email → OTP → password) ═════════════════
 * PRODUCTION: move OTP generation + verification to your backend.
 * The OTP must be emailed (e.g. via Resend, SendGrid, AWS SES or
 * EmailJS) and NEVER returned to the browser. `demoOtp` below exists
 * only so the flow can be shown without an email service.
 */
const otps = {}
export async function requestOtp(email, purpose = 'signup') {
  await wait(400)
  email = email.trim().toLowerCase()
  const users = db.get('users', {})
  if (purpose === 'signup' && users[email]) throw new Error('This email already has an account. Please log in.')
  if (purpose === 'reset' && !users[email]) throw new Error("We couldn't find an account with that email.")
  const code = String(Math.floor(100000 + Math.random() * 900000))
  otps[email] = { code, purpose, expires: Date.now() + 10 * 60 * 1000 }
  return { sent: true, demoOtp: code }
}
export async function verifyOtp(email, code) {
  await wait(300)
  const o = otps[email.trim().toLowerCase()]
  if (!o) throw new Error('Please request a new code.')
  if (Date.now() > o.expires) throw new Error('This code has expired. Please resend.')
  if (o.code !== code) throw new Error("That code isn't right. Please try again.")
  o.verified = true
  return { verified: true }
}
export async function createAccount({ email, name, password, phone, experience }) {
  await wait(300)
  email = email.trim().toLowerCase()
  if (!otps[email]?.verified) throw new Error('Please verify your email first.')
  const users = db.get('users', {})
  const user = { id: 'u_' + Date.now(), email, name, phone: phone || '', experience, password: await hash(email + password), createdAt: new Date().toISOString() }
  users[email] = user; db.set('users', users); delete otps[email]
  db.set('session', email); mergeGuestCart()
  return publicUser(user)
}
export async function resetPassword(email, password) {
  await wait(300)
  email = email.trim().toLowerCase()
  if (!otps[email]?.verified) throw new Error('Please verify your email first.')
  const users = db.get('users', {})
  users[email].password = await hash(email + password); db.set('users', users); delete otps[email]
  db.set('session', email)
  return publicUser(users[email])
}
export async function login(email, password) {
  await wait(300)
  email = email.trim().toLowerCase()
  const u = db.get('users', {})[email]
  if (!u || u.password !== await hash(email + password)) throw new Error('Incorrect email or password.')
  db.set('session', email); mergeGuestCart()
  return publicUser(u)
}
export function logout() { db.set('session', null) }
export async function changePassword(current, next) {
  await wait(300)
  const e = db.get('session', null), users = db.get('users', {})
  if (!e || !users[e]) throw new Error('Please log in again.')
  if (users[e].password !== await hash(e + current)) throw new Error('Your current password is incorrect.')
  users[e].password = await hash(e + next); db.set('users', users)
  return true
}
export function currentUser() { const e = db.get('session', null); return e ? publicUser(db.get('users', {})[e]) : null }
export async function updateProfile(patch) {
  await wait()
  const e = db.get('session', null), users = db.get('users', {})
  Object.assign(users[e], patch); db.set('users', users)
  return publicUser(users[e])
}

/* ═════════════════ LEARNER DATA ═════════════════
 * Tables: enrolments, orders, progress, live_registrations, saved_episodes
 */
const uid = () => db.get('session', null)
const table = name => db.get(name, {})
const mine = name => table(name)[uid()] || []
const saveMine = (name, value) => { const t = table(name); t[uid()] = value; db.set(name, t) }

export function getEnrolments() { return mine('enrolments') } // [{productId, type, orderId, enrolledAt}]
export function ownedCourseIds() {
  const ids = new Set()
  for (const e of getEnrolments()) {
    if (e.type === 'bundle') cms('bundles').find(b => b.id === e.productId)?.courseIds.forEach(i => ids.add(i))
    else ids.add(e.productId)
  }
  return [...ids]
}
export function isEnrolled(courseId) { return ownedCourseIds().includes(courseId) }

/** PRODUCTION: create the order on your backend and open Razorpay/Stripe checkout; enrol only after the payment webhook confirms. */
export async function checkout({ productId, type, amount, method }) {
  await wait(1200)
  const order = { id: 'ORD' + Date.now().toString().slice(-8), productId, type, amount, method, status: 'paid', createdAt: new Date().toISOString() }
  saveMine('orders', [...mine('orders'), order])
  saveMine('enrolments', [...mine('enrolments'), { productId, type, orderId: order.id, enrolledAt: order.createdAt }])
  return order
}
export function getOrders() { return mine('orders') }

/* Cart: [{productId, type}] — kept per user, or for guests until they log in */
const cartKey = () => uid() || 'guest'
export function getCart() { return (table('cart')[cartKey()] || []).filter(i => (i.type === 'bundle' ? getBundleSync(i.productId) : getCourseSync(i.productId))) }
function saveCart(list) { const t = table('cart'); t[cartKey()] = list; db.set('cart', t) }
export function inCart(productId) { return getCart().some(i => i.productId === productId) }
export function addToCart(productId, type = 'course') { if (!inCart(productId)) saveCart([...getCart(), { productId, type }]) }
export function removeFromCart(productId) { saveCart(getCart().filter(i => i.productId !== productId)) }
export function mergeGuestCart() { const t = table('cart'), g = t.guest || []; if (!g.length || !uid()) return; const mineNow = t[uid()] || []; t[uid()] = [...mineNow, ...g.filter(x => !mineNow.some(m => m.productId === x.productId))]; delete t.guest; db.set('cart', t) }
export function cartItems() { return getCart().map(i => ({ ...i, item: i.type === 'bundle' ? getBundleSync(i.productId) : getCourseSync(i.productId) })) }
/** PRODUCTION: one gateway order for the whole cart; enrol after the webhook confirms. */
export async function checkoutCart({ method, discount = 0 }) {
  await wait(1200)
  const items = cartItems(), orders = []
  for (const { productId, type, item } of items) {
    const share = Math.round(item.price - discount * item.price / items.reduce((n, x) => n + x.item.price, 0))
    const amount = share + Math.round(share * .18)
    const order = { id: 'ORD' + Date.now().toString().slice(-7) + orders.length, productId, type, amount, method, status: 'paid', createdAt: new Date().toISOString() }
    orders.push(order)
    saveMine('enrolments', [...mine('enrolments'), { productId, type, orderId: order.id, enrolledAt: order.createdAt }])
  }
  saveMine('orders', [...mine('orders'), ...orders]); saveCart([])
  return orders
}

/* Wishlist */
export function getWishlist() { return mine('wishlist') }
export function toggleWishlist(id) { const cur = mine('wishlist'), has = cur.includes(id); saveMine('wishlist', has ? cur.filter(x => x !== id) : [...cur, id]); return !has }

export function getProgress(courseId) { return (table('progress')[uid()] || {})[courseId] || { completed: [], lastLessonId: null } }
export function markLesson(courseId, lessonId, done = true) {
  const t = table('progress'), all = t[uid()] || {}, p = all[courseId] || { completed: [], lastLessonId: null }
  p.completed = done ? [...new Set([...p.completed, lessonId])] : p.completed.filter(x => x !== lessonId)
  p.lastLessonId = lessonId; all[courseId] = p; t[uid()] = all; db.set('progress', t)
  return p
}
export function setLastLesson(courseId, lessonId) {
  const t = table('progress'), all = t[uid()] || {}, p = all[courseId] || { completed: [], lastLessonId: null }
  p.lastLessonId = lessonId; all[courseId] = p; t[uid()] = all; db.set('progress', t)
}

export function getLiveRegistrations() { return mine('live_registrations') }
export function toggleLiveRegistration(sessionId) {
  const cur = mine('live_registrations'), has = cur.includes(sessionId)
  saveMine('live_registrations', has ? cur.filter(x => x !== sessionId) : [...cur, sessionId])
  return !has
}
export function getSavedEpisodes() { return mine('saved_episodes') }
export function toggleSavedEpisode(id) {
  const cur = mine('saved_episodes'), has = cur.includes(id)
  saveMine('saved_episodes', has ? cur.filter(x => x !== id) : [...cur, id])
  return !has
}

/* ═════════════════ ENQUIRIES (contact form) ═════════════════ */
export async function submitEnquiry(data) {
  await wait(600)
  db.set('enquiries', [...db.get('enquiries', []), { ...data, createdAt: new Date().toISOString() }])
  return { ok: true }
}

/* ═════════════════ ADMIN ═════════════════
 * DEMO ONLY. This admin runs entirely in the browser, so anyone who
 * reads the JS bundle can see the default credentials, and edits are
 * saved only in THIS browser's localStorage (visitors won't see them).
 * PRODUCTION: check the admin login on your backend (role = 'admin' in
 * the users table), and make every admin* function below call your API.
 */
const ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL || 'admin@diagoacademy.com').toLowerCase()
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'Diago@Admin2026'
const ADMIN_HOURS = 8

export async function adminLogin(email, password) {
  await wait(400)
  email = email.trim().toLowerCase()
  const custom = db.get('admin_pw', null) // set from Admin → Settings
  const ok = email === ADMIN_EMAIL && (custom ? custom === await hash(email + password) : password === ADMIN_PASSWORD)
  if (!ok) throw new Error('Incorrect admin email or password.')
  const s = { email, expires: Date.now() + ADMIN_HOURS * 3600e3 }
  db.set('admin_session', s); return s
}
export function currentAdmin() { const s = db.get('admin_session', null); return s && s.expires > Date.now() ? s : null }
export function adminLogout() { db.set('admin_session', null) }
export async function adminChangePassword(current, next) {
  const s = currentAdmin(); if (!s) throw new Error('Session expired.')
  await adminLogin(s.email, current).catch(() => { throw new Error('Current password is wrong.') })
  db.set('admin_pw', await hash(s.email + next)); return true
}

/* Catalogue CRUD. kind = courses | bundles | live | mentors */
export function adminList(kind) { return cms(kind) }
export function adminSave(kind, item) {
  const list = [...cms(kind)], i = list.findIndex(x => x.id === item.id)
  if (i >= 0) list[i] = item; else list.unshift(item)
  if (kind === 'courses') item.lessonCount = item.modules.reduce((n, m) => n + m.lessons.length, 0)
  setCms(kind, list); return item
}
export function adminDelete(kind, id) { setCms(kind, cms(kind).filter(x => x.id !== id)) }

/* Podcast: seasons hold episodes */
export function adminSeasons() { return cms('podcast') }
export function adminSaveEpisode(ep) {
  const seasons = structuredClone(cms('podcast'))
  seasons.forEach(s => { s.episodes = s.episodes.filter(e => e.id !== ep.id) })
  let s = seasons.find(x => x.number === Number(ep.season))
  if (!s) { s = { id: 'season-' + ep.season, number: Number(ep.season), title: 'Season ' + ep.season, description: '', episodes: [] }; seasons.push(s); seasons.sort((a, b) => a.number - b.number) }
  s.episodes.push({ ...ep, season: Number(ep.season), episode: Number(ep.episode) }); s.episodes.sort((a, b) => a.episode - b.episode)
  setCms('podcast', seasons)
}
export function adminDeleteEpisode(id) { setCms('podcast', cms('podcast').map(s => ({ ...s, episodes: s.episodes.filter(e => e.id !== id) }))) }
export function adminSaveSeason(season) { setCms('podcast', cms('podcast').map(s => s.id === season.id ? { ...s, ...season } : s)) }

export function adminSaveAds(ads) { setCms('ads', ads) }

/* People & money (read from this browser's demo data) */
export function adminUsers() {
  const users = Object.values(db.get('users', {})), enr = table('enrolments'), ord = table('orders')
  return users.map(u => ({ ...publicUser(u), enrolments: (enr[u.email] || []).length, spent: (ord[u.email] || []).reduce((n, o) => n + o.amount, 0) }))
}
export function adminOrders() {
  const ord = table('orders')
  return Object.entries(ord).flatMap(([email, list]) => list.map(o => ({ ...o, email })))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}
export function adminEnquiries() { return [...db.get('enquiries', [])].reverse() }
export function adminDeleteUser(email) {
  const users = db.get('users', {}); delete users[email]; db.set('users', users)
  for (const t of ['enrolments', 'orders', 'progress', 'live_registrations', 'saved_episodes', 'wishlist', 'cart']) { const x = table(t); delete x[email]; db.set(t, x) }
}
export function adminStats() {
  const orders = adminOrders()
  return {
    users: adminUsers().length, orders: orders.length, revenue: orders.reduce((n, o) => n + o.amount, 0),
    courses: cms('courses').length, bundles: cms('bundles').length, live: cms('live').length,
    episodes: cms('podcast').reduce((n, s) => n + s.episodes.length, 0), enquiries: db.get('enquiries', []).length,
    seatsBooked: Object.values(table('live_registrations')).reduce((n, l) => n + l.length, 0),
  }
}
export function adminExport() {
  return { exportedAt: new Date().toISOString(), courses: cms('courses'), bundles: cms('bundles'), mentors: cms('mentors'), live: cms('live'), podcast: cms('podcast'), ads: cms('ads'), blogs: cms('blogs'), careers: cms('careers'), users: adminUsers(), orders: adminOrders(), enquiries: adminEnquiries() }
}
export function adminResetCatalogue() { for (const k of Object.keys(SEED)) db.set('cms_' + k, null) }
