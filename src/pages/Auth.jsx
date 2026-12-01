import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import * as api from '../services/api'
import { useApp } from '../context/AppContext'
import { Arrow, useTitle } from '../components/ui'
import { Mark } from '../components/Layout'

function Shell({ children, quote = <>Markets reward the <em>patient</em> and the prepared.</> }) {
  return (
    <div className="auth">
      <div className="auth-art dark">
        <video src="/media/videos/hero-loop.mp4" autoPlay muted loop playsInline />
        <div className="veil" />
        <Link to="/" className="brand" style={{ color: 'var(--bone)' }}><Mark /> Diago <i style={{ color: 'var(--gold)' }}>ACADEMY</i></Link>
        <blockquote>{quote}</blockquote>
        <span className="kicker">Live · Recorded · Podcast</span>
      </div>
      <div className="auth-form"><div className="box">{children}</div></div>
    </div>
  )
}

function useNext() { const [p] = useSearchParams(); return p.get('next') || '/dashboard' }

export function Login() {
  useTitle('Log in')
  const nav = useNavigate(), next = useNext(), { setUser, toast, refresh } = useApp()
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const submit = async e => {
    e.preventDefault(); setErr(''); setBusy(true)
    try { const u = await api.login(email, pw); setUser(u); refresh(); toast(`Welcome back, ${u.name.split(' ')[0]}`); nav(next) }
    catch (x) { setErr(x.message) } finally { setBusy(false) }
  }
  return (
    <Shell>
      <span className="kicker">Welcome back</span>
      <h1>Log <em>in.</em></h1>
      <p className="sub">Continue where you left off.</p>
      <form onSubmit={submit}>
        <div className="field"><label htmlFor="em">Email</label><input id="em" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></div>
        <div className="field"><label htmlFor="pw">Password</label><input id="pw" type="password" autoComplete="current-password" required value={pw} onChange={e => setPw(e.target.value)} /></div>
        <div style={{ textAlign: 'right', margin: '-8px 0 14px' }}><Link to="/forgot-password" className="muted" style={{ fontSize: 13.5, borderBottom: '1px solid' }}>Forgot password?</Link></div>
        <div className="err">{err}</div>
        <button className="btn btn-ink btn-block" disabled={busy}>{busy ? 'Logging in…' : <>Log in <Arrow /></>}</button>
      </form>
      <p className="alt">New to Diago? <Link to={'/signup' + (next !== '/dashboard' ? '?next=' + encodeURIComponent(next) : '')}>Create an account</Link></p>
    </Shell>
  )
}

function OtpBoxes({ onDone }) {
  const refs = useRef([]), [vals, setVals] = useState(Array(6).fill(''))
  useEffect(() => { refs.current[0]?.focus() }, [])
  const set = (i, v) => {
    const d = v.replace(/\D/g, ''); if (!d && v) return
    const n = [...vals]
    if (d.length > 1) { d.slice(0, 6).split('').forEach((c, j) => { if (i + j < 6) n[i + j] = c }); setVals(n); refs.current[Math.min(5, i + d.length)]?.focus() }
    else { n[i] = d; setVals(n); if (d && i < 5) refs.current[i + 1].focus() }
    if (n.every(Boolean)) onDone(n.join(''), () => { setVals(Array(6).fill('')); refs.current[0].focus() })
  }
  return (
    <div className="otp">{vals.map((v, i) => (
      <input key={i} ref={el => refs.current[i] = el} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'} aria-label={`Digit ${i + 1}`} value={v}
        onChange={e => set(i, e.target.value)} onKeyDown={e => { if (e.key === 'Backspace' && !v && i > 0) refs.current[i - 1].focus() }}
        onPaste={e => { e.preventDefault(); set(i, e.clipboardData.getData('text')) }} />))}
    </div>
  )
}

