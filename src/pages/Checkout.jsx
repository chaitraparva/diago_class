import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import * as api from '../services/api'
import { useApp } from '../context/AppContext'
import { Arrow, inr, Loader, useTitle } from '../components/ui'
import NotFound from './NotFound'

export default function Checkout() {
  const { kind, id } = useParams(), nav = useNavigate(), { user, toast, refresh } = useApp()
  const [item, setItem] = useState(undefined), [method, setMethod] = useState('upi'), [busy, setBusy] = useState(false), [order, setOrder] = useState(null), [coupon, setCoupon] = useState(''), [off, setOff] = useState(0)
  useTitle('Checkout')
  useEffect(() => {
    if (kind === 'cart') {
      const items = api.cartItems()
      setItem(items.length ? { title: items.length === 1 ? items[0].item.title : `${items.length} items`, price: items.reduce((n, i) => n + i.item.price, 0), mrp: items.reduce((n, i) => n + (i.item.mrp || i.item.price), 0), items } : null)
    } else (kind === 'bundle' ? api.getBundle(id) : api.getCourse(id)).then(setItem)
  }, [kind, id])
  useEffect(() => { if (!user) nav('/login?next=' + encodeURIComponent(`/checkout/${kind}/${id}`), { replace: true }) }, [user])
  if (!user || item === undefined) return <Loader />
  if (!item) return <NotFound />

  const gst = Math.round((item.price - off) * 0.18), total = item.price - off + gst
  const already = kind === 'cart' ? false : kind === 'course' ? api.isEnrolled(id) : api.getEnrolments().some(e => e.productId === id)
  const firstOf = (k, it) => k === 'course' ? it : api.getCourseSync(it.courseIds[0])
  const first = kind === 'cart' ? firstOf(item.items[0].type, item.items[0].item) : firstOf(kind, item)

  const pay = async () => {
    setBusy(true)
    const o = kind === 'cart' ? (await api.checkoutCart({ method, discount: off }))[0] : await api.checkout({ productId: id, type: kind, amount: total, method })
    setBusy(false); setOrder(o); refresh(); toast('Payment successful. You are enrolled.')
  }

  if (order) return (
    <div className="wrap success">
      <div className="seal">✓</div>
      <span className="kicker">Order {order.id} · demo payment</span>
      <h1>You're <em>enrolled.</em></h1>
      <p className="muted" style={{ maxWidth: 520, margin: '0 auto 36px' }}>{item.title} is now in your learning library. A receipt would be emailed to {user.email} once payments are connected.</p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link to={`/learn/${first.id}/${first.modules[0].lessons[0].id}`} className="btn btn-ink">Start learning <Arrow /></Link>
        <Link to="/dashboard" className="btn btn-line">My learning</Link>
      </div>
    </div>)

  return (
    <div className="wrap co">
      <div>
        <span className="kicker"><b>Checkout</b> · secure payment</span>
        <h1>Complete Your <em>Enrolment.</em></h1>
        {already && <div className="demo" style={{ marginBottom: 28 }}>You already own this. <Link to="/dashboard" className="link">Go to my learning →</Link></div>}
        <div className="demo">Demo mode: no real payment is taken. Connect Razorpay or Stripe in <span className="mono">services/api.js → checkout()</span>.</div>
        <span className="kicker">Payment method</span>
        <div className="pm" style={{ marginTop: 14 }}>
          {[['upi', 'UPI', 'GPay, PhonePe, Paytm or any UPI app'], ['card', 'Credit / debit card', 'Visa, Mastercard, RuPay'], ['netbanking', 'Net banking', 'All major Indian banks'], ['emi', 'EMI', 'No-cost EMI on select cards']].map(([v, t, s]) =>
            <label key={v}><input type="radio" name="pm" checked={method === v} onChange={() => setMethod(v)} /><div><b>{t}</b><small>{s}</small></div></label>)}
        </div>
        <div className="field"><label>Billing name</label><input defaultValue={user.name} /></div>
        <div className="field"><label>Email for receipt</label><input defaultValue={user.email} /></div>
      </div>
      <aside className="summary">
        <span className="kicker">Order summary</span>
        <h3 style={{ fontSize: 32, margin: '12px 0 4px' }}>{item.title}</h3>
        <p className="muted" style={{ fontSize: 14, marginBottom: 20 }}>{kind === 'cart' ? item.items.map(i => i.item.title).join(' · ') : kind === 'bundle' ? `${item.courseIds.length} courses` : `${item.type === 'live' ? 'Live cohort' : 'Recorded course'} · ${item.lessonCount} lessons`}</p>
        <div className="row2"><span>Price</span><span><s className="muted" style={{ marginRight: 8 }}>{inr(item.mrp)}</s>{inr(item.price)}</span></div>
        {off > 0 && <div className="row2"><span>Coupon</span><span style={{ color: 'var(--sage)' }}>−{inr(off)}</span></div>}
        <div className="row2"><span>GST (18%)</span><span>{inr(gst)}</span></div>
        <div className="row2" style={{ alignItems: 'baseline' }}><span>Total</span><span className="total">{inr(total)}</span></div>
        <div style={{ display: 'flex', gap: 8, margin: '18px 0' }}>
          <input placeholder="Coupon code" value={coupon} onChange={e => setCoupon(e.target.value.toUpperCase())} style={{ flex: 1, height: 42, border: '1px solid var(--line)', borderRadius: 999, padding: '0 16px', background: 'transparent' }} />
          <button className="btn btn-line btn-sm" onClick={() => { if (coupon === 'DIAGO10') { setOff(Math.round(item.price * .1)); toast('Coupon applied: 10% off') } else toast('Try the demo code DIAGO10') }}>Apply</button>
        </div>
        <button className="btn btn-ink btn-block" onClick={pay} disabled={busy || already}>{busy ? 'Processing…' : `Pay ${inr(total)}`} {!busy && <Arrow />}</button>
        <p className="muted" style={{ fontSize: 12.5, textAlign: 'center', marginTop: 14 }}>Fees are indicative. By paying you agree to the <Link to="/terms" className="link" style={{ fontSize: 12.5 }}>terms</Link>.</p>
      </aside>
    </div>
  )
}
