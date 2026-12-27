import { scrollTo } from '../../../lib/motion'

const LINKS = [
  ['#work', 'Work'],
  ['#range', 'Code'],
  ['#kites', 'Tools'],
  ['#trail', 'Path'],
  ['#contact', 'Contact'],
]

export default function Nav() {
  const go = (e) => {
    e.preventDefault()
    const target = e.currentTarget.getAttribute('href')
    history.replaceState(null, '', target)
    scrollTo(target)
  }

  return (
    <nav className="nav" aria-label="Sections">
      <a className="nav-home" href="#top" onClick={go} aria-label="Back to the top">
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <rect width="64" height="64" fill="#16268f" />
          <circle cx="38" cy="25" r="14" fill="#fff6de" />
          <path d="M14 48a9 9 0 0 1 2-17.700 12 12 0 0 1 21-1 10 10 0 0 1 12 8 6 6 0 0 1 0 10.700z" fill="#fff" />
        </svg>
      </a>
      {LINKS.map(([href, label]) => (
        <a key={href} href={href} onClick={go}>
          {label}
        </a>
      ))}
    </nav>
  )
}
