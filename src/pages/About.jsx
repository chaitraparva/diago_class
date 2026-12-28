import site from '../data/site.json'
import { BulletList, FeatureGrid, Page } from '../components/ui.jsx'
import ContactBanner from '../components/ContactBanner.jsx'

export default function About() {
  const s = site.settings
  return (
    <>
      <Page id="about" kicker="ABOUT PARVA" title="Education with purpose.">
        <div className="about-grid">
          <div>
            <p>Parva Academy helps learners understand currency markets through clear explanations, chart exercises and structured study. Our teaching approach connects market theory with practice and puts risk awareness at the center of the learning process.</p>
            <p>Our mission is to make trading education approachable. Our vision: Build a community of informed learners who can evaluate markets independently and understand the limits of any strategy.</p>
          </div>
          <article className="info-card">
            <div className="kicker">MENTOR PROFILE</div>
            <h3>{s.mentorName || 'Learn with a mentor'}</h3>
            <p>{s.mentorBio || 'Mentor sessions focus on explaining concepts, reviewing chart exercises and developing a personal study routine.'}</p>
            <p className="fine-print">{s.mentorCredentials || 'Enquire about mentor qualifications and session availability.'}</p>
          </article>
        </div>
        <h3 className="subheading" id="founder">Founder and mentor</h3>
        <BulletList items={site.founder} />
        <p className="fine-print">Founder and mentor profiles can include verified qualifications, experience, areas of expertise and an approved photograph.</p>
        <h3 className="subheading" id="values">Our values</h3><FeatureGrid items={site.values} />
        <h3 className="subheading" id="why">Why choose Parva?</h3><BulletList items={site.whyChoose} />
      </Page>
      <ContactBanner />
    </>
  )
}
