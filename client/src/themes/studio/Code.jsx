import { useRef, useState } from 'react'
import { profile } from '../../content'
import { ScrollTrigger, useGSAP } from '../../lib/motion'
import { size, title, useRepos, when } from '../../lib/repos'
import { reveal } from './reveal'

const SHORT = 7

export default function Code() {
  const root = useRef(null)
  const [all, setAll] = useState(false)
  const repos = [...useRepos()].reverse()
  const biggest = Math.max(...repos.map((r) => r.bytes))

  useGSAP(reveal, { scope: root })
  useGSAP(() => ScrollTrigger.refresh(), { dependencies: [all, repos.length] })

  return (
    <section ref={root} id="code" className="code">
      <div className="section-head">
        <h2 data-lines>All the code</h2>
        <p data-rise>
          {repos.length} public repositories, newest first, with a bar for how much code each one holds. Notebooks and near-empty ones are left out.
        </p>
      </div>
      <ul className="repos">
        {repos.slice(0, all ? undefined : SHORT).map((r) => (
          <li key={r.name}>
            <a href={r.url} target="_blank" rel="noreferrer">
              <span className="repo-name">{title(r.name)}</span>
              <span className="repo-lang">{r.language}</span>
              <span className="repo-when">{when(r.createdAt)}</span>
              <span className="repo-size">
                <i style={{ width: `${(r.bytes / biggest) * 100}%` }} />
                <span>{size(r.bytes)}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="code-more">
        <button type="button" className="button" onClick={() => setAll(!all)} aria-expanded={all}>
          {all ? 'Show fewer' : `Show all ${repos.length}`}
        </button>
        <a className="link" href={profile.github} target="_blank" rel="noreferrer">Open GitHub</a>
      </p>
    </section>
  )
}
