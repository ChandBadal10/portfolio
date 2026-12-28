import { useEffect, useLayoutEffect, useState } from 'react'
import { profile } from '../../content'
import { ScrollTrigger, startScroll } from '../../lib/motion'
import { Icon, Logo } from './icons'
import { useMode } from './mode'
import Code from './pages/Code'
import Home from './pages/Home'
import Resume from './pages/Resume'
import Works from './pages/Works'
import { Socials } from './parts'
import { Link, place, usePath } from '../../lib/route'

const PAGES = {
  '/': { Page: Home, title: `${profile.name}, ${profile.role.replace('Full', 'full')}` },
  '/works': { Page: Works, title: `Works by ${profile.name}`, label: 'Works', icon: 'works' },
  '/resume': { Page: Resume, title: `Resume of ${profile.name}`, label: 'Resume', icon: 'resume' },
  '/code': { Page: Code, title: `Code by ${profile.name}`, label: 'Code', icon: 'code' },
}
const LINKS = Object.entries(PAGES).filter(([, p]) => p.label)

const Lost = () => (
  <section className="lost">
    <h1>There is no page here</h1>
    <p>The address may be mistyped. <Link to="/">Go to the home page</Link>.</p>
  </section>
)

export default function App() {
  const path = usePath()
  const [mode, toggle] = useMode()
  const [ready, setReady] = useState(false)
  const { Page, title } = PAGES[path] ?? { Page: Lost, title: 'Page not found' }

  useEffect(() => {
    const stop = startScroll()
    setReady(true)
    return stop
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
      <div className="sheet">
        <header className="top">
          <Link to="/" className="brand" aria-label={`${profile.name}, home`}><Logo /></Link>
          <a className="top-mail" href={`mailto:${profile.email}`}><Icon name="mail" />{profile.email}</a>
          <button type="button" className="mode" onClick={toggle} aria-label={mode === 'dark' ? 'Use light colours' : 'Use dark colours'}>
            <Icon name={mode === 'dark' ? 'sun' : 'moon'} />
          </button>
          <nav aria-label="Pages">
            {LINKS.map(([to, { label, icon }]) => <Link key={to} to={to}><Icon name={icon} />{label}</Link>)}
          </nav>
        </header>
        <div className="middle">
          <aside className="rail" aria-label="Find me elsewhere"><div><Socials /></div></aside>
          <main key={path}><Page /></main>
        </div>
      </div>
      <footer className="foot">
        <div>
          <Link to="/" className="brand" aria-label={`${profile.name}, home`}><Logo /></Link>
          <nav aria-label="Pages, again">{LINKS.map(([to, { label }]) => <Link key={to} to={to}>{label}</Link>)}</nav>
          <p>© {new Date().getFullYear()} {profile.name}. Built with MongoDB, Express, React and Node.</p>
        </div>
        <span className="bars" aria-hidden="true"><i /><i /><i /><i /></span>
      </footer>
    </>
  )
}
