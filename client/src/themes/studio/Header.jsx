import { profile } from '../../content'
import { scrollTo } from '../../lib/motion'

const LINKS = [
  ['#work', 'Work'],
  ['#experience', 'Experience'],
  ['#skills', 'Skills'],
  ['#contact', 'Contact'],
]

export default function Header() {
  const go = (e) => {
    e.preventDefault()
    const target = e.currentTarget.getAttribute('href')
    history.replaceState(null, '', target)
    scrollTo(target)
  }
  return (
    <header className="bar">
      <a className="bar-role" href="#top" onClick={go}>
        {profile.role.replace(' in ', ', ')}
      </a>
      <nav aria-label="Sections">
        {LINKS.map(([href, label]) => (
          <a key={href} href={href} onClick={go}>
            {label}
          </a>
        ))}
      </nav>
    </header>
  )
}
