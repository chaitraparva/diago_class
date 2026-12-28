// Dummy storage in this browser. Only the files in src/services use it,
// so connecting Supabase or a Neon API means changing this folder and nothing else.
export function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
export function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)) }
  catch { throw new Error('This browser is blocking storage, so nothing could be saved.') }
}
export function remove(key) {
  try { localStorage.removeItem(key) } catch { /* storage blocked */ }
}
