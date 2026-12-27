import { useRef, useState } from 'react'
import { whatIDo } from '../../content'
import { calm, gsap, ScrollTrigger, useGSAP } from '../../lib/motion'
import DeskScene from './art/DeskScene'
import { Ring, Title } from './parts'

export default function Skills() {
  const root = useRef(null)
  const [live, setLive] = useState(calm)

  useGSAP(
    () => {
      if (calm()) return
      const build = () => {
        const pop = { opacity: 0, scale: 0.4, transformOrigin: '50% 60%', ease: 'back.out(1.7)', duration: 0.5 }
        const cable = { strokeDashoffset: 1, duration: 0.8, ease: 'power1.inOut' }
        gsap.set('.s-cable', { strokeDasharray: 1 })
        return gsap
          .timeline({ onUpdate() { setLive(this.progress() > 0.93) } })
          .from('.s-desk', { scaleX: 0, transformOrigin: '0 50%', duration: 0.7, ease: 'power3.out' })
          .from('.s-window', { ...pop, scale: 0.8 }, 0.3)
          .from('.s-tea', { y: -60, opacity: 0, duration: 0.5, ease: 'bounce.out' }, 0.6)
          .from('.s-monitor', { y: 70, opacity: 0, duration: 0.6, ease: 'back.out(1.5)' }, 0.8)
          .from('.s-ui', { ...pop, stagger: 0.13 }, 1.2)
          .from('.s-rack', { y: -160, opacity: 0, duration: 0.6, stagger: { each: 0.16, from: 'end' }, ease: 'bounce.out' }, 2.4)
          .from('.s-cable-a', cable, 3.1)
          .from('.s-disc', { y: -200, opacity: 0, duration: 0.6, stagger: 0.16, ease: 'bounce.out' }, 3.9)
          .from('.s-cable-b', cable, 4.6)
          .from('.s-done', { opacity: 0, duration: 0.4 }, 5.4)
          .to({}, { duration: 0.7 })
      }
      const media = gsap.matchMedia()
      // Wide screens build the desk with the scroll, and each text lights up with its part of the drawing.
      media.add('(min-width: 1000px) and (min-height: 600px)', () => {
        const animation = build()
        gsap.utils.toArray('.do').forEach((text, i) => animation.from(text, { opacity: 0.22, duration: 0.5 }, [0.9, 2.4, 3.9][i]))
        animation.from('.do-more', { opacity: 0, x: -20, duration: 0.4 }, 5.4)
        ScrollTrigger.create({ animation, trigger: '.skills-tall', start: 'top top', end: 'bottom bottom', scrub: 0.6 })
      })
      // Smaller screens play the drawing once. The text is there from the start.
      media.add('(max-width: 999px), (max-height: 599px)', () => {
        ScrollTrigger.create({ animation: build().timeScale(1.3), trigger: '.skills-panel', start: 'top 70%' })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="skills" aria-label="What I do">
      <div className="skills-tall">
        <div className="skills-hold">
          <Title sub="From the button to the row in the database">What I do</Title>
          <div className="skills-panel">
            <div className="skills-text">
              {whatIDo.map((d) => (
                <div key={d.title} className="do">
                  <h3>{d.title}</h3>
                  <p>{d.text}</p>
                </div>
              ))}
              <p className="do-more"><Ring to="/works">See my works</Ring></p>
            </div>
            <DeskScene live={live} />
          </div>
        </div>
      </div>
    </section>
  )
}
