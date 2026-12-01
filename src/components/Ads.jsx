/**
 * Ad components.
 *
 * ▸ Banner / in-feed ads use Google AdSense.
 *   1. Get approved at https://adsense.google.com and add your site.
 *   2. Put your publisher ID in .env.local:   VITE_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX
 *   3. Create ad units in AdSense and put each unit's slot ID in AD_SLOTS below.
 *   4. Paste the ads.txt line AdSense gives you into public/ads.txt.
 *   Until VITE_ADSENSE_CLIENT is set, a styled placeholder is shown instead.
 *
 * ▸ Video pre-roll ads are in components/VideoPlayer.jsx (Google IMA SDK).
 */
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { getAds } from '../services/api'

const CLIENT = import.meta.env.VITE_ADSENSE_CLIENT
export const AD_SLOTS = {
  leaderboard: import.meta.env.VITE_ADSENSE_SLOT_LEADERBOARD || '',
  sidebar: import.meta.env.VITE_ADSENSE_SLOT_SIDEBAR || '',
  infeed: import.meta.env.VITE_ADSENSE_SLOT_INFEED || '',
}

let scriptAdded = false
function loadAdSense() {
  if (scriptAdded || !CLIENT) return
  const s = document.createElement('script')
  s.async = true; s.crossOrigin = 'anonymous'
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}`
  document.head.appendChild(s); scriptAdded = true
}

/** A real AdSense unit. Re-mounts on every route change (key = pathname) so SPA navigation gets fresh ads. */
function AdSenseUnit({ slot, format = 'auto', layoutKey }) {
  const ref = useRef()
  useEffect(() => {
    loadAdSense()
    try { if (!ref.current?.dataset.adsbygoogleStatus) (window.adsbygoogle = window.adsbygoogle || []).push({}) } catch (e) { console.warn('AdSense', e) }
  }, [])
  return <ins ref={ref} className="adsbygoogle" style={{ display: 'block' }} data-ad-client={CLIENT} data-ad-slot={slot}
    data-ad-format={format} data-full-width-responsive="true" {...(layoutKey ? { 'data-ad-layout-key': layoutKey } : {})} />
}

export function AdSlot({ type = 'leaderboard', label, style }) {
  const { pathname } = useLocation()
  const live = CLIENT && AD_SLOTS[type === 'box' ? 'sidebar' : 'leaderboard']
  if (live) return <div className="ad-wrap ad real" style={style}><AdSenseUnit key={pathname} slot={AD_SLOTS[type === 'box' ? 'sidebar' : 'leaderboard']} /></div>
  return <div className={'ad ' + (type === 'box' ? 'box' : 'leader')} style={style}>{label || (type === 'box' ? 'Display ad · 300 × 250' : 'Leaderboard ad · 728 × 90 · responsive')}</div>
}

/** Sponsored card that sits between course cards */
export function NativeAd({ index = 0 }) {
  const { pathname } = useLocation()
  if (CLIENT && AD_SLOTS.infeed) return <div className="ad-wrap native"><AdSenseUnit key={pathname} slot={AD_SLOTS.infeed} format="fluid" /></div>
  const ad = getAds().native[index % getAds().native.length]
  return (
    <a className="native rv" href={ad.url} rel="sponsored noopener" onClick={e => ad.url === '#' && e.preventDefault()}>
      <span className="kicker"><b>Sponsored</b> · {ad.advertiser}</span>
      <div className="ph">Advertiser creative</div>
      <h3>{ad.title}</h3>
      <p>{ad.body}</p>
      <span className="link" style={{ alignSelf: 'flex-start' }}>{ad.cta} →</span>
    </a>
  )
}
