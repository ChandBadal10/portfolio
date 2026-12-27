import { useEffect } from 'react'
import { startScroll } from '../../lib/motion'
import Code from './Code'
import Contact from './Contact'
import Experience from './Experience'
import Header from './Header'
import Hero from './Hero'
import Skills from './Skills'
import Work from './Work'

export default function App() {
  useEffect(() => startScroll(), [])

  return (
    <>
      <Header />
      <main>
        <Hero />
        <Work />
        <Experience />
        <Skills />
        <Code />
        <Contact />
      </main>
    </>
  )
}
