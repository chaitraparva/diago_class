import { Link, useNavigate } from 'react-router-dom'
import * as api from '../services/api'
import { useApp } from '../context/AppContext'
import { Art, inr, useTitle } from '../components/ui'
import { OtherCourses, CtaBand } from '../components/Sections'
import { courseMedia, img, P } from '../data/media'

export default function Cart() {
  useTitle('Cart')
  const { user, refresh, toast, version } = useApp(), nav = useNavigate()
  const items = api.cartItems()
  const sub = items.reduce((n, i) => n + i.item.price, 0), mrp = items.reduce((n, i) => n + (i.item.mrp || i.item.price), 0)
  const owned = items.filter(i => i.type === 'course' ? api.isEnrolled(i.productId) : api.getEnrolments().some(e => e.productId === i.productId))
  return (
    <>
      <header className="phead stars" style={{ paddingBottom: 24 }}><div className="wrap">
        <div className="crumbs-f"><Link to="/">Home</Link> › <b>Cart</b></div>
        <h1>Your <em>Cart</em></h1>
      </div></header>
      <div className="wrap cart">
        <div>
          {items.length ? items.map(({ productId, type, item }) => (
            <div className="citem" key={productId}>
              <Link to={type === 'course' ? '/courses/' + productId : '/courses?type=bundle'} className="media"><img src={item.thumbnail || img(type === 'course' ? courseMedia(productId).photo : P.bookLaptop, 480, 300)} alt="" /></Link>
              <div>
                <h4>{item.title}</h4>
                <div className="m">{type === 'bundle' ? `Bundle · ${item.courseIds.length} courses` : `${item.type === 'live' ? 'Live cohort' : 'Recorded'} · ${item.level} · ${item.lessonCount} lessons`}</div>
                <button className="rm" onClick={() => { api.removeFromCart(productId); refresh(); toast('Removed from cart') }}>Remove</button>
              </div>
              <div className="p"><b>{inr(item.price)}</b>{item.mrp > item.price && <s>{inr(item.mrp)}</s>}</div>
            </div>))
            : <div className="empty"><h3>Your cart is empty</h3><p style={{ marginBottom: 24 }}>Add a course or bundle to get started.</p><Link to="/courses" className="btn btn-ink">Browse Courses</Link></div>}
          {owned.length > 0 && <div className="demo">You already own: {owned.map(o => o.item.title).join(', ')}. Remove {owned.length > 1 ? 'them' : 'it'} before checking out.</div>}
        </div>
        {items.length > 0 && <aside className="summary">
          <span className="kicker">Order summary</span>
          <div className="row2" style={{ marginTop: 14 }}><span>{items.length} item{items.length > 1 ? 's' : ''}</span><span><s className="muted" style={{ marginRight: 8 }}>{inr(mrp)}</s>{inr(sub)}</span></div>
          <div className="row2"><span>GST (18%)</span><span>{inr(Math.round(sub * .18))}</span></div>
          <div className="row2" style={{ alignItems: 'baseline' }}><span>Total</span><span className="total">{inr(sub + Math.round(sub * .18))}</span></div>
          <button className="btn btn-ink btn-block" style={{ marginTop: 18 }} disabled={owned.length > 0}
            onClick={() => nav(user ? '/checkout/cart/all' : '/login?next=' + encodeURIComponent('/checkout/cart/all'))}>Proceed to Checkout</button>
          <Link to="/courses" className="btn btn-line btn-block" style={{ marginTop: 10 }}>Continue Shopping</Link>
          <p className="muted" style={{ fontSize: 12.5, textAlign: 'center', marginTop: 14 }}>Fees are indicative until confirmed by Diago Academy.</p>
        </aside>}
      </div>
      <OtherCourses exclude={items[0]?.productId} />
      <CtaBand />
    </>
  )
}
