import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import * as api from '../services/api'
import { useApp } from '../context/AppContext'
import { NeedLogin, useTitle } from '../components/ui'

export function UpdatePassword() {
  useTitle('Update password')
  const { user, toast } = useApp(), nav = useNavigate()
  const [cur, setCur] = useState(''), [pw, setPw] = useState(''), [pw2, setPw2] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  if (!user) return <div className="wrap" style={{ padding: '80px 20px' }}><NeedLogin text="Log in to change your password" /></div>
  const score = [pw.length >= 8, /[A-Z]/.test(pw), /\d/.test(pw), /[^A-Za-z0-9]/.test(pw)].filter(Boolean).length
  const submit = async e => {
    e.preventDefault(); setErr('')
    if (pw.length < 8) return setErr('Use at least 8 characters.')
    if (pw !== pw2) return setErr('The new passwords do not match.')
    setBusy(true)
    try { await api.changePassword(cur, pw); toast('Password updated'); nav('/dashboard') } catch (x) { setErr(x.message) } finally { setBusy(false) }
  }
  return (
    <>
      <header className="phead" style={{ paddingBottom: 32 }}><div className="wrap">
        <div className="crumbs-f"><Link to="/">Home</Link> › <Link to="/dashboard">My learning</Link> › <b>Update password</b></div>
        <h1>Update <em>Password</em></h1>
      </div></header>
      <div className="wrap" style={{ paddingBottom: 96 }}>
        <form className="pw-card" onSubmit={submit}>
          <div className="field"><label htmlFor="cp">Current password</label><input id="cp" type="password" autoComplete="current-password" required value={cur} onChange={e => setCur(e.target.value)} /></div>
          <div className="field"><label htmlFor="np">New password</label><input id="np" type="password" autoComplete="new-password" required value={pw} onChange={e => setPw(e.target.value)} />
            <div className="strength">{[0, 1, 2, 3].map(i => <i key={i} className={i < score ? 'on' : ''} />)}</div></div>
          <div className="field"><label htmlFor="np2">Confirm new password</label><input id="np2" type="password" autoComplete="new-password" required value={pw2} onChange={e => setPw2(e.target.value)} /></div>
          {err && <p className="err">{err}</p>}
          <button className="btn btn-ink btn-block" disabled={busy}>{busy ? 'Updating…' : 'Update Password'}</button>
          <p className="muted center" style={{ fontSize: 13.5, marginTop: 16 }}>Forgot your current password? <Link to="/forgot-password" className="link">Reset it by email</Link></p>
        </form>
      </div>
    </>
  )
}
