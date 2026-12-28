import { useRef, useState } from 'react'
import { internshipProjects, projects, workProjects } from '../../../content'
import { useGSAP } from '../../../lib/motion'
import { posters } from '../art/Posters'
import { arrive, Title } from '../parts'

function Gallery({ project }) {
  const [at, setAt] = useState(0)
  const Poster = posters[project.id]
  if (Poster) return <div className="work-pic"><Poster /></div>
  const { screens } = project
  const only = screens.length === 1
  return (
    <figure className="work-gallery">
      <div className="work-pic">
        {screens.map((s, i) => <img key={s.src} src={s.src} alt={`${project.name}: ${s.caption.toLowerCase()}`} width="1800" height="1125" loading="lazy" className={i === at ? 'on' : undefined} aria-hidden={i !== at} />)}
      </div>
      <figcaption role={only ? undefined : 'group'} aria-label={only ? undefined : `${project.name} screens`}>
        {only ? <p>{screens[0].caption}</p> : screens.map((s, i) => <button key={s.src} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{s.caption}</button>)}
      </figcaption>
    </figure>
  )
}

function Work({ project: p }) {
  return (
    <article id={p.id} className="work">
      <Gallery project={p} />
      <div className="work-text">
        <h3>{p.name}</h3>
        <p className="work-line">{p.line}</p>
        <p>{p.body}</p>
        <ul className="tags" aria-label="Built with">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
        {p.link && <a className="ring" href={p.link} target="_blank" rel="noreferrer" aria-label={`${p.name} code on GitHub`}>Read the code</a>}
        {p.live && <a className="ring" href={p.live} target="_blank" rel="noreferrer" aria-label={`Visit the ${p.name} site`}>Visit the site</a>}
      </div>
    </article>
  )
}

export default function Works() {
  const root = useRef(null)
  useGSAP(() => arrive('.work'), { scope: root })
  return (
    <div ref={root} className="page">
      <Title as="h1" sub="Four client projects from my job, two from my internship, then five of my own.">Works</Title>
      <h2 className="group">From my job at Straw Holdings</h2>
      <div className="works">{workProjects.map((p) => <Work key={p.id} project={p} />)}</div>
      <h2 className="group">From my internship at MetaTronix</h2>
      <div className="works">{internshipProjects.map((p) => <Work key={p.id} project={p} />)}</div>
      <h2 className="group">My own projects</h2>
      <div className="works">{projects.map((p) => <Work key={p.id} project={p} />)}</div>
    </div>
  )
}
