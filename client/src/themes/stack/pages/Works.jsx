import { useRef, useState } from 'react'
import { layers } from '../../../data/layers'
import { useGSAP } from '../../../lib/motion'
import { all, arrive, kind, Made, Out } from '../parts'

function Gallery({ project: { name, screens } }) {
  const [at, setAt] = useState(0)
  return (
    <figure className="gallery">
      <div>
        {screens.map((s, i) => (
          <picture key={s.src}>
            {/* A phone gets the page as a phone shows it. The desktop page would be too small to read there. */}
            <source media="(max-width: 639px)" srcSet={s.src.replace('/work/', '/work/phone/')} width="1080" height="1350" />
            <img src={s.src} alt={`${name}: ${s.caption.toLowerCase()}`} width="1800" height="1125" loading="lazy" data-on={i === at} aria-hidden={i !== at} />
          </picture>
        ))}
      </div>
      <figcaption>
        {screens.length === 1 ? <p>{screens[0].caption}</p> : screens.map((s, i) => <button key={s.src} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{s.caption}</button>)}
      </figcaption>
    </figure>
  )
}

/** The API and database sheets as real text. */
const Behind = ({ id }) => (
  <div className="behind">
    <div className="sheet on-api">
      <h3>Some of its API</h3>
      <ul>{layers[id].routes.map(([method, path]) => <li key={method + path}><b>{method}</b> {path}</li>)}</ul>
    </div>
    <div className="sheet on-data">
      <h3>Some of its data</h3>
      <ul>{layers[id].models.map(([name, fields]) => <li key={name}><b>{name}</b> {fields}</li>)}</ul>
    </div>
  </div>
)

export function WorkList() {
  const root = useRef(null)
  useGSAP(() => arrive('.work-text, .work-side'), { scope: root })
  return (
    <div ref={root}>
      {all.map((p) => (
        <article key={p.id} id={p.id} className="work">
          <div className="work-text">
            <p>{kind(p)}</p>
            <h2>{p.name}</h2>
            <p className="case-line">{p.line}</p>
            <p>{p.body}</p>
            <Made id={p.id} />
            <div className="buttons">
              {p.live && <Out href={p.live} aria-label={`Visit the ${p.name} site`}>Visit the site</Out>}
              {p.link && <Out href={p.link} aria-label={`${p.name} code on GitHub`}>Read the code</Out>}
            </div>
          </div>
          <div className="work-side">
            {p.screens && <Gallery project={p} />}
            <Behind id={p.id} />
          </div>
        </article>
      ))}
    </div>
  )
}

export default function Works() {
  return (
    <div className="page works" data-tone="dark">
      <h1>Works</h1>
      <p className="page-sub">Four client projects from my job, two from my internship and two of my own.</p>
      <WorkList />
    </div>
  )
}
