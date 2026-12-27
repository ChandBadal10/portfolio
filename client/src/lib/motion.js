import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)
ScrollTrigger.config({ ignoreMobileResize: true })

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

let lenis = null

export function startScroll() {
  if (calm()) return () => {}
  lenis = new Lenis({ lerp: 0.11 })
  lenis.on('scroll', ScrollTrigger.update)
  const raf = (time) => lenis?.raf(time * 1000)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(raf)
    lenis?.destroy()
    lenis = null
  }
}

/** Jumps without animation. Uses resting positions, so an entrance animation cannot shift the landing spot. */
export function jumpTo(target) {
  let y = typeof target === 'number' ? target : 0
  if (typeof target === 'string') {
    const el = document.querySelector(target)
    for (let node = el; node; node = node.offsetParent) y += node.offsetTop
    y -= parseFloat(getComputedStyle(el).scrollMarginTop)
  }
  window.scrollTo(0, y)
  // Lenis still remembers the size of the previous page.
  lenis?.resize()
  lenis?.scrollTo(y, { immediate: true, force: true })
}

export function scrollTo(target) {
  if (lenis) return lenis.scrollTo(target, { duration: 1.6 })
  if (typeof target === 'number') return window.scrollTo(0, target)
  document.querySelector(target)?.scrollIntoView()
}

export { gsap, ScrollTrigger, SplitText, useGSAP }
