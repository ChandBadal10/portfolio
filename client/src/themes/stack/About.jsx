import { useRef, useState } from 'react'
import { about, chapters, funFact, profile, trail } from '../../content'
import { calm, gsap, SplitText, useGSAP } from '../../lib/motion'
import { useRepos } from '../../lib/repos'
import { Link } from '../../lib/route'
import { AROUND, BY_LAYER, NAMES } from '../../lib/tech'
import { all, arrive, Logo } from './parts'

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

/**
 * A folding screen. Closed, every panel lies behind the photo, and `open` (0 to 1) swings them out one after the other.
 * Each one hangs on the edge of the panel before it, so the hinges stay together at every angle.
 */
function unfold(panels, open, lean) {
  const widths = panels.map((p) => p.offsetWidth)
  const total = widths.reduce((a, b) => a + b, 0)
  let x = ((total - widths[0]) / 2) * (1 - open) ** 2
  let z = 0
  const fold = 16 + lean * 6
  panels.forEach((panel, i) => {
    const t = i ? gsap.utils.clamp(0, 1, (open - (i - 1) * 0.22) / 0.56) : 1
    const swung = t * t * (3 - 2 * t)
    // Every second panel folds the other way, also when the screen stands open.
    const angle = i % 2 ? 177 - (177 + fold) * swung : fold * (i ? swung : open)
    const a = (angle * Math.PI) / 180
    panel.style.transform = `translate3d(${x - panel.offsetLeft}px, 0, ${z - i * (1 - swung)}px) rotateY(${angle}deg)`
    panel.style.setProperty('--shade', (0.5 - Math.cos(a - 0.35) / 2).toFixed(3))
    panel.dataset.back = Math.cos(a) < 0.02
    x += widths[i] * Math.cos(a)
    z -= widths[i] * Math.sin(a)
  })
}

function Screen() {
  return (
    <div className="screen">
      {profile.photo && (
        <div className="panel me">
          <img src={profile.photo} alt={profile.name} width="700" height="800" />
          <p><Logo /><span>{funFact}</span></p>
        </div>
      )}
      {chapters.map((c) => (
        <article key={c.label} className="panel">
          <div>
            <h2>{c.label}</h2>
            <h3>{c.title}</h3>
            <p>{c.where}</p>
          </div>
          <div>
            <p>{c.text}</p>
            <ul>{all.filter((p) => c.projects.includes(p.id)).map((p) => <li key={p.id}><Link to={`/works#${p.id}`}>{p.name}</Link></li>)}</ul>
          </div>
        </article>
      ))}
    </div>
  )
}

export default function About() {
  const root = useRef(null)
  const repos = useRepos()

  useGSAP(
    () => {
      arrive('.tools, .used, .toolbox h2, .trail h2, .to-code')
      if (calm()) return
      SplitText.create('.about-line', {
        type: 'words',
        autoSplit: true,
        onSplit: ({ words }) => gsap.fromTo(words, { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.about-line', start: 'top 82%', end: 'bottom 48%', scrub: true } }),
      })
      const panels = gsap.utils.toArray('.panel')
      const media = gsap.matchMedia()
      media.add('(min-width: 1120px)', () => {
        const now = { open: 0, lean: 0 }
        const draw = () => unfold(panels, now.open, now.lean)
        gsap.to(now, { open: 1, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: '.screen', start: 'top 80%', end: 'center 54%', scrub: 0.5, onRefresh: draw } })
        const lean = (e) => e.pointerType === 'mouse' && gsap.to(now, { lean: (e.clientX / innerWidth) * 2 - 1, duration: 0.9, ease: 'power2.out', overwrite: 'auto', onUpdate: draw })
        const screen = root.current.querySelector('.screen')
        screen.addEventListener('pointermove', lean, { passive: true })
        draw()
        return () => {
          screen.removeEventListener('pointermove', lean)
          for (const p of panels) p.removeAttribute('style')
        }
      })
      // On a narrow screen it opens downwards, like a leaflet.
      media.add('(max-width: 1119px)', () => {
        panels.slice(1).forEach((p, i) => gsap.fromTo(p, { rotateX: i % 2 ? 82 : -82, '--shade': 0.5 }, { rotateX: 0, '--shade': 0, ease: 'none', transformPerspective: 1100, transformOrigin: '50% 0%', scrollTrigger: { trigger: panels[i], start: 'bottom 98%', end: 'bottom 62%', scrub: 0.4 } }))
      })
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
        <Screen />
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
