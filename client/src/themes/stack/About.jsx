import { useRef, useState } from 'react'
import { about, facts, funFact, internship, job, profile, trail } from '../../content'
import { calm, gsap, SplitText, useGSAP } from '../../lib/motion'
import { useRepos } from '../../lib/repos'
import { Link } from '../../lib/route'
import { AROUND, BY_LAYER, NAMES } from '../../lib/tech'
import { all, arrive } from './parts'

const label = (icon) => NAMES[icon.title] ?? icon.title
const ALIAS = { Node: 'Node.js' }
/** Which projects use a tool, going by the lists in content.js. */
const usedIn = (tool) => all.filter((p) => [...p.stack, ...(p.uses ?? [])].some((s) => (ALIAS[s] ?? s) === tool)).map((p) => p.name)
const list = (names) => new Intl.ListFormat('en', { type: 'conjunction' }).format(names)

function Tools() {
  const [tool, setTool] = useState('React')
  const Row = ({ name, title, icons }) => (
    <div className={`tools on-${name}`}>
      <h3>{title}</h3>
      <ul>
        {icons.map((icon) => {
          const inside = <><svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon.path} /></svg>{label(icon)}</>
          return (
            <li key={icon.slug}>
              {usedIn(label(icon)).length ? <button type="button" aria-pressed={tool === label(icon)} onClick={() => setTool(label(icon))} onPointerEnter={(e) => e.pointerType === 'mouse' && setTool(label(icon))}>{inside}</button> : <span>{inside}</span>}
            </li>
          )
        })}
      </ul>
    </div>
  )
  return (
    <section className="toolbox" aria-label="Tools I use">
      <h2>What I use on each layer</h2>
      {Row({ name: 'screen', title: 'Screen', icons: BY_LAYER.screen })}
      {Row({ name: 'api', title: 'API', icons: BY_LAYER.api })}
      {Row({ name: 'data', title: 'Database', icons: BY_LAYER.data })}
      {Row({ name: 'around', title: 'Around it', icons: AROUND })}
      <p className="used" aria-live="polite"><b>{tool}</b> is in {list(usedIn(tool))}.</p>
    </section>
  )
}

export default function About() {
  const root = useRef(null)
  const repos = useRepos()

  useGSAP(
    () => {
      arrive('.about-facts, .about-job, .tools, .used, .toolbox h2, .trail h2, .to-code')
      if (calm()) return
      SplitText.create('.about-line', {
        type: 'words',
        autoSplit: true,
        onSplit: ({ words }) => gsap.fromTo(words, { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.about-line', start: 'top 82%', end: 'bottom 48%', scrub: true } }),
      })
      gsap.fromTo('.pic', { '--open': 0 }, { '--open': 1, ease: 'none', scrollTrigger: { trigger: '.pic', start: 'top 88%', end: 'top 30%', scrub: 0.6 } })
      gsap.utils.toArray('.tools').forEach((el, i) => gsap.fromTo(el, { x: i % 2 ? 90 : -90 }, { x: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 55%', scrub: 0.5 } }))
      gsap.fromTo('.trail ol', { '--fill': 0 }, { '--fill': 1, ease: 'none', scrollTrigger: { trigger: '.trail ol', start: 'top 70%', end: 'bottom 62%', scrub: true } })
      for (const li of gsap.utils.toArray('.trail li'))
        gsap.from(li.children, { x: 50, opacity: 0, duration: 0.8, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 80%' } })
    },
    { scope: root },
  )

  return (
    <div ref={root} className="light" data-tone="light">
      <section className="about" aria-label="About me">
        <p className="about-line">{about}</p>
        <div className="about-more">
          {profile.photo && (
            <div className="pic"><i /><i /><img src={profile.photo} alt={profile.name} /></div>
          )}
          <div>
            <ul className="about-facts">{facts.map((f) => <li key={f.text}>{f.text}</li>)}<li>{funFact}</li></ul>
            <p className="about-job">{job} {internship}</p>
          </div>
        </div>
      </section>
      <Tools />
      <section className="trail" aria-label="Experience and study">
        <h2>How I got here</h2>
        <ol>
          {trail.map((t) => (
            <li key={t.when}>
              <p className="trail-when">{t.when}</p>
              <div><h3>{t.title}</h3><p>{t.where}</p><p>{t.text}</p></div>
            </li>
          ))}
        </ol>
        <p className="to-code"><Link className="button full" to="/code">{repos.length} public repositories</Link><Link className="button" to="/resume">My resume</Link></p>
      </section>
    </div>
  )
}
