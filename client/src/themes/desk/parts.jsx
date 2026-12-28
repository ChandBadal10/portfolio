import { useRef } from 'react'
import { profile } from '../../content'
import { calm, gsap, useGSAP } from '../../lib/motion'
import { Icon } from './icons'
import { Link } from '../../lib/route'

export const Socials = () => (
  <>
    <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Icon name="linkedin" /></a>
    <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Icon name="github" /></a>
    <a href={`mailto:${profile.email}`} aria-label="Email"><Icon name="mail" /></a>
  </>
)

/** Section heading with the dot that draws its line. */
export function Title({ children, sub, as: Tag = 'h2' }) {
  const root = useRef(null)
  useGSAP(
    () => {
      if (calm()) return
      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: 'top 85%' } })
        .from('.title-text > *', { y: 24, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out' })
        .from('.title-line', { opacity: 0, duration: 0.15 }, 0.25)
        .from('.title-line i', { scaleX: 0, duration: 0.8, ease: 'expo.out' }, 0.25)
        .from('.title-line b', { x: 130, duration: 0.8, ease: 'expo.out' }, 0.25)
    },
    { scope: root },
  )
  return (
    <header ref={root} className="title">
      <div className="title-text">
        <Tag>{children}</Tag>
        {sub && <p>{sub}</p>}
      </div>
      <span className="title-line" aria-hidden="true"><b /><i /></span>
    </header>
  )
}

export const Ring = ({ to, children }) => <Link className="ring" to={to}>{children}</Link>

/** Fades in the marked children of a section as they arrive. Call inside useGSAP. */
export function arrive(selector, vars) {
  if (calm()) return
  gsap.utils.toArray(selector).forEach((el, i) =>
    gsap.from(el, { y: 50, opacity: 0, duration: 0.8, delay: (i % 3) * 0.08, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 90%' }, ...vars }),
  )
}
