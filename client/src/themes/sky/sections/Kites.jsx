import { useEffect, useRef, useState } from 'react'
import { kiteGroups, kites } from '../../../content'
import { flyKites } from '../lib/kites'
import { calm } from '../../../lib/motion'
import { edge } from '../lib/terrain'

// Where the three flyers hold their strings: x as a share of the width, y in pixels up
// from the bottom. They stand on the first terrace, which overlaps this section by 30px.
const HANDS = [0.18, 0.54, 0.83].map((x) => [x, 74 + 24 - edge(0, x)])

const Kite = ({ color, second }) => (
  <svg viewBox="0 0 100 112" aria-hidden="true">
    <path d="M50 0L100 50L50 112L0 50Z" fill={color} />
    <path d="M50 0L100 50L50 50ZM50 112L0 50L50 50Z" fill={second} opacity=".2" />
    <path d="M50 0V112M2 50Q50 18 98 50" fill="none" stroke="#14153f" strokeOpacity=".35" strokeWidth="2" />
    <path d="M50 112l-13-16h26z" fill={second} />
  </svg>
)

const Flyer = ({ x, y, shirt }) => (
  <svg className="flyer" style={{ left: `${x * 100}%`, bottom: y - 74 }} viewBox="0 0 60 90" aria-hidden="true">
    <path d="M22 88l4-34h12l5 34h-8l-4-22-3 22z" fill="#14153f" />
    <path d="M20 58q-2-26 11-27 13 1 11 27z" fill={shirt} />
    <path d="M25 38L20 14M38 38l-9-20" stroke={shirt} strokeWidth="7" strokeLinecap="round" />
    <circle cx="33" cy="21" r="9" fill="#b9785a" />
    <path d="M24 20q0-10 9-10 10 0 9 11-6-3-10-4-3 4-8 3z" fill="#1c1230" />
  </svg>
)

export default function Kites() {
  const area = useRef(null)
  const canvas = useRef(null)
  const elements = useRef([])
  const flock = useRef(null)
  const press = useRef(null)
  const [shouts, setShouts] = useState([])

  useEffect(() => {
    flock.current = flyKites({
      area: area.current,
      canvas: canvas.current,
      elements: elements.current,
      kites,
      colors: kiteGroups,
      hands: HANDS,
      still: calm(),
    })
    return () => flock.current.stop()
  }, [])

  const down = (i) => (e) => {
    press.current = { x: e.clientX, y: e.clientY, moved: false }
    e.currentTarget.setPointerCapture(e.pointerId)
    flock.current.hold(i)
  }
  const drag = (i) => (e) => {
    const p = press.current
    if (!p) return
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > 6) p.moved = true
    if (p.moved) flock.current.drag(i, e)
  }
  const up = (i) => () => {
    flock.current.release(i)
    setTimeout(() => (press.current = null))
  }
  const cut = (i) => () => {
    if (press.current?.moved) return
    const at = flock.current.cut(i)
    if (!at) return
    const id = performance.now()
    setShouts((all) => [...all, { ...at, id }])
    setTimeout(() => setShouts((all) => all.filter((s) => s.id !== id)), 1500)
  }

  return (
    <section id="kites" className="kites" data-sky="day">
      <div className="kites-head">
        <h2>What I fly with</h2>
        <p>
          In autumn the sky over Kathmandu fills with kites. Drag one, or click it to cut the string.
        </p>
        <ul className="kites-key">
          {Object.values(kiteGroups).map((g) => (
            <li key={g.label}>
              <svg viewBox="0 0 20 22" aria-hidden="true"><path d="M10 0L20 10L10 22L0 10Z" fill={g.color} /></svg>
              {g.label}
            </li>
          ))}
        </ul>
      </div>
      <div
        ref={area}
        className="kites-area"
        onPointerMove={(e) => e.pointerType === 'mouse' && flock.current.point(e)}
        onPointerLeave={() => flock.current.point(null)}
      >
        <canvas ref={canvas} aria-hidden="true" />
        {HANDS.map(([x, y], i) => (
          <Flyer key={x} x={x} y={y} shirt={['#d3163a', '#ffffff', '#1c2a9c'][i]} />
        ))}
        {kites.map((kite, i) => {
          const g = kiteGroups[kite.group]
          return (
            <button
              key={kite.name}
              ref={(el) => { elements.current[i] = el }}
              type="button"
              className="kite"
              style={{ color: g.ink }}
              aria-label={`${kite.name}, ${g.label.toLowerCase()}`}
              onPointerDown={down(i)}
              onPointerMove={drag(i)}
              onPointerUp={up(i)}
              onPointerCancel={up(i)}
              onClick={cut(i)}
            >
              <Kite color={g.color} second={g.second} />
              <span className={kite.name.length > 8 ? 'long' : undefined}>{kite.name}</span>
            </button>
          )
        })}
        {shouts.map((s) => (
          <span key={s.id} className="shout" lang="ne" style={{ left: s.x, top: s.y }} aria-hidden="true">
            चङ्गा चेट!
          </span>
        ))}
      </div>
    </section>
  )
}
