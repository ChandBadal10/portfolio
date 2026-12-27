import { useEffect, useRef, useState } from 'react'
import { trail } from '../../../content'
import { calm, gsap, ScrollTrigger, useGSAP } from '../../../lib/motion'
import { edge } from '../lib/terrain'
import Landmark from '../scenes/Landmarks'

// Terraces go from ripe rice at the top to deep shade at the bottom.
const FIELDS = ['#f3d25c', '#dcd257', '#b7cb52', '#86ba4f', '#2a7746', '#1b5a45']
const EDGE = ['#fff0a8', '#f3ec92', '#dbe88a', '#b3da7d', '#4a9c62', '#357d62']

const curve = (i, width, top, from = 0, to = 1) =>
  Array.from({ length: 41 }, (_, k) => {
    const u = from + ((to - from) * k) / 40
    return [u * width, top + edge(i, u) * Math.min(1, width / 700)]
  })
const line = (points) => points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')

// Along one terrace, round a bend at its end, down, and back along the next.
function route(tops, width) {
  const inset = width < 700 ? 0.06 : 0.05
  const along = (i) => {
    const points = curve(i, width, tops[i] + 34, inset, 1 - inset)
    return i % 2 ? points.reverse() : points
  }
  let d = ''
  tops.forEach((_, i) => {
    const points = along(i)
    d += (i ? 'L' : 'M') + line(points)
    if (i === tops.length - 1) return
    const [x, y] = points.at(-1)
    const [, end] = along(i + 1)[0]
    const out = (i % 2 ? -1 : 1) * Math.min(62, width * 0.052)
    const drop = Math.min(130, (end - y) / 3)
    d += `C${x + out} ${y} ${x + out} ${y + drop * 0.7} ${x} ${y + drop}`
    d += `C${x - out * 0.8} ${y + drop * 1.4} ${x - out * 0.8} ${end - drop * 1.4} ${x} ${end - drop}`
    d += `C${x + out} ${end - drop * 0.7} ${x + out} ${end} ${x} ${end}`
  })
  return d
}

const Trekker = ({ small }) => (
  <g className="trekker">
    <g className="facing"><g transform={small ? 'scale(.78)' : undefined}>
      <ellipse cx="0" cy="1" rx="15" ry="4" fill="#14153f" opacity=".25" />
      <path d="M-3-20L-9 0" className="leg" />
      <path d="M1-20L8 0" className="leg other" />
      <path d="M-9-19q-3-24 8-25 11 1 9 25z" fill="#d3163a" />
      <rect x="-20" y="-45" width="14" height="25" rx="6" fill="#1c2a9c" />
      <rect x="-19" y="-50" width="12" height="7" rx="3.500" fill="#ffc21a" />
      <circle cx="3" cy="-52" r="8.500" fill="#c98a66" />
      <path d="M-7-53q1-11 11-10 9 1 9 7z" fill="#ffc21a" />
      <path d="M6-34l11 8M17-34v35" stroke="#14153f" strokeWidth="3" strokeLinecap="round" fill="none" />
    </g></g>
  </g>
)

