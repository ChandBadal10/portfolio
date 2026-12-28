import { useEffect, useRef, useState } from 'react'
import { profile } from '../../content'
import { calm, gsap, useGSAP } from '../../lib/motion'
import { go } from '../../lib/route'
import { toProject } from './Cases'
import { all, kind } from './parts'

/** The name, with the projects circling it. They can be turned by hand and pressed. */
export default function Hero({ stage, lost }) {
  const root = useRef(null)
  const [near, setNear] = useState(0)
  const hand = useRef({ down: false, moved: 0, x: 0, over: -1 })

  useGSAP(
    () => {
      if (calm()) return
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .from('.name span span', { yPercent: 110, duration: 1.3, stagger: 0.1 }, 0.15)
        .fromTo('.name', { fontStretch: '80%' }, { fontStretch: '125%', duration: 1.6, ease: 'power3.inOut' }, 0.1)
        .from('.hero-foot > *', { y: 30, opacity: 0, duration: 1, stagger: 0.1 }, 0.8)
    },
    { scope: root },
  )

  // Names the project under the pointer, or else the one that stands in front.
  useEffect(() => {
    const look = () => {
      const s = stage.current
      if (s && scrollY < innerHeight) setNear(hand.current.over >= 0 ? hand.current.over : s.ring.front())
    }
    gsap.ticker.add(look)
    return () => gsap.ticker.remove(look)
  }, [])

  useEffect(() => {
    const h = hand.current
    const move = (e) => {
      const s = stage.current
      if (!s) return
      if (h.down) {
        const by = e.clientX - h.x
        h.x = e.clientX
        h.moved += Math.abs(by)
        if (h.moved > 6) s.ring.drag(by)
        return
      }
      if (e.pointerType !== 'mouse') return
      const over = e.target.closest?.('.hero') && !e.target.closest('a, button') ? s.ring.under(e.clientX, e.clientY) : -1
      if (over === h.over) return
      h.over = over
      s.ring.hold(over)
      root.current.dataset.over = over >= 0
    }
    const up = () => {
      h.down = false
      stage.current?.ring.grab(false)
      delete root.current.dataset.grab
    }
    addEventListener('pointermove', move, { passive: true })
    addEventListener('pointerup', up)
    addEventListener('pointercancel', up)
    return () => {
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', up)
    }
  }, [])

  const down = (e) => {
    if (e.button || !stage.current || e.target.closest('a, button')) return
    Object.assign(hand.current, { down: true, moved: 0, x: e.clientX })
    stage.current.ring.grab(true)
    root.current.dataset.grab = ''
  }
  const press = (e) => {
    if (!stage.current || hand.current.moved > 6 || e.target.closest('a, button')) return
    const i = stage.current.ring.under(e.clientX, e.clientY)
    if (i >= 0) toProject(i)
  }

  // The ring waits while someone reads or is about to press the name of the project.
  const stay = (i) => () => stage.current?.ring.hold(i)
  const [first, last] = profile.name.split(' ')
  const project = all[near]
  return (
    <section ref={root} className="hero" data-tone="dark" data-flat={lost} onPointerDown={down} onClick={press}>
      <h1 className="name" aria-label={profile.name}><span aria-hidden="true"><span>{first}</span></span> <span aria-hidden="true"><span>{last}</span></span></h1>
      <div className="orbit" aria-hidden="true">{lost && all.slice(0, 3).map((p) => <img key={p.id} src={p.screens[0].src} alt="" width="1800" height="1125" />)}</div>
      <div className="hero-foot">
        <div className="who">
          <p className="role">{profile.role}</p>
          <p>{profile.intro}</p>
        </div>
        <button type="button" className="near" onClick={() => toProject(near)} onPointerEnter={stay(near)} onPointerLeave={stay(-1)} onFocus={stay(near)} onBlur={stay(-1)}><b>{project.name}</b><span>{kind(project)}</span></button>
        <div className="buttons">
          <button type="button" className="button full" onClick={() => go('/#works')}>See my work</button>
          <button type="button" className="button" onClick={() => go('/#contact')}>Write to me</button>
        </div>
      </div>
    </section>
  )
}
