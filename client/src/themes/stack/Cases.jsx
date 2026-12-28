import { forwardRef } from 'react'
import { scrollTo } from '../../lib/motion'
import { Link } from '../../lib/route'
import { all, kind, Made, Out } from './parts'

/** Scrolls to a project, in the 3D part or in the plain list that stands in for it. */
export function toProject(i) {
  const el = document.querySelector('.cases')
  if (!el) return scrollTo(`#${all[i].id}`)
  scrollTo(el.offsetTop + ((el.offsetHeight - innerHeight) / all.length) * (i + 0.12))
}

/** One project per stop. The page scrolls past while the 3D stage behind it changes stacks. */
const Cases = forwardRef(function Cases({ active, open }, root) {
  return (
    <section id="works" ref={root} className="cases" data-tone="dark" style={{ '--n': all.length }} aria-label="Projects">
      <div className="cases-view">
        {all.map((p, i) => (
          <article key={p.id} className="case" data-on={i === active} data-open={open}>
            <p>{kind(p)}</p>
            <h2>{p.name}</h2>
            <p className="case-line">{p.line}</p>
            <Made id={p.id} />
            <div className="buttons">
              <Link className="button full" to={`/works#${p.id}`} aria-label={`More about ${p.name}`}>More about it</Link>
              {p.live && <Out href={p.live} aria-label={`Visit the ${p.name} site`}>Live site</Out>}
              {p.link && <Out href={p.link} aria-label={`${p.name} code on GitHub`}>Code</Out>}
            </div>
          </article>
        ))}
        <nav className="cases-list" aria-label="Go to a project">
          {all.map((p, i) => <button key={p.id} type="button" aria-current={i === active} onClick={() => toProject(i)}><span>{p.name}</span></button>)}
        </nav>
      </div>
    </section>
  )
})
export default Cases
