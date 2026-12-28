import { internship, internshipProjects, job, profile, timeline, workProjects } from '../../../content'
import { Link } from '../../../lib/route'
import { NAMES, TECH } from '../../../lib/tech'
import { all, own } from '../parts'

const month = (ym) => new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${ym}-01T00:00Z`))
const span = (t) => (t.end ? `${month(t.start)} to ${month(t.end)}` : `Since ${month(t.start)}`)
const of = (kind) => timeline.filter((t) => t.kind === kind).reverse()
const jobs = { 'Straw Holdings': [job, workProjects], 'MetaTronix Solution': [internship, internshipProjects] }
const plain = (url) => url.replace(/https:\/\/(www\.)?/, '').replace(/\/$/, '')

export default function Resume() {
  return (
    <div className="page light resume" data-tone="light">
      <header>
        <h1>{profile.name}</h1>
        <p>{profile.role}</p>
        <p className="resume-links">{[[`mailto:${profile.email}`, profile.email], [profile.github, plain(profile.github)], [profile.linkedin, plain(profile.linkedin)]].map(([href, label]) => <a key={href} href={href}>{label}</a>)}</p>
        <button type="button" className="button full" onClick={() => print()}>Print or save as PDF</button>
      </header>
      <section>
        <h2>Experience</h2>
        {of('work').map((t) => (
          <div key={t.what} className="entry">
            <p>{span(t)}</p>
            <div>
              <h3>{t.what}, {t.where}</h3>
              <p>{jobs[t.where][0]}</p>
              <ul>{jobs[t.where][1].map((p) => <li key={p.id}>{all.includes(p) ? <Link to={`/works#${p.id}`}>{p.name}</Link> : p.name}: {p.stack.slice(0, 5).join(', ')}</li>)}</ul>
            </div>
          </div>
        ))}
      </section>
      <section>
        <h2>Projects</h2>
        {own.map((p) => (
          <div key={p.id} className="entry"><p>{p.stack.slice(0, 4).join(', ')}</p><div><h3><Link to={`/works#${p.id}`}>{p.name}</Link></h3><p>{p.line}</p></div></div>
        ))}
      </section>
      <section>
        <h2>Education</h2>
        {of('study').map((t) => <div key={t.what} className="entry"><p>{span(t)}</p><div><h3>{t.what}</h3><p>{t.where}</p></div></div>)}
      </section>
      <section>
        <h2>Tools and languages</h2>
        {TECH.map(([group, icons]) => <div key={group} className="entry"><p>{group}</p><p>{icons.map((i) => NAMES[i.title] ?? i.title).join(', ')}</p></div>)}
        <div className="entry"><p>Spoken</p><p>Nepali, English and Hindi</p></div>
      </section>
    </div>
  )
}
