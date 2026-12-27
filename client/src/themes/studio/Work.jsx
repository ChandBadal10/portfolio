import { useRef } from 'react'
import { projects } from '../../content'
import { calm, gsap, ScrollTrigger, useGSAP } from '../../lib/motion'
import ApiMap from './ApiMap'
import DataModel from './DataModel'
import { reveal } from './reveal'

const Screen = ({ src, caption, name, className }) => (
  <figure className={className ? `screen ${className}` : 'screen'}>
    <div className="screen-crop">
      <img src={src} alt={`${name}: ${caption.toLowerCase()}`} width="1800" height="1125" loading="lazy" />
    </div>
    <figcaption>{caption}</figcaption>
  </figure>
)

// Four screens or more travel sideways while the page is held still. Two overlap.
const Strip = ({ project }) => (
  <div className="strip">
    <div className="strip-hold">
      <div className="strip-track" tabIndex={0} role="group" aria-label={`${project.name} screens`}>
        {project.screens.map((s) => <Screen key={s.src} name={project.name} {...s} />)}
      </div>
    </div>
  </div>
)

const Pair = ({ project }) => (
  <div className="pair">
    <Screen name={project.name} className="pair-main" {...project.screens[0]} />
    <Screen name={project.name} className="pair-side" {...project.screens[1]} />
  </div>
)

function Evidence({ project }) {
  if (project.id === 'hospital') return <ApiMap />
  if (project.id === 'mero-event') return <DataModel />
  return project.screens.length > 2 ? <Strip project={project} /> : <Pair project={project} />
}

export default function Work() {
  const root = useRef(null)

  useGSAP(
    () => {
      reveal()
      if (calm()) return

      gsap.utils.toArray('.screen-crop').forEach((el) =>
        gsap.from(el, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut', scrollTrigger: { trigger: el.parentElement, start: 'top 85%' } }),
      )

      const media = gsap.matchMedia()
      media.add('(min-width: 1000px)', () => {
        gsap.utils.toArray('.strip').forEach((strip) => {
          const track = strip.querySelector('.strip-track')
          gsap.to(track, {
            x: () => Math.min(0, document.documentElement.clientWidth - track.offsetWidth),
            ease: 'none',
            scrollTrigger: { trigger: strip, start: 'top top', end: 'bottom bottom', scrub: 0.4, invalidateOnRefresh: true },
          })
        })
        gsap.utils.toArray('.pair-side').forEach((side) =>
          gsap.fromTo(side, { y: 150 }, { y: 0, ease: 'none', scrollTrigger: { trigger: side.parentElement, start: 'top bottom', end: 'bottom bottom', scrub: true } }),
        )
      })
      gsap.from('.api-cells i', { scale: 0, duration: 0.5, stagger: 0.012, ease: 'back.out(2)', scrollTrigger: { trigger: '.api', start: 'top 75%' } })
      document.fonts.ready.then(() => ScrollTrigger.refresh())
    },
    { scope: root },
  )

  return (
    <section ref={root} id="work" className="work">
      <div className="section-head">
        <h2 data-lines>Selected work</h2>
        <p data-rise>Two finished products, two backends and one marketplace still being built. The screens show sample data.</p>
      </div>
      {projects.map((p) => (
        <article key={p.id} id={p.id} className={p.id === 'saas' ? 'project dark' : 'project'}>
          <header className="project-head">
            <h3 data-lines>{p.name}</h3>
            <p data-rise>{p.line}</p>
          </header>
          <Evidence project={p} />
          <div className="project-foot" data-rise>
            <p>{p.body}</p>
            <ul aria-label="Built with">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
            <a className="button" href={p.link} target="_blank" rel="noreferrer" aria-label={`${p.name} code on GitHub`}>
              Read the code
            </a>
          </div>
        </article>
      ))}
    </section>
  )
}
