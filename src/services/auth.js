// Dummy sign up / log in. Replace the bodies with real calls later; keep the function names
// and return values ({ name, email }) and the pages will keep working.
import demo from '../data/demo-user.json'
import { read, write, remove } from './db.js'

const USERS = 'parva-users'
const SESSION = 'parva-session'

export const demoUser = demo

const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')

async function hash(password, salt) {
  if (!window.crypto?.subtle) throw new Error('Sign-in needs a secure (https) connection.')
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 100000, hash: 'SHA-256' }, key, 256)
  return hex(new Uint8Array(bits))
}

const has = (users, email) => Object.prototype.hasOwnProperty.call(users, email)
const clean = email => email.trim().toLowerCase()

export function currentUser() {
  const email = read(SESSION, null)
  const users = read(USERS, {})
  return email && has(users, email) ? { email, name: users[email].name } : null
}

async function save(name, email, password) {
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)))
  const users = read(USERS, {})
  users[email] = { name, salt, hash: await hash(password, salt) }
  write(USERS, users)
}

export async function signUp({ name, email, password }) {
  const id = clean(email)
  if (!name.trim()) throw new Error('Enter your name.')
  if (has(read(USERS, {}), id) || id === demo.email) throw new Error('This email is already registered. Log in instead.')
  await save(name.trim(), id, password)
  write(SESSION, id)
  return currentUser()
}

export async function logIn({ email, password }) {
  const id = clean(email)
  if (id === demo.email && password === demo.password) await save(demo.name, id, password)
  const users = read(USERS, {})
  if (!has(users, id) || users[id].hash !== await hash(password, users[id].salt)) throw new Error('Email or password is incorrect.')
  write(SESSION, id)
  return currentUser()
}

export async function logOut() { remove(SESSION) }
