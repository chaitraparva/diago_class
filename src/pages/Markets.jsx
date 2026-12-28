import market from '../data/markets.json'
import site from '../data/site.json'
import MarketWatch from '../components/MarketWatch.jsx'
import { BulletList, Details, Page } from '../components/ui.jsx'

export default function Markets() {
  return (
    <>
      <Page id="market" kicker="MARKET OVERVIEW" title="Market education overview" intro="Explore the conditions that shape market activity and the observations that help describe price behavior. Select a pair in the sample market watch to change the chart. Prices are illustrative and are not suitable for trading decisions." />
      <MarketWatch />
      <section className="section shell">
        <div className="outline-panel" id="conditions"><h3 className="subheading">Market conditions</h3>{market.conditions.map(([name, text]) => <Details key={name} title={name}><p>{text}</p></Details>)}</div>
        <div className="outline-panel" id="insights"><h3 className="subheading">Market insights</h3>{market.insights.map(([name, text]) => <Details key={name} title={name}><p>{text}</p></Details>)}</div>
        <div className="outline-panel"><h3 className="subheading">Trading sessions</h3>{site.sessions.map(([name, ...points]) => <Details key={name} title={name}><BulletList items={points} /></Details>)}</div>
        <div className="outline-panel"><h3 className="subheading">Economic events to study</h3><BulletList items={site.events} /></div>
      </section>
    </>
  )
}
