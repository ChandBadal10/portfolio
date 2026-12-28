import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { profile } from '../../content'
import { calm, gsap, ScrollTrigger, startScroll } from '../../lib/motion'
import { Link, place, setCover, usePath } from '../../lib/route'
import Code from './pages/Code'
import Home from './pages/Home'
import Resume from './pages/Resume'
import Works from './pages/Works'
import { Logo } from './parts'

const PAGES = {
  '/': { Page: Home, title: `${profile.name}, ${profile.role.replace('Full', 'full')}` },
  '/works': { Page: Works, title: `Works by ${profile.name}`, label: 'Works' },
  '/resume': { Page: Resume, title: `Resume of ${profile.name}`, label: 'Resume' },
  '/code': { Page: Code, title: `Code by ${profile.name}`, label: 'Code' },
}
const LINKS = Object.entries(PAGES).filter(([, p]) => p.label)

const Lost = () => (
  <section className="page lost" data-tone="dark">
    <h1>There is no page here</h1>
    <p>The address may be mistyped. <Link to="/">Go to the home page</Link>.</p>
  </section>
)

/** Hides while you read down, returns when you scroll back up, and takes the colours of the section under it. */
function useHeader(path, ready) {
  const header = useRef(null)
  useEffect(() => {
    let last = scrollY
    const look = () => {
      const el = header.current
      const y = Math.max(0, scrollY)
      if (Math.abs(y - last) > 6 || y < 90) {
        el.dataset.away = y > last && y > 90
        last = y
      }
      el.dataset.top = y < 20
      const under = [...document.querySelectorAll('[data-tone]')].reverse().find((s) => {
        const r = s.getBoundingClientRect()
        return r.top <= 34 && r.bottom > 34
      })
      if (under) el.dataset.on = under.dataset.tone
    }
    look()
    addEventListener('scroll', look, { passive: true })
    return () => removeEventListener('scroll', look)
  }, [path, ready])
  return header
}

export default function App() {
  const path = usePath()
  const [ready, setReady] = useState(false)
  const cover = useRef(null)
  const header = useHeader(path, ready)
  const { Page, title } = PAGES[path] ?? { Page: Lost, title: 'Page not found' }

  useEffect(() => {
    const stop = startScroll()
    setReady(true)
    // Three sheets slide over the page while it changes underneath.
    setCover((change) => {
      if (calm()) return change()
      const sheets = cover.current.children
      if (gsap.isTweening(sheets)) return
      gsap
        .timeline()
        .set(cover.current, { visibility: 'visible' })
        .fromTo(sheets, { yPercent: 101 }, { yPercent: 0, duration: 0.5, stagger: 0.07, ease: 'power3.inOut' })
        .add(change)
        .to([...sheets].reverse(), { yPercent: -101, duration: 0.55, stagger: 0.07, ease: 'power3.inOut' }, '+=0.12')
        .set(cover.current, { visibility: 'hidden' })
    })
    return () => {
      setCover(null)
      stop()
    }
  }, [])
  useLayoutEffect(() => {
    document.title = title
  }, [title])
  useEffect(() => {
    if (!ready) return
    ScrollTrigger.refresh()
    place()
  }, [path, ready])

  return (
    <>
      <header className="top" ref={header}>
        <Link to="/" className="brand" aria-label={`${profile.name}, home`}><Logo /><span>{profile.name}</span></Link>
        <nav aria-label="Pages">
          {LINKS.map(([to, { label }]) => <Link key={to} to={to}>{label}</Link>)}
          <Link to="/#contact" className="top-write">Write to me</Link>
        </nav>
      </header>
      <main key={path}>{ready && <Page />}</main>
      <div className="cover" ref={cover} aria-hidden="true"><i /><i /><i /></div>
    </>
  )
}
