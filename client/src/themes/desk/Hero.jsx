import { useRef } from 'react'
import { profile } from '../../content'
import { calm, gsap, useGSAP } from '../../lib/motion'
import Portrait from './art/Portrait'
import { go } from '../../lib/route'

export default function Hero() {
  const root = useRef(null)

  useGSAP(
    () => {
      if (calm()) return
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .from('.disc', { scale: 0, transformOrigin: '50% 50%', duration: 0.9, ease: 'back.out(1.4)' }, 0.05)
        .from('.behind path, .crater', { opacity: 0, duration: 0.5 }, 0.6)
        .from('.bust-in', { y: 90, opacity: 0, duration: 0.9 }, 0.2)
        .from('.bubble', { scale: 0, duration: 0.55, ease: 'back.out(2)' }, 0.45)
        .set('.typed i', { display: 'inline-block' }, 0.85)
        .from('.typed b', { opacity: 0, duration: 0.01, stagger: 0.085 }, 0.85)
        .to('.typed i', { opacity: 0, duration: 0.01 }, 2.6)
        .from('.hero-role, .hero-intro', { y: 22, opacity: 0, duration: 0.6, stagger: 0.12 }, 1.5)
        .from('.talk', { scale: 0, duration: 0.7, ease: 'back.out(1.8)' }, 1.85)
    },
    { scope: root },
  )

  return (
    <section ref={root} className="hero">
      <div className="hero-text">
        <p className="bubble">Namaste, I’m</p>
        <h1 aria-label={profile.name}>
          {profile.name.split(' ').map((word, line, all) => (
            <span key={word} className="typed" aria-hidden="true">
              {[...word].map((letter, i) => <b key={i}>{letter}</b>)}
              {line === all.length - 1 && <i />}
            </span>
          ))}
        </h1>
        <p className="hero-role">{profile.role}</p>
        <p className="hero-intro">{profile.intro}</p>
        <a
          className="talk"
          href="#contact"
          onClick={(e) => {
            e.preventDefault()
            go('/#contact')
          }}
        >
          Say hello
        </a>
      </div>
      <div className="hero-art"><Portrait /></div>
    </section>
  )
}
