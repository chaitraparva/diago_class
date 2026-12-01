import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import * as api from '../services/api'
import { useApp } from '../context/AppContext'
import VideoPlayer from '../components/VideoPlayer'
import { AdSlot } from '../components/Ads'
import { EpisodeCard, Scroller, Loader, useTitle } from '../components/ui'
import NotFound from './NotFound'

export function PodcastHome() {
  useTitle('The Diago Podcast')
  const [seasons, setSeasons] = useState(null)
  useEffect(() => { api.getSeasons().then(setSeasons) }, [])
  if (!seasons) return <div className="dark" style={{ minHeight: '80vh' }}><Loader /></div>
  const latest = seasons.at(-1).episodes[0], all = seasons.flatMap(s => s.episodes)
  const popular = [...all].sort((a, b) => b.views - a.views).slice(0, 6)
  return (
    <div className="dark" style={{ paddingBottom: 120 }}>
      <div className="wrap" style={{ paddingTop: 48 }}>
        <div className="pod-hero">
          <video src={latest.videoUrl} poster={latest.thumbnail} autoPlay muted loop playsInline />
          <div className="veil" />
          <div className="in">
            <span className="kicker"><b>New</b> · Season {latest.season}, Episode {latest.episode}</span>
            <h2>{latest.title}</h2>
            <p>{latest.description}</p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to={'/podcast/' + latest.id} className="btn btn-gold">▶ Play episode</Link>
              <Link to={'/podcast/' + all[0].id} className="btn btn-line">Start from episode one</Link>
            </div>
          </div>
        </div>
        <AdSlot style={{ marginTop: 56 }} />
        <Scroller title="Most watched" kicker="Popular now">{popular.map(e => <EpisodeCard key={e.id} e={e} />)}</Scroller>
        {seasons.map(s => (
          <Scroller key={s.id} title={s.title} kicker={`${s.episodes.length} episodes`}>{s.episodes.map(e => <EpisodeCard key={e.id} e={e} />)}</Scroller>))}
        <p className="mono" style={{ fontSize: 11.5, color: 'var(--mute-d)', marginTop: 56, letterSpacing: '.06em' }}>Episodes shown are samples. Replace the videos and titles in src/data/podcast.json (or your database) as episodes are recorded.</p>
      </div>
    </div>
  )
}

export function Episode() {
  const { id } = useParams(), { user, toast, refresh } = useApp()
  const [e, setE] = useState(undefined)
  useEffect(() => { api.getEpisode(id).then(setE) }, [id])
  useTitle(e?.title)
  if (e === undefined) return <div className="dark" style={{ minHeight: '80vh' }}><Loader /></div>
  if (!e) return <NotFound />
  const all = api.allEpisodesSync(), i = all.findIndex(x => x.id === e.id), next = [...all.slice(i + 1), ...all.slice(0, i)].slice(0, 5)
  const saved = user && api.getSavedEpisodes().includes(e.id)
  const save = () => { if (!user) return toast('Log in to save episodes'); const on = api.toggleSavedEpisode(e.id); refresh(); toast(on ? 'Saved to your list' : 'Removed from your list') }
  return (
    <div className="dark ep-page">
      <div className="wrap ep-grid">
        <div>
          <VideoPlayer key={e.id} src={e.videoUrl} poster={e.thumbnail} preroll />
          <h1>{e.title}</h1>
          <span className="kicker">{e.seasonTitle} · Episode {e.episode} · {e.duration} · {e.views.toLocaleString('en-IN')} views</span>
          <p className="muted" style={{ margin: '22px 0', maxWidth: 720, fontSize: 16.5 }}>{e.description}</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-line btn-sm" onClick={save}>{saved ? '✓ Saved' : '+ Save to my list'}</button>
            <button className="btn btn-line btn-sm" onClick={() => { navigator.clipboard?.writeText(location.href).then(() => toast('Link copied'), () => toast('Copy the link from the address bar')) }}>Share</button>
          </div>
          <AdSlot style={{ marginTop: 40 }} />
        </div>
        <aside>
          <span className="kicker">Up next</span>
          <div className="upnext" style={{ marginTop: 18 }}>{next.map(x => (
            <Link to={'/podcast/' + x.id} key={x.id}><img src={x.thumbnail} alt="" loading="lazy" /><div><h5>{x.title}</h5><span>S{x.season} E{x.episode} · {x.duration}</span></div></Link>))}</div>
          <AdSlot type="box" style={{ marginTop: 32 }} />
        </aside>
      </div>
    </div>
  )
}
