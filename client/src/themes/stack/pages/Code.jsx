import { useRef } from 'react'
import { profile } from '../../../content'
import { useGSAP } from '../../../lib/motion'
import { size, title, useRepos, when } from '../../../lib/repos'
import { arrive, Out } from '../parts'

const LAYER = { TypeScript: 'api', JavaScript: 'screen', CSS: 'data', HTML: 'data' }

export default function Code() {
  const root = useRef(null)
  const repos = [...useRepos()].reverse()
  useGSAP(() => arrive('.repo', { y: 30, duration: 0.6 }), { scope: root })
  return (
    <div ref={root} className="page light code" data-tone="light">
      <h1>Code</h1>
      <p className="page-sub">{repos.length} public repositories, newest first. Notebooks and near-empty ones are left out.</p>
      <ul className="repos">
        {repos.map((r) => (
          <li key={r.name} className={`repo on-${LAYER[r.language] ?? 'around'}`}>
            <a href={r.url} target="_blank" rel="noreferrer">
              <h2>{title(r.name)}</h2>
              <p>{r.description}</p>
              <p className="repo-language">{r.language}, {size(r.bytes)}</p>
              <p>{when(r.createdAt)}</p>
            </a>
          </li>
        ))}
      </ul>
      <Out href={profile.github}>Open GitHub</Out>
    </div>
  )
}
