export function Page({ kicker, title, intro, children, id }) {
  return (
    <section id={id} className="section shell page">
      <div className="kicker">{kicker}</div>
      <h1 className="page-title">{title}</h1>
      {intro && <p className="section-intro">{intro}</p>}
      {children}
    </section>
  )
}

export function BulletList({ items }) {
  return <ul className="detail-list">{items.map(item => <li key={item}>{item}</li>)}</ul>
}

export function FeatureGrid({ items }) {
  return (
    <div className="feature-grid">
      {items.map(([title, text]) => <article key={title} className="feature-item"><h3>{title}</h3><p>{text}</p></article>)}
    </div>
  )
}

export function TopicList({ topics, idPrefix }) {
  return (
    <ol className="nested-topics">
      {topics.map(t => <li key={t.title}><details><summary id={idPrefix && `${idPrefix}-${topics.indexOf(t) + 1}`}>{t.title}</summary><BulletList items={t.points} /></details></li>)}
    </ol>
  )
}

export function Details({ title, children, className = 'guide-details', id }) {
  return <details className={className} id={id}><summary>{title}</summary>{children}</details>
}
