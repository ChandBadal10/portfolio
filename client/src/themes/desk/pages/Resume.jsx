import {
  siC, siCloudinary, siCss, siExpress, siFirebase, siGit, siGithub, siHtml5, siJavascript, siJira, siJsonwebtokens, siMongodb, siMongoose, siMysql,
  siNestjs, siNextdotjs, siNodedotjs, siPostgresql, siPostman, siPrisma, siReact, siSvelte, siSwagger, siTailwindcss, siTypescript,
} from 'simple-icons'
import { useRef } from 'react'
import { internship, internshipProjects, profile, projects, timeline } from '../../../content'
import { useGSAP } from '../../../lib/motion'
import { Icon } from '../icons'
import { arrive, Title } from '../parts'
import { Link } from '../route'

const TECH = [
  ['Front end', [siReact, siNextdotjs, siTypescript, siJavascript, siTailwindcss, siSvelte, siHtml5, siCss]],
  ['Back end and data', [siNodedotjs, siExpress, siNestjs, siMongodb, siMongoose, siPostgresql, siPrisma, siMysql, siJsonwebtokens, siSwagger]],
  ['Everything else', [siGit, siGithub, siPostman, siJira, siFirebase, siCloudinary, siC]],
]
const NAMES = { 'JSON Web Tokens': 'JWT' }

const month = (ym) => new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${ym}-01T00:00Z`))
const span = (t) => (t.end ? `${month(t.start)} to ${month(t.end)}` : `Since ${month(t.start)}`)
const of = (kind) => timeline.filter((t) => t.kind === kind).reverse()

export default function Resume() {
  const root = useRef(null)
  useGSAP(() => arrive('.tech, .entry'), { scope: root })
  return (
    <div ref={root} className="page resume">
      <div className="resume-top">
        <div>
          <h1>{profile.name}</h1>
          <p>{profile.role}</p>
          <p className="print-only">{[profile.email, profile.github, profile.linkedin].map((s) => s.replace(/https:\/\/(www\.)?/, '')).join('  |  ')}</p>
        </div>
        <button type="button" className="print" onClick={() => print()}><Icon name="print" />Print or save as PDF</button>
      </div>

      <Title>Experience</Title>
      {of('work').map((t) => (
        <div key={t.what} className="entry">
          <p>{span(t)}</p>
          <div>
            <h3>{t.what}</h3>
            <p>{t.where}</p>
            <p>{internship}</p>
            <ul>{internshipProjects.map((p) => <li key={p.id}><Link to={`/works#${p.id}`}>{p.name}</Link>{p.stack.slice(0, 4).join(', ')}</li>)}</ul>
          </div>
        </div>
      ))}

      <Title>Projects</Title>
      {projects.map((p) => (
        <div key={p.id} className="entry">
          <p>{p.stack.slice(0, 4).join(', ')}</p>
          <div><h3><Link to={`/works#${p.id}`}>{p.name}</Link></h3><p>{p.line}</p></div>
        </div>
      ))}

      <Title>Education</Title>
      {of('study').map((t) => (
        <div key={t.what} className="entry"><p>{span(t)}</p><div><h3>{t.what}</h3><p>{t.where}</p></div></div>
      ))}

      <Title>Tech I use</Title>
      {TECH.map(([group, icons]) => (
        <div key={group} className="tech">
          <h3>{group}</h3>
          <ul>
            {icons.map((icon) => (
              <li key={icon.slug} style={{ '--brand': `#${icon.hex}` }}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon.path} /></svg>
                {NAMES[icon.title] ?? icon.title}
              </li>
            ))}
          </ul>
        </div>
      ))}

      <Title>Languages</Title>
      <p className="resume-languages">Nepali, English and Hindi</p>
    </div>
  )
}
