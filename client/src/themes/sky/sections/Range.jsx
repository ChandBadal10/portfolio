import { useEffect, useMemo, useRef, useState } from 'react'
import { calm, ScrollTrigger, useGSAP } from '../../../lib/motion'
import { size, title, useRepos, when } from '../../../lib/repos'
import { layoutPeaks } from '../lib/peaks'

export default function Range() {
  const root = useRef(null)
  const ground = useRef(null)
  const repos = useRepos()
  const [box, setBox] = useState({ width: 1200, height: 520 })
  const [hover, setHover] = useState(null)
  const [risen, setRisen] = useState(calm)

  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setBox({ width: Math.round(width), height: Math.round(height) })
    })
    watch.observe(ground.current)
    return () => watch.disconnect()
  }, [])

  useGSAP(
    () => {
      if (!calm()) ScrollTrigger.create({ trigger: ground.current, start: 'top 72%', once: true, onEnter: () => setRisen(true) })
    },
    { scope: root },
  )

  const peaks = useMemo(() => layoutPeaks(repos, box.width, box.height), [repos, box])
  const named = peaks.slice(0, 5)

  return (
    <section ref={root} id="range" className="range" data-sky="dawn" data-sky-cut>
      <div className="range-head">
        <h2>Every repo is a mountain</h2>
        <p>
          The more code in it, the bigger it stands. These are {repos.length} of my public projects on GitHub, oldest on the left, up
          to {when(repos.at(-1).createdAt)}. Pick one to read its code.
        </p>
        <p className="range-hint">Swipe sideways to walk the range.</p>
      </div>

      <div className="range-scroll" data-lenis-prevent-horizontal>
        <div ref={ground} className={risen ? 'ground risen' : 'ground'}>
          <svg width={box.width} height={box.height} role="group" aria-label="Public repositories drawn as mountains">
            {peaks.map((p, i) => (
              <a
                key={p.repo.name}
                href={p.repo.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`${title(p.repo.name)}, ${p.repo.language}, ${size(p.repo.bytes)}, started ${when(p.repo.createdAt)}`}
                className={`peak depth-${Math.min(3, Math.floor(i / 3))}`}
                style={{ transitionDelay: `${i * 55}ms`, '--late': `${600 + i * 70}ms` }}
                onPointerEnter={() => setHover(p)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(p)}
                onBlur={() => setHover(null)}
              >
                <path d={p.shade} className="face-shade" />
                <path d={p.light} className="face-light" />
                <path d={p.snowShade} className="snow-shade" />
                <path d={p.snowLight} className="snow-light" />
              </a>
            ))}
          </svg>
          {named.map((p) => (
            <span key={p.repo.name} className="flag" style={{ left: p.x, top: p.y }} aria-hidden="true">
              <b className={p.x > box.width * 0.8 ? 'west' : undefined}>{title(p.repo.name)}</b>
            </span>
          ))}
          {hover && (
            <p className="peak-tip" style={{ left: Math.min(Math.max(hover.x, 130), box.width - 130), top: Math.max(hover.y, 120) }} aria-hidden="true">
              <b>{title(hover.repo.name)}</b>
              {hover.repo.language}, {size(hover.repo.bytes)}
              <br />
              Started {when(hover.repo.createdAt)}
            </p>
          )}
        </div>
      </div>

      <details className="range-list">
        <summary>Show them as a list</summary>
        <div className="range-table">
          <table>
            <thead>
              <tr><th>Project</th><th>Language</th><th>Started</th><th>Code</th></tr>
            </thead>
            <tbody>
              {[...repos].reverse().map((r) => (
                <tr key={r.name}>
                  <td><a href={r.url} target="_blank" rel="noreferrer">{title(r.name)}</a></td>
                  <td>{r.language}</td>
                  <td>{when(r.createdAt)}</td>
                  <td>{size(r.bytes)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  )
}
