import { useEffect, useRef, useState } from 'react'
import { profile } from '../../../content'
import { calm, gsap, ScrollTrigger, scrollTo, useGSAP } from '../../../lib/motion'
import { sky } from '../lib/sky'
import Rooftops from '../scenes/Rooftops'

const Letters = ({ word }) => (
  <span className="word" aria-hidden="true">
    {[...word].map((letter, i) => (
      <span key={i} className="mask">
        <span className="letter">{letter}</span>
      </span>
    ))}
  </span>
)

const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kathmandu', hour: '2-digit', minute: '2-digit' })

function LocalTime() {
  const [time, setTime] = useState(() => clock.format(new Date()))
  useEffect(() => {
    const id = setInterval(() => setTime(clock.format(new Date())), 5000)
    return () => clearInterval(id)
  }, [])
  return <time>{time}</time>
}

export default function Hero({ frontRef }) {
  const root = useRef(null)

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => (sky.frontVisible = self.isActive),
      })
      if (calm()) return

      // The page opens inside a cloud, which then drifts apart.
      sky.cover = 1
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .to(sky, { cover: 0, duration: 2.8, ease: 'power2.inOut' }, 0)
        .from('.letter', { yPercent: 115, duration: 1.3, stagger: 0.06, ease: 'expo.out' }, 0.5)
        .from('.hero-side > *', { y: 26, autoAlpha: 0, duration: 0.9, stagger: 0.12 }, 1.2)
        .from('.hero .roofs', { yPercent: 45, duration: 1.8, ease: 'power4.out' }, 0.5)

      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
        .to('.hero-name', { yPercent: 34, ease: 'none' }, 0)
        .to('.hero-side', { y: 40, autoAlpha: 0, ease: 'none', duration: 0.35 }, 0)
        .to('.hero .roofs', { yPercent: 12, ease: 'none' }, 0)
    },
    { scope: root },
  )

  // Letters thicken and widen as the pointer comes near.
  useEffect(() => {
    if (calm() || !matchMedia('(hover: hover)').matches) return
    const letters = [...root.current.querySelectorAll('.letter')].map((el) => ({ el, heat: 0 }))
    const pointer = { x: -9999, y: -9999 }
    const onMove = (e) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
    }
    const update = () => {
      if (!sky.frontVisible) return
      const boxes = letters.map(({ el }) => el.getBoundingClientRect())
      letters.forEach((item, i) => {
        const b = boxes[i]
        const distance = Math.hypot(pointer.x - (b.left + b.width / 2), pointer.y - (b.top + b.height / 2))
        const target = Math.max(0, 1 - distance / (innerWidth * 0.2))
        item.heat += (target - item.heat) * 0.09
        const value = Math.round(item.heat * 200) / 200
        if (value === item.shown) return
        item.shown = value
        item.el.style.fontVariationSettings = `'wght' ${Math.round(560 + value * 240)}, 'wdth' ${(92 + value * 26).toFixed(1)}`
      })
    }
    addEventListener('pointermove', onMove, { passive: true })
    gsap.ticker.add(update)
    return () => {
      removeEventListener('pointermove', onMove)
      gsap.ticker.remove(update)
    }
  }, [])

  const go = (target) => (e) => {
    e.preventDefault()
    scrollTo(target)
  }

  return (
    <section ref={root} id="top" className="hero" data-sky="moonrise">
      <h1 className="hero-name">
        <span className="sr">{profile.name}</span>
        <Letters word="Badal" />
        <Letters word="Chand" />
      </h1>
      <Rooftops />
      <canvas ref={frontRef} className="front-clouds" aria-hidden="true" />
      <div className="hero-side">
        <p className="hero-role">{profile.role}, where it is <LocalTime /></p>
        <p>{profile.intro}</p>
        <p className="hero-links">
          <a className="button" href="#work" onClick={go('#work')}>
            See the work
          </a>
          <a className="plain" href="#contact" onClick={go('#contact')}>
            Write to me
          </a>
        </p>
      </div>
    </section>
  )
}
