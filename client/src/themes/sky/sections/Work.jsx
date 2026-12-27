import { useRef, useState } from 'react'
import { projects } from '../../../content'
import { calm, gsap, scrollTo, useGSAP } from '../../../lib/motion'
import { sky } from '../lib/sky'
import Court from '../scenes/Court'
import Garland from '../scenes/Garland'
import Record from '../scenes/Record'
import Tables from '../scenes/Tables'
import Tokens from '../scenes/Tokens'

const SCENES = { court: Court, tables: Tables, record: Record, tokens: Tokens, garland: Garland }
const STEP = 1.3 // screens of scrolling per project
const OPEN = 0.75 // how much of that is spent opening the next one
const LENGTH = projects.length * STEP

export default function Work() {
  const root = useRef(null)
  const [active, setActive] = useState(-1)
  const still = calm()

  useGSAP(
    () => {
      if (still) return
      // Panels open from the night moon, see lib/phases.js.
      const moon = innerWidth < innerHeight * 0.8 ? '84% 9%' : '86% 20%'
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onUpdate: (self) => {
            const at = self.progress * LENGTH
            setActive(Math.floor((at - OPEN * 0.45) / STEP))
            sky.covered = at > OPEN && self.isActive
          },
          onToggle: (self) => {
            if (!self.isActive) sky.covered = false
          },
        },
      })
      gsap.utils.toArray('.panel').forEach((panel, i) => {
        const start = i * STEP
        timeline
          .fromTo(
            panel,
            { clipPath: `circle(0% at ${moon})` },
            { clipPath: `circle(145% at ${moon})`, duration: OPEN, ease: 'power1.in' },
            start,
          )
          .fromTo(panel.querySelector('.panel-scene'), { scale: 0.7, rotate: -8 }, { scale: 1, rotate: 0, duration: OPEN }, start)
          .fromTo(panel.querySelector('.panel-text'), { y: 90 }, { y: 0, duration: OPEN * 0.6 }, start + OPEN * 0.4)
      })
      timeline.set({}, {}, LENGTH)
    },
    { scope: root },
  )

  const jump = (i) => {
    if (still) return document.getElementById(projects[i].id).scrollIntoView()
    const top = root.current.getBoundingClientRect().top + scrollY
    scrollTo(top + (i * STEP + OPEN + 0.12) * innerHeight)
  }

  const current = projects[Math.min(Math.max(active, 0), projects.length - 1)]

  return (
    <section
      ref={root}
      id="work"
      className={still ? 'work still' : 'work'}
      style={still ? undefined : { height: `${(LENGTH + 1) * 100}vh` }}
    >
      <h2 className="sr">Work</h2>
      <div className="stage">
        {projects.map((p, i) => {
          const Scene = SCENES[p.scene]
          const on = still || i === active
          return (
            <article
              key={p.id}
              id={p.id}
              className={on ? 'panel on' : 'panel'}
              data-tone={p.ink}
              style={{ background: p.color }}
              onFocus={() => i !== active && jump(i)}
            >
              <div className="panel-scene" aria-hidden="true">
                <Scene active={on && !still} />
              </div>
              <div className="panel-text">
                <h3>{p.name}</h3>
                <p className="panel-line">{p.line}</p>
                <p>{p.body}</p>
                <ul className="stack" aria-label="Built with">
                  {p.stack.map((s) => <li key={s}>{s}</li>)}
                </ul>
                <a className="button" href={p.link} target="_blank" rel="noreferrer" aria-label={`${p.name} code on GitHub`}>
                  Read the code
                </a>
              </div>
            </article>
          )
        })}
        {!still && (
          <nav className={active < 0 ? 'panel-tabs away' : 'panel-tabs'} data-tone={current.ink} aria-label="Projects">
            {projects.map((p, i) => (
              <button key={p.id} type="button" onClick={() => jump(i)} aria-current={i === active ? 'true' : undefined} aria-label={p.name}>
                <span />
              </button>
            ))}
          </nav>
        )}
      </div>
    </section>
  )
}
