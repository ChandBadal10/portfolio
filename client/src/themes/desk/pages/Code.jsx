import { useRef } from 'react'
import { profile } from '../../../content'
import { useGSAP } from '../../../lib/motion'
import { size, title, useRepos, when } from '../../../lib/repos'
import { arrive, Title } from '../parts'

const TINT = { TypeScript: 'var(--c4-text)', JavaScript: 'var(--c2)', CSS: 'var(--c1)', HTML: 'var(--c1)' }

export default function Code() {
  const root = useRef(null)
  const repos = [...useRepos()].reverse()
  useGSAP(() => arrive('.repo'), { scope: root })
  return (
    <div ref={root} className="page">
      <Title as="h1" sub={`${repos.length} public repositories, newest first. Notebooks and near-empty ones are left out.`}>Code</Title>
      <ul className="repos">
        {repos.map((r) => (
          <li key={r.name} className="repo">
            <a href={r.url} target="_blank" rel="noreferrer">
              <h2>{title(r.name)}</h2>
              {r.description && <p>{r.description}</p>}
              <p className="repo-foot"><i style={{ background: TINT[r.language] ?? 'var(--quiet)' }} />{r.language}, {size(r.bytes)}<span>{when(r.createdAt)}</span></p>
            </a>
          </li>
        ))}
      </ul>
      <p className="page-end"><a className="ring" href={profile.github} target="_blank" rel="noreferrer">Open GitHub</a></p>
    </div>
  )
}
