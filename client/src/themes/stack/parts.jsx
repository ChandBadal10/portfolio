import { internshipProjects, profile, projects, workProjects } from '../../content'
import { layers } from '../../data/layers'
import { calm, gsap } from '../../lib/motion'

const find = (id) => [...workProjects, ...projects, ...internshipProjects].find((p) => p.id === id)
/** The best ones, in the order they appear. */
export const all = ['shikhar', 'lumora', 'carnival', 'shilakshya', 'venuego', 'stem', 'himanshi', 'restaurants'].map(find)
export const own = all.filter((p) => projects.includes(p))
export const kind = (p) =>
  workProjects.includes(p) ? 'Client project at Straw Holdings' : internshipProjects.includes(p) ? 'Team project at MetaTronix' : p.id === 'venuego' ? 'My final-year project' : 'My own project'

/** A cloud in front of a moon, after the two halves of the name. */
export const Logo = () => (
  <svg className="logo" viewBox="0 0 48 36" aria-hidden="true">
    <path className="logo-moon" d="M27 1.500A11.500 11.500 0 0 1 40 21.500 14.500 14.500 0 0 0 27 1.500Z" />
    <path d="M12 32a8.500 8.500 0 0 1-.6-17A12.500 12.500 0 0 1 35 17.500 7.400 7.400 0 0 1 36 32Z" fill="currentColor" />
  </svg>
)

/** What each layer of a project is made of. */
export const Made = ({ id }) => (
  <dl className="made">
    {[['screen', 'Screen'], ['api', 'API'], ['data', 'Database']].map(([key, label]) => (
      <div key={key} className={`on-${key}`}><dt>{label}</dt><dd>{layers[id][key]}</dd></div>
    ))}
  </dl>
)

export const Out = ({ href, children, ...props }) => (
  <a className="button" href={href} target="_blank" rel="noreferrer" {...props}>{children}</a>
)

export const links = [
  ['GitHub', profile.github],
  ['LinkedIn', profile.linkedin],
]

/** Brings the marked children in as they arrive. Call inside useGSAP. */
export function arrive(selector, vars) {
  if (calm()) return
  for (const el of gsap.utils.toArray(selector))
    gsap.from(el, { y: 60, opacity: 0, duration: 0.9, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 88%' }, ...vars })
}
