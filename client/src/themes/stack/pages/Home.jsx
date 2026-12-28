import { useEffect, useRef, useState } from 'react'
import { layers } from '../../../data/layers'
import { calm, gsap } from '../../../lib/motion'
import About from '../About'
import Cases from '../Cases'
import Contact, { contactSheets } from '../Contact'
import { createStage, isWide, sheetsOf, smooth } from '../gl/stage'
import Hero from '../Hero'
import { all } from '../parts'
import { WorkList } from './Works'

const LAST = all.length + 1 // the contact stack comes after the hero and the projects

export default function Home() {
  const host = useRef(null)
  const stage = useRef(null)
  const cases = useRef(null)
  const contact = useRef(null)
  const [form] = useState({ slot: null, el: null, face: 0 })
  const [lost, setLost] = useState(false)
  // Without 3D, or when someone asked for less motion, the projects are a plain list.
  const [plain, setPlain] = useState(calm)
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let gone = false
    const canvas = document.createElement('canvas')
    host.current.append(canvas)
    const fail = () => {
      if (gone) return
      stage.current = null
      canvas.remove()
      setLost(true)
      setPlain(true)
    }
    // The engraving needs the font, but not forever.
    const font = Promise.race([Promise.all([500, 650].map((w) => document.fonts.load(`${w} 40px "Mona Sans Variable"`))), new Promise((r) => setTimeout(r, 2500))])
    font.catch(() => {}).then(() => {
      if (gone) return
      try {
        stage.current = createStage(canvas, all.map((p) => p.screens[0].src), [null, ...all.map((p) => sheetsOf(p, layers[p.id])), contactSheets(form)], { onLost: fail, form })
        stage.current.begin()
      } catch (err) {
        console.warn('No 3D here:', err.message)
        fail()
      }
    })
    return () => {
      gone = true
      stage.current?.stop()
      stage.current = null
      canvas.remove()
    }
  }, [])

  // Turns the scroll position into what the stage shows.
  useEffect(() => {
    const track = () => {
      const s = stage.current
      const vh = innerHeight
      const end = contact.current.getBoundingClientRect().top
      const rect = cases.current?.getBoundingClientRect()
      const top = rect ? rect.top : contact.current.offsetTop - scrollY
      const covered = rect ? rect.bottom <= 0 && end >= vh : scrollY > vh && end >= vh
      if (s) {
        const name = document.querySelector('.name').getBoundingClientRect()
        s.want.frame = { mid: name.top + name.height / 2, half: name.height / 2, unit: document.querySelector('.orbit').offsetHeight / 1.2 }
        s.want.show = !covered
        // On a phone the last project stands above its text, so it has to leave with it.
        s.want.lift = !isWide() && rect && rect.bottom < vh ? (vh - rect.bottom) / vh : 0
      }
      if (end < vh || covered) {
        if (s && s.want.at !== LAST) {
          s.want.at = LAST
          s.want.open = s.want.open.map((_, i) => +(i === LAST))
          s.jump()
        }
        return
      }
      const open = [1, ...all.map(() => 0), 1]
      let at = 0
      if (rect) {
        at = smooth(0.12, 0.88, 1 - top / vh)
        // The text leaves before the first project flies past it.
        cases.current.previousElementSibling.lastElementChild.style.opacity = 1 - smooth(0.05, 0.3, 1 - top / vh)
        const p = Math.min(Math.max(-top / (rect.height - vh), 0), 0.9999) * all.length
        if (top <= 0) {
          const i = Math.floor(p)
          const f = p - i
          at = 1 + i + (i < all.length - 1 ? smooth(0.8, 1, f) : 0)
          open[i + 1] = smooth(0.24, 0.52, f)
          setActive(Math.round(at) - 1)
          setOpen(f > 0.36 && f < 0.9)
        }
      }
      if (!s) return
      // Coming back from the covered part, start where the page is instead of flying through every project.
      const far = Math.abs(s.want.at - at) > 2
      s.want.at = at
      s.want.open = open
      if (far) s.jump()
    }
    gsap.ticker.add(track)
    const point = (e) => {
      if (e.pointerType !== 'mouse' || !stage.current || calm()) return
      stage.current.mouse.x = (e.clientX / innerWidth) * 2 - 1
      stage.current.mouse.y = 1 - (e.clientY / innerHeight) * 2
    }
    addEventListener('pointermove', point, { passive: true })
    return () => {
      gsap.ticker.remove(track)
      removeEventListener('pointermove', point)
    }
  }, [plain])

  return (
    <>
      <div ref={host} className="stage" aria-hidden="true" />
      <div className="home">
        <Hero stage={stage} lost={lost} />
        {plain ? <section id="works" className="page works" data-tone="dark"><WorkList /></section> : <Cases ref={cases} active={active} open={open} />}
        <About />
        <Contact ref={contact} stage={stage} item={LAST} form={form} lost={lost} />
      </div>
    </>
  )
}
