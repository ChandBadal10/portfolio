import { useEffect, useRef } from 'react'
import { startScroll } from '../../lib/motion'
import { startSky } from './lib/sky'
import About from './sections/About'
import Contact from './sections/Contact'
import Hero from './sections/Hero'
import Kites from './sections/Kites'
import Nav from './sections/Nav'
import Range from './sections/Range'
import Trail from './sections/Trail'
import Work from './sections/Work'

export default function App() {
  const back = useRef(null)
  const front = useRef(null)

  useEffect(() => startSky(back.current, front.current), [])
  useEffect(() => startScroll(), [])

  return (
    <>
      <canvas ref={back} className="sky" aria-hidden="true" />
      <Nav />
      <main>
        <Hero frontRef={front} />
        <About />
        <Work />
        <Range />
        <Kites />
        <Trail />
        <Contact />
      </main>
    </>
  )
}