/** Shared flow for sign-up and password reset: email → OTP → details */
function OtpFlow({ mode }) {
  const isReset = mode === 'reset'
  useTitle(isReset ? 'Reset password' : 'Create account')
  const nav = useNavigate(), next = useNext(), { setUser, toast, refresh } = useApp()
  const [step, setStep] = useState(1), [email, setEmail] = useState(''), [demo, setDemo] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false), [cd, setCd] = useState(0)
  const [form, setForm] = useState({ name: '', phone: '', experience: 'Beginner', pw: '', pw2: '' })
  useEffect(() => { if (cd > 0) { const t = setTimeout(() => setCd(cd - 1), 1000); return () => clearTimeout(t) } }, [cd])

  const send = async e => {
    e?.preventDefault(); setErr(''); setBusy(true)
    try { const r = await api.requestOtp(email, isReset ? 'reset' : 'signup'); setDemo(r.demoOtp); setStep(2); setCd(30) }
    catch (x) { setErr(x.message) } finally { setBusy(false) }
  }
  const verify = async (code, clear) => {
    setErr('')
    try { await api.verifyOtp(email, code); setStep(3) } catch (x) { setErr(x.message); clear() }
  }
  const score = [form.pw.length >= 8, /[A-Z]/.test(form.pw), /\d/.test(form.pw), /[^A-Za-z0-9]/.test(form.pw)].filter(Boolean).length
  const finish = async e => {
    e.preventDefault(); setErr('')
    if (form.pw.length < 8) return setErr('Password must be at least 8 characters.')
    if (!/\d/.test(form.pw) || !/[A-Za-z]/.test(form.pw)) return setErr('Use at least one letter and one number.')
    if (form.pw !== form.pw2) return setErr("Passwords don't match.")
    setBusy(true)
    try {
      const u = isReset ? await api.resetPassword(email, form.pw) : await api.createAccount({ email, name: form.name.trim(), phone: form.phone, experience: form.experience, password: form.pw })
      setUser(u); refresh(); toast(isReset ? 'Password updated' : `Welcome to Diago, ${u.name.split(' ')[0]}`); nav(next)
    } catch (x) { setErr(x.message) } finally { setBusy(false) }
  }
  const f = k => ({ value: form[k], onChange: e => setForm({ ...form, [k]: e.target.value }) })

  return (
    <Shell quote={isReset ? <>Every setback is a <em>lesson</em> in risk.</> : <>The best investment is in <em>understanding.</em></>}>
      <div className="steps">{[1, 2, 3].map(n => <i key={n} className={n <= step ? 'on' : ''} />)}</div>
      <span className="kicker">Step {step} of 3 · {['Your email', 'Verify', isReset ? 'New password' : 'Your details'][step - 1]}</span>

      {step === 1 && <>
        <h1>{isReset ? <>Reset <em>password.</em></> : <>Join <em>Diago.</em></>}</h1>
        <p className="sub">{isReset ? "Enter your account email and we'll send a one-time code." : "Enter your email and we'll send a one-time code to verify it."}</p>
        <form onSubmit={send}>
          <div className="field"><label htmlFor="em">Email</label><input id="em" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} autoFocus /></div>
          <div className="err">{err}</div>
          <button className="btn btn-ink btn-block" disabled={busy}>{busy ? 'Sending…' : <>Send code <Arrow /></>}</button>
        </form>
        <p className="alt">{isReset ? <>Remembered it? <Link to="/login">Log in</Link></> : <>Already a member? <Link to="/login">Log in</Link></>}</p>
      </>}

      {step === 2 && <>
        <h1>Check your <em>inbox.</em></h1>
        <p className="sub">Enter the 6-digit code sent to <b style={{ color: 'var(--ink)' }}>{email}</b>.</p>
        <div className="demo">Demo mode: email isn't connected yet, so the code is shown here.<b>{demo}</b></div>
        <OtpBoxes onDone={verify} />
        <div className="err">{err}</div>
        <p className="alt" style={{ marginTop: 6 }}>
          {cd > 0 ? <span>Resend code in {cd}s</span> : <button onClick={() => send()}>Resend code</button>}
          {' · '}<button onClick={() => { setStep(1); setErr('') }}>Change email</button>
        </p>
      </>}

      {step === 3 && <>
        <h1>{isReset ? <>New <em>password.</em></> : <>Almost <em>there.</em></>}</h1>
        <p className="sub">Email verified ✓ {isReset ? 'Choose a new password.' : 'Tell us a little about you.'}</p>
        <form onSubmit={finish}>
          {!isReset && <>
            <div className="field"><label htmlFor="nm">Full name</label><input id="nm" required autoComplete="name" {...f('name')} autoFocus /></div>
            <div className="field"><label htmlFor="ph">Mobile (optional)</label><input id="ph" type="tel" autoComplete="tel" {...f('phone')} /></div>
            <div className="field"><label htmlFor="ex">Experience</label><select id="ex" {...f('experience')}><option>Beginner</option><option>Some market knowledge</option><option>Experienced learner</option></select></div>
          </>}
          <div className="field"><label htmlFor="p1">Password</label><input id="p1" type="password" autoComplete="new-password" required {...f('pw')} />
            <div className="strength">{[0, 1, 2, 3].map(i => <i key={i} style={{ background: i < score ? ['var(--ox)', 'var(--gold)', 'var(--gold)', 'var(--sage)'][score - 1] : undefined }} />)}</div>
            <div className="hint">At least 8 characters, with a letter and a number.</div></div>
          <div className="field"><label htmlFor="p2">Confirm password</label><input id="p2" type="password" autoComplete="new-password" required {...f('pw2')} /></div>
          <div className="err">{err}</div>
          <button className="btn btn-ink btn-block" disabled={busy}>{busy ? 'Saving…' : <>{isReset ? 'Update password' : 'Create account'} <Arrow /></>}</button>
          {!isReset && <p className="muted" style={{ fontSize: 12.5, marginTop: 14, textAlign: 'center' }}>By joining you agree to the <Link to="/terms" style={{ borderBottom: '1px solid' }}>terms</Link> and <Link to="/privacy" style={{ borderBottom: '1px solid' }}>privacy policy</Link>.</p>}
        </form>
      </>}
    </Shell>
  )
}
export const Signup = () => <OtpFlow mode="signup" />
export const ForgotPassword = () => <OtpFlow mode="reset" />
