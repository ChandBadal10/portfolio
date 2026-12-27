import { useRef } from 'react'
import { about } from '../../../content'
import { calm, gsap, SplitText, useGSAP } from '../../../lib/motion'

export default function About() {
  const root = useRef(null)

  useGSAP(
    () => {
      if (calm()) return
      SplitText.create('.about-text', {
        type: 'words',
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.words, {
            opacity: 0.16,
            stagger: 0.1,
            ease: 'none',
            scrollTrigger: { trigger: '.about-text', start: 'top 78%', end: 'bottom 48%', scrub: true },
          }),
      })
      gsap.from('.about-name', {
        y: 60,
        autoAlpha: 0,
        duration: 1.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.about-name', start: 'top 85%' },
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="about" className="about" data-sky="night">
      <p className="about-name">
        <span lang="ne">बादल</span> means cloud. <span lang="ne">चन्द</span> comes from the moon. So this page is one day in the sky
        over Kathmandu.
      </p>
      <p className="about-text">{about}</p>
    </section>
  )
}
