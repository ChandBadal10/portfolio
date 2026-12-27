import { calm, gsap, SplitText } from '../../lib/motion'

/** Headings rise line by line, and anything marked data-rise fades up. Call inside useGSAP. */
export function reveal() {
  if (calm()) return
  gsap.utils.toArray('[data-lines]').forEach((el) => {
    SplitText.create(el, {
      type: 'lines',
      linesClass: 'line',
      mask: 'lines',
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.lines, { yPercent: 125, duration: 1.1, stagger: 0.09, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }),
    })
  })
  gsap.utils.toArray('[data-rise]').forEach((el) => {
    gsap.from(el, { y: 36, autoAlpha: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } })
  })
}
