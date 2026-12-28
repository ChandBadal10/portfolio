import { useRef } from 'react'
import { about, facts, funFact, internship, internshipProjects, job, profile, projects, workProjects } from '../../../content'
import { useGSAP } from '../../../lib/motion'
import Portrait from '../art/Portrait'
import Contact from '../Contact'
import Hero from '../Hero'
import { Icon } from '../icons'
import { arrive, Ring, Title } from '../parts'
import Skills from '../Skills'
import WorkCard from '../WorkCard'

const screens = projects.filter((p) => p.screens)
const behind = projects.filter((p) => !p.screens)

export default function Home() {
  const root = useRef(null)
  useGSAP(() => arrive('.me, .card, .call'), { scope: root })

  return (
    <div ref={root}>
      <Hero />
      <Skills />
      <section className="me" aria-label="About me">
        <div className="me-top">
          <div className="me-pic">
            {profile.photo ? <img src={profile.photo} alt={profile.name} /> : <Portrait busy />}
          </div>
          <div>
            <ul>{facts.map((f) => <li key={f.text}><Icon name={f.icon} />{f.text}</li>)}</ul>
            <p><b>Fun fact:</b> {funFact}</p>
          </div>
        </div>
        <div className="me-readme">
          <Title>Read me</Title>
          <p>{about}</p>
          <p>{job} {internship}</p>
        </div>
      </section>
      <section>
        <Title sub="Screens show sample data">My works</Title>
        <h3 className="group">From my job at Straw Holdings</h3>
        <div className="cards">{workProjects.map((p) => <WorkCard key={p.id} project={p} />)}</div>
        <h3 className="group">From my internship at MetaTronix</h3>
        <div className="cards">{internshipProjects.map((p) => <WorkCard key={p.id} project={p} />)}</div>
        <h3 className="group">My own web applications</h3>
        <div className="cards">{screens.map((p, i) => <WorkCard key={p.id} project={p} wide={i === 0} />)}</div>
        <h3 className="group">Mostly behind the scenes</h3>
        <div className="cards">{behind.map((p) => <WorkCard key={p.id} project={p} />)}</div>
        <div className="call">
          <p>Dates, degree and every tool I use</p>
          <Ring to="/resume">My resume</Ring>
        </div>
      </section>
      <Contact />
    </div>
  )
}
