import { useState } from 'react'
import { Link } from 'react-router-dom'
import * as api from '../services/api'
import { useApp } from '../context/AppContext'
import { Arrow, NeedLogin, useTitle } from '../components/ui'

const SKILLS = ['Price Action', 'Candlesticks', 'Risk Management', 'Options', 'Futures', 'Forex', 'Gold & MCX', 'Swing Trading', 'Intraday', 'Fundamental Analysis', 'Trading Journal', 'Algo / Python']
const PREFS = [['newCourses', 'Email notifications for new courses'], ['weekly', 'Weekly progress reports'], ['community', 'Community discussion alerts'], ['live', 'Live session reminders'], ['podcast', 'New podcast episodes']]

export default function Profile() {
  useTitle('My profile')
  const { user, setUser, toast } = useApp()
  const [f, setF] = useState(() => ({
    name: user?.name || '', username: user?.username || '', phone: user?.phone || '', timezone: user?.timezone || 'Asia/Kolkata (IST)', dob: user?.dob || '', website: user?.website || '', gender: user?.gender || '', country: user?.country || 'India', city: user?.city || '', experience: user?.experience || 'Beginner',
    about: user?.about || '', social: user?.social || { linkedin: '', x: '', instagram: '', youtube: '' }, skills: user?.skills || ['Candlesticks', 'Risk Management'], prefs: user?.prefs || { newCourses: true, weekly: true, community: false, live: true, podcast: false },
  }))
  const [tab, setTab] = useState('personal')
  if (!user) return <div className="wrap" style={{ padding: '80px 32px' }}><NeedLogin text="Log in to edit your profile" /></div>
  const b = k => ({ value: f[k], onChange: e => setF({ ...f, [k]: e.target.value }) })
  const fields = ['name', 'username', 'phone', 'dob', 'website', 'gender', 'city', 'about']
  const pct = Math.round((fields.filter(k => f[k]).length + (f.skills.length ? 1 : 0) + (Object.values(f.social).some(Boolean) ? 1 : 0)) / (fields.length + 2) * 100)
  const save = async e => { e.preventDefault(); setUser(await api.updateProfile(f)); toast('Profile saved') }

  return (
    <div className="wrap" style={{ paddingBottom: 100 }}>
      <div className="crumbs-f" style={{ paddingTop: 30 }}><Link to="/">Home</Link> › <Link to="/dashboard">Dashboard</Link> › <b>Profile</b></div>
      <div className="uhead">
        <div className="uav">{user.name[0].toUpperCase()}</div>
        <div className="uinfo"><h1>{f.name || user.name} <span className="ubadge">LEARNER</span></h1><span>{user.email}</span></div>
        <div className="pcomp"><div><span>Profile completion</span><b>{pct}%</b></div><i><u style={{ width: pct + '%' }} /></i></div>
      </div>
      <div className="tabs">{[['personal', 'Personal info'], ['security', 'Account & security']].map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}<Link to="/dashboard" className="tablink">← Back to dashboard</Link></div>

      {tab === 'security' ? (
        <div className="ovc" style={{ maxWidth: 620 }}>
          <h4>Account &amp; Security</h4>
          <div className="pf-g"><div className="field"><label>Email</label><input value={user.email} disabled /></div></div>
          <p className="muted" style={{ fontSize: 14, margin: '10px 0 18px' }}>Change your password with a one-time code sent to your email.</p>
          <Link to="/account/password" className="btn btn-gold btn-sm">Update Password <Arrow /></Link>
        </div>
      ) : (
        <form onSubmit={save} className="pf">
          <div className="ovc">
            <h4>Personal Information</h4>
            <div className="pf-g">
              <div className="field"><label>Full name *</label><input required {...b('name')} /></div>
              <div className="field"><label>Username</label><input placeholder="@yourname" {...b('username')} /></div>
              <div className="field"><label>Email</label><input value={user.email} disabled /></div>
              <div className="field"><label>Phone number</label><input type="tel" placeholder="+91" {...b('phone')} /></div>
              <div className="field"><label>Date of birth</label><input type="date" {...b('dob')} /></div>
              <div className="field"><label>Timezone</label><select {...b('timezone')}>{['Asia/Kolkata (IST)', 'Asia/Dubai (GST)', 'Europe/London (GMT)', 'America/New_York (EST)', 'Asia/Singapore (SGT)'].map(o => <option key={o}>{o}</option>)}</select></div>
              <div className="field"><label>Gender</label><select {...b('gender')}><option value="">Prefer not to say</option><option>Female</option><option>Male</option><option>Other</option></select></div>
              <div className="field"><label>Website</label><input placeholder="https://" {...b('website')} /></div>
              <div className="field"><label>City</label><input {...b('city')} /></div>
              <div className="field"><label>Country</label><select {...b('country')}>{['India', 'United Arab Emirates', 'United Kingdom', 'United States', 'Singapore', 'Other'].map(o => <option key={o}>{o}</option>)}</select></div>
              <div className="field"><label>Market experience</label><select {...b('experience')}><option>Beginner</option><option>Some market knowledge</option><option>Experienced learner</option></select></div>
            </div>
          </div>
          <div className="ovc">
            <h4>About Me</h4>
            <div className="field"><textarea maxLength={400} placeholder="Tell other learners about your trading journey and goals…" {...b('about')} /><span className="muted" style={{ fontSize: 12, float: 'right' }}>{f.about.length}/400</span></div>
          </div>
          <div className="pf-2">
            <div className="ovc">
              <h4>Social Profiles</h4>
              {[['linkedin', 'LinkedIn', 'in'], ['x', 'Twitter / X', 'X'], ['instagram', 'Instagram', 'ig'], ['youtube', 'YouTube', '▶']].map(([k, l, ic]) => (
                <div className="soc-r" key={k}><i>{ic}</i><span>{l}</span><input placeholder={'Add ' + l} value={f.social[k]} onChange={e => setF({ ...f, social: { ...f.social, [k]: e.target.value } })} /></div>))}
            </div>
            <div>
              <div className="ovc">
                <h4>Skills &amp; Interests</h4>
                <div className="skl">{SKILLS.map(s => <button type="button" key={s} className={f.skills.includes(s) ? 'on' : ''} onClick={() => setF({ ...f, skills: f.skills.includes(s) ? f.skills.filter(x => x !== s) : [...f.skills, s] })}>{s}</button>)}</div>
              </div>
              <div className="ovc">
                <h4>Learning Preferences</h4>
                {PREFS.map(([k, l]) => <label className="tgl" key={k}><span>{l}</span><input type="checkbox" checked={!!f.prefs[k]} onChange={e => setF({ ...f, prefs: { ...f.prefs, [k]: e.target.checked } })} /><i /></label>)}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}><Link to="/dashboard" className="btn btn-line">Cancel</Link><button className="btn btn-gold">Save Changes <Arrow /></button></div>
        </form>)}
    </div>
  )
}
