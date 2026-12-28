import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { demoUser } from '../services/auth.js'

export default function AuthForm({ mode }) {
  const signup = mode === 'signup'
  const { user, signUp, logIn } = useAuth()
  const { state } = useLocation()
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={state?.from || '/dashboard'} replace />

  const field = name => ({ name, value: values[name], onChange: e => setValues({ ...values, [name]: e.target.value }) })

  async function run(action, data) {
    setError(''); setBusy(true)
    try { await action(data) } catch (e) { setError(e.message); setBusy(false) }
  }

  // Fills the dummy credentials, shows them for a moment, then logs in.
  function useDemo() {
    const data = { name: '', email: demoUser.email, password: demoUser.password }
    setValues(data); setError(''); setBusy(true)
    setTimeout(() => run(logIn, data), 700)
  }

  return (
    <section className="section shell auth-page">
      <div className="info-card auth-card">
        <div className="kicker">STUDENT ACCOUNT</div>
        <h1>{signup ? 'Create your free account' : 'Log in'}</h1>
        <p>{signup ? 'Sign up to open the free courses and video lessons.' : 'Welcome back. Log in to continue your lessons.'}</p>
        <div className="demo-box">
          <span>Demo: {demoUser.email} / {demoUser.password}</span>
          <button type="button" className="button secondary" disabled={busy} onClick={useDemo}>Use demo login</button>
        </div>
        <form onSubmit={e => { e.preventDefault(); run(signup ? signUp : logIn, values) }}>
          {signup && <label>Full name<input {...field('name')} required maxLength="80" autoComplete="name" /></label>}
          <label>Email address<input {...field('email')} type="email" required autoComplete="email" /></label>
          <label>Password<input {...field('password')} type="password" required minLength="8" autoComplete={signup ? 'new-password' : 'current-password'} /></label>
          <p className="auth-error" role="alert">{error}</p>
          <button className="button primary" type="submit" disabled={busy}>{signup ? 'Sign up' : 'Log in'} →</button>
        </form>
        <p className="fine-print">{signup ? 'Already registered? ' : 'New student? '}<Link to={signup ? '/login' : '/signup'} state={state}>{signup ? 'Log in' : 'Create an account'}</Link></p>
      </div>
    </section>
  )
}