export default function Trail() {
  const root = useRef(null)
  const [land, setLand] = useState({ width: 0, height: 0, tops: [] })

  useEffect(() => {
    const measure = () => {
      const items = [...root.current.querySelectorAll('.stop')]
      setLand({ width: root.current.clientWidth, height: root.current.clientHeight, tops: items.map((el) => el.offsetTop) })
    }
    const watch = new ResizeObserver(measure)
    watch.observe(root.current)
    document.fonts.ready.then(measure)
    return () => watch.disconnect()
  }, [])

  useGSAP(
    () => {
      if (!land.width) return
      ScrollTrigger.refresh()
      if (calm()) return
      gsap.set('.facing', { svgOrigin: '0 0' })
      const facing = gsap.quickSetter('.facing', 'scaleX')
      const walker = root.current.querySelector('.trekker')
      let x = 0
      gsap
        .timeline({
          defaults: { ease: 'none', duration: 1 },
          scrollTrigger: { trigger: root.current, start: 'top 62%', end: 'bottom 78%', scrub: 0.6 },
          onUpdate() {
            const now = Number(gsap.getProperty(walker, 'x'))
            if (Math.abs(now - x) > 0.4) facing(now > x ? 1 : -1)
            x = now
          },
        })
        .fromTo('.route-done', { drawSVG: '0%' }, { drawSVG: '100%' }, 0)
        .to(walker, { motionPath: '.route-done' }, 0)

      gsap.utils.toArray('.stop-text').forEach((el) =>
        gsap.from(el.children, {
          y: 44,
          autoAlpha: 0,
          duration: 0.9,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 84%' },
        }),
      )
      gsap.utils.toArray('.landmark').forEach((el) =>
        gsap.from(el, {
          scale: 0,
          transformOrigin: '50% 94%',
          duration: 1,
          ease: 'back.out(1.7)',
          scrollTrigger: { trigger: el, start: 'top 80%' },
        }),
      )
      gsap.utils.toArray('.tuft').forEach((el) =>
        gsap.from(el, {
          scaleY: 0,
          transformOrigin: '50% 100%',
          duration: 0.8,
          ease: 'back.out(2.4)',
          scrollTrigger: { trigger: el, start: 'top 92%' },
        }),
      )
    },
    { scope: root, dependencies: [land], revertOnUpdate: true },
  )

  const { width, height, tops } = land
  const path = width ? route(tops, width) : ''
  const small = width < 700

  return (
    <section ref={root} id="trail" className="trail">
      {width > 0 && (
        <svg className="terraces" width={width} height={height} aria-hidden="true">
          <defs>
            <linearGradient id="evening" x1="0" y1="0" x2="0" y2="1">
              <stop offset=".25" stopColor={FIELDS[5]} />
              <stop offset="1" stopColor="#1c1c6e" />
            </linearGradient>
          </defs>
          {tops.map((top, i) => (
            <g key={i}>
              <path d={`M${line(curve(i, width, top))}L${width} ${height}L0 ${height}Z`} fill={i === 5 ? 'url(#evening)' : FIELDS[i]} />
              <path d={`M${line(curve(i, width, top + 5))}`} stroke={EDGE[i]} strokeWidth="10" fill="none" />
              {[0.36, 0.62, 0.86].map((s, k) => {
                const y = top + ((tops[i + 1] ?? height - 160) - top) * s + 20
                return <path key={k} d={`M${line(curve(i + 0.35 * (k + 1), width, y))}`} stroke={EDGE[i]} strokeWidth="3" strokeOpacity={i === 5 ? 0.16 : 0.42} fill="none" />
              })}
              {Array.from({ length: small ? 5 : 11 }, (_, k) => {
                const u = ((k * 0.37 + i * 0.21) % 0.9) + 0.05
                const [x, y] = [u * width, top + edge(i, u) * Math.min(1, width / 700)]
                return <path key={k} className="tuft" d={`M${x - 9} ${y + 4}q0-16-6-21q9 5 10 14q1-14 6-22q3 12 1 22q4-10 11-13q-7 8-8 20z`} fill={i < 4 ? '#4d9a3f' : '#0f4a35'} />
              })}
            </g>
          ))}
          <path d={path} className="route" />
          <path d={path} className="route-done" />
          <Trekker small={small} />
        </svg>
      )}
      <h2 className="sr">The path so far</h2>
      <ol>
        {trail.map((stop, i) => (
          <li key={stop.when} className={`stop${i % 2 ? ' right' : ''}`} data-tone={i < 4 ? 'dark' : 'light'}>
            <div className="stop-text">
              <p className="stop-when">{stop.when}</p>
              <h3>{stop.title}</h3>
              <p className="stop-where">{stop.where}</p>
              <p>{stop.text}</p>
            </div>
            <Landmark index={i} />
          </li>
        ))}
      </ol>
    </section>
  )
}
