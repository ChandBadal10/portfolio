import { useEffect, useRef, useState } from 'react'
import { profile, projects } from '../../content'
import { calm, gsap, scrollTo } from '../../lib/motion'
import { bearing, bearings, fit, measure, NARROW, total } from './type'

const WORDS = profile.name.toUpperCase().split(' ')
const CAP = 0.686 // height of Archivo's capitals, in em
const RATIO = 1.6 // shape of the screenshots

// Which screen opens where: line, gap between letters, project and screen.
const SHOWS = [
  { line: 0, gap: 3, id: 'venuego', screen: 0 },
  { line: 1, gap: 2, id: 'restaurants', screen: 0 },
  { line: 0, gap: 1, id: 'saas', screen: 0 },
  { line: 1, gap: 4, id: 'venuego', screen: 3 },
  { line: 0, gap: 4, id: 'restaurants', screen: 1 },
  { line: 1, gap: 1, id: 'saas', screen: 1 },
].map((show) => ({ ...show, project: projects.find((p) => p.id === show.id) }))

export default function Name({ onShow, paused }) {
  const root = useRef(null)
  const control = useRef(null)
  const [turn, setTurn] = useState(0)
  const [ready, setReady] = useState(false)
  // Each line keeps its last screen while its window is closing.
  const shows = [0, 1].map((line) => {
    for (let k = turn; ; k--) {
      const show = SHOWS[(((k % SHOWS.length) + SHOWS.length) % SHOWS.length)]
      if (show.line === line) return show
    }
  })

  useEffect(() => onShow(SHOWS[turn % SHOWS.length].project), [turn, onShow])

  useEffect(() => {
    const lines = [...root.current.querySelectorAll('.name-line')].map((el, i) => ({
      el,
      word: WORDS[i],
      letters: [...el.querySelectorAll('.name-letter')],
      window: el.querySelector('.name-window'),
      image: el.querySelector('.name-image'),
      heat: [...WORDS[i]].map(() => 0),
      settings: [...WORDS[i]].map(() => 92),
      open: 0,
    }))
    const pointer = { x: -9999, y: -9999, active: false }
    let table
    let edges
    let box = { width: 0, font: 0, gap: 0, room: [0, 0], stacked: false }
    let visible = true
    let dead = false
    const still = calm()

    const resize = () => {
      if (!table) return
      const width = root.current.clientWidth
      // The outer letters' own side space hangs outside the margin.
      const hang = (i, setting) => bearing(edges[i], 0, setting) + bearing(edges[i], 1, setting)
      const stacked = width < innerHeight * 0.8
      let font
      if (stacked) {
        font = Math.min(...WORDS.map((w, i) => width / (total(table, w, NARROW + 4) - hang(i, NARROW + 4))))
      } else {
        const tall = (innerHeight - 72 - Math.max(210, innerHeight * 0.25)) / 2 / (CAP + 0.05)
        font = Math.min(width / Math.max(...WORDS.map((w, i) => total(table, w, 92) - hang(i, 92))), Math.max(tall, 120))
      }
      const cap = font * CAP
      const gap = Math.round(font * 0.035)
      const room = WORDS.map((w, i) => Math.min(width - (total(table, w, NARROW) - hang(i, NARROW)) * font - gap * 2, cap * RATIO))
      box = { width, font, gap, room, stacked }
      root.current.style.setProperty('--font', `${font}px`)
      root.current.style.setProperty('--cap', `${cap}px`)
      root.current.classList.toggle('stacked', stacked)
      lines.forEach((line, i) => {
        line.image.style.width = stacked ? '100%' : `${Math.max(room[i], cap * RATIO)}px`
        if (stacked) line.window.style.width = line.window.style.marginInline = ''
      })
      draw()
    }

    const draw = () => {
      const top = root.current.getBoundingClientRect()
      lines.forEach((line, i) => {
        const taken = box.stacked ? 0 : line.open * (box.room[i] + box.gap * 2)
        const left = bearing(edges[i], 0, line.settings[0])
        const right = bearing(edges[i], 1, line.settings.at(-1))
        const settings = fit(table, line.word, line.heat, (box.width - taken) / box.font + left + right)
        line.settings = settings
        line.el.style.marginInline = `${-left}em ${-right}em`
        line.letters.forEach((el, k) => {
          const value = settings[k].toFixed(1)
          if (el.dataset.w !== value) {
            el.dataset.w = value
            el.style.fontVariationSettings = `'wdth' ${value}`
          }
        })
        if (!box.stacked) {
          line.window.style.width = `${line.open * box.room[i]}px`
          line.window.style.marginInline = `${line.open * box.gap}px`
        }
        line.centre = top.top + box.font * CAP * (i + 0.5)
      })
    }

    const tick = () => {
      if (!visible || !table) return
      let moving = lines.some((line) => line.open !== line.drawn)
      for (const line of lines) {
        const near = pointer.active && Math.abs(pointer.y - line.centre) < box.font * 0.45
        // Read all positions first, then write.
        const spots = near ? line.letters.map((el) => el.getBoundingClientRect()) : null
        line.heat = line.heat.map((heat, k) => {
          const target = near ? Math.max(0, 1 - Math.abs(pointer.x - (spots[k].left + spots[k].width / 2)) / (box.font * 0.8)) : 0
          const next = heat + (target - heat) * 0.1
          if (Math.abs(next - heat) > 0.0008) moving = true
          return next
        })
        line.drawn = line.open
      }
      if (moving) draw()
    }

    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return
      Object.assign(pointer, { x: e.clientX, y: e.clientY, active: true })
    }
    const onLeave = () => (pointer.active = false)

    document.fonts.load("760 100px 'Archivo Variable'", WORDS.join('')).finally(() => {
      if (dead) return
      table = measure(WORDS.join(''))
      edges = WORDS.map(bearings)
      resize()
      setReady(true)
      for (const { project, screen } of SHOWS) new Image().src = project.screens[screen].src
      control.current = {
        show(line, instant) {
          lines.forEach((l, i) =>
            gsap.to(l, { open: i === line ? 1 : 0, duration: instant || still ? 0 : 1.25, ease: 'expo.inOut', overwrite: true, onComplete: draw }),
          )
        },
      }
      if (still) {
        lines.forEach((l) => (l.open = 1))
        draw()
        return
      }
      control.current.show(0)
      gsap.from(lines.flatMap((l) => l.letters), { yPercent: 112, duration: 1.15, ease: 'expo.out', stagger: 0.045 })
    })

    const resizing = new ResizeObserver(resize)
    resizing.observe(root.current)
    const seen = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting))
    seen.observe(root.current)
    if (!still) {
      addEventListener('pointermove', onMove, { passive: true })
      document.addEventListener('pointerleave', onLeave)
      gsap.ticker.add(tick)
    }
    return () => {
      dead = true
      resizing.disconnect()
      seen.disconnect()
      removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      gsap.ticker.remove(tick)
      gsap.killTweensOf(lines)
    }
  }, [])

  useEffect(() => {
    if (!ready || calm()) return
    control.current.show(SHOWS[turn % SHOWS.length].line)
    if (paused) return
    const id = setTimeout(() => setTurn((t) => t + 1), 4200)
    return () => clearTimeout(id)
  }, [ready, turn, paused])

  const visit = (id) => (e) => {
    e.preventDefault()
    scrollTo(`#${id}`)
  }

  return (
    <h1 ref={root} className={ready ? 'name ready' : 'name'}>
      <span className="sr">{profile.name}</span>
      {WORDS.map((word, line) => {
        const { project, screen, gap } = shows[line]
        const live = SHOWS[turn % SHOWS.length].line === line
        return (
          <span key={word} className="name-line">
            {[...word].map((letter, i) => (
              <span key={i} className="name-mask" style={{ order: i * 2 }} aria-hidden="true">
                <span className="name-letter">{letter}</span>
              </span>
            ))}
            <a
              className={live ? 'name-window live' : 'name-window'}
              style={{ order: gap * 2 - 1 }}
              href={`#${project.id}`}
              onClick={visit(project.id)}
              tabIndex={live ? 0 : -1}
              aria-label={`See ${project.name}`}
            >
              <img className="name-image" src={project.screens[screen].src} alt="" width="1800" height="1125" />
            </a>
          </span>
        )
      })}
    </h1>
  )
}
