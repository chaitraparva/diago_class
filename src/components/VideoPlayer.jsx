/**
 * Video player with an optional pre-roll ad.
 *
 * ▸ Demo mode (default): plays the dummy ad in /public/media/videos/ad-preroll.mp4,
 *   skippable after 5 seconds.
 * ▸ Real ads: set VITE_IMA_AD_TAG in .env.local to a VAST ad tag URL from
 *   Google Ad Manager. The player then loads Google's IMA SDK and plays
 *   real pre-roll ads. (The old "AdSense for Video" product was shut down
 *   on 31 May 2026, so video ads go through Google Ad Manager now.)
 *   For testing you can use Google's sample tag:
 *   https://pubads.g.doubleclick.net/gampad/ads?iu=/21775744923/external/single_ad_samples&sz=640x480&cust_params=sample_ct%3Dlinear&ciu_szs=300x250%2C728x90&gdfp_req=1&output=vast&unviewed_position_start=1&env=vp&impl=s&correlator=
 */
import { useEffect, useRef, useState } from 'react'
import { getAds } from '../services/api'

const IMA_TAG = import.meta.env.VITE_IMA_AD_TAG

function loadIma() {
  return new Promise((res, rej) => {
    if (window.google?.ima) return res()
    const s = document.createElement('script')
    s.src = 'https://imasdk.googleapis.com/js/sdkloader/ima3.js'
    s.onload = res; s.onerror = rej; document.head.appendChild(s)
  })
}

export default function VideoPlayer({ src, poster, preroll = false, autoPlay = false, onEnded, onTime }) {
  const video = useRef(), adBox = useRef()
  const [adState, setAdState] = useState(preroll ? 'pending' : 'none') // pending | playing | done | none
  const [skipIn, setSkipIn] = useState(5)
  const ad = getAds().preroll

  useEffect(() => { setAdState(preroll ? 'pending' : 'none'); setSkipIn(ad.skipAfter) }, [src, preroll])

  /* Demo pre-roll countdown */
  useEffect(() => {
    if (adState !== 'playing' || IMA_TAG) return
    const t = setInterval(() => setSkipIn(s => Math.max(0, s - 1)), 1000)
    return () => clearInterval(t)
  }, [adState])

  const finishAd = () => { setAdState('done'); setTimeout(() => video.current?.play().catch(() => {}), 50) }

  async function startWithAd() {
    setAdState('playing')
    if (!IMA_TAG) return // demo ad renders below
    try {
      await loadIma()
      const ima = window.google.ima
      const container = new ima.AdDisplayContainer(adBox.current, video.current)
      container.initialize()
      const loader = new ima.AdsLoader(container)
      loader.addEventListener(ima.AdsManagerLoadedEvent.Type.ADS_MANAGER_LOADED, e => {
        const mgr = e.getAdsManager(video.current)
        mgr.addEventListener(ima.AdEvent.Type.CONTENT_RESUME_REQUESTED, finishAd)
        mgr.addEventListener(ima.AdEvent.Type.ALL_ADS_COMPLETED, finishAd)
        mgr.addEventListener(ima.AdErrorEvent.Type.AD_ERROR, finishAd)
        const { clientWidth: w, clientHeight: h } = video.current
        mgr.init(w, h, ima.ViewMode.NORMAL); mgr.start()
      })
      loader.addEventListener(ima.AdErrorEvent.Type.AD_ERROR, finishAd)
      const req = new ima.AdsRequest()
      req.adTagUrl = IMA_TAG
      req.linearAdSlotWidth = video.current.clientWidth; req.linearAdSlotHeight = video.current.clientHeight
      loader.requestAds(req)
    } catch { finishAd() }
  }

  return (
    <div className="player">
      <video ref={video} src={src} poster={poster} controls={adState === 'done' || adState === 'none'} playsInline
        autoPlay={autoPlay && !preroll} onEnded={onEnded} onTimeUpdate={e => onTime?.(e.target.currentTime / (e.target.duration || 1))} />

      {adState === 'pending' && (
        <button className="locked" onClick={startWithAd} aria-label="Play">
          <span style={{ width: 84, height: 84, borderRadius: '50%', background: 'var(--bone)', color: 'var(--noir)', display: 'grid', placeItems: 'center', fontSize: 26 }}>▶</span>
          <span className="kicker">Play episode</span>
        </button>
      )}

      {IMA_TAG && <div className="ima-container" ref={adBox} style={{ pointerEvents: adState === 'playing' ? 'auto' : 'none', visibility: adState === 'playing' ? 'visible' : 'hidden' }} />}

      {adState === 'playing' && !IMA_TAG && (
        <div className="preroll">
          <video src={ad.videoUrl} autoPlay playsInline onEnded={finishAd} />
          <span className="adv">Advertisement · {ad.advertiser}</span>
          <span className="lbl">Ad</span>
          <button className="skip" disabled={skipIn > 0} onClick={finishAd}>{skipIn > 0 ? `Skip in ${skipIn}` : 'Skip ad ›'}</button>
        </div>
      )}
    </div>
  )
}
