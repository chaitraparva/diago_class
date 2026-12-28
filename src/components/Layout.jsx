import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Header from './Header.jsx'
import Footer from './Footer.jsx'

export default function Layout() {
  const { pathname, hash } = useLocation()
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    if (!hash) { window.scrollTo({ top: 0, behavior: 'instant' }); return }
    const target = document.getElementById(hash.slice(1))
    if (!target) return
    for (let el = target; el; el = el.parentElement) if (el.tagName === 'DETAILS') el.open = true
    target.scrollIntoView()
  }, [pathname, hash])

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 650)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <Header />
      <main><Outlet /></main>
      <Footer />
      {showTop && <button type="button" className="back-top" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>↑</button>}
    </>
  )
}
