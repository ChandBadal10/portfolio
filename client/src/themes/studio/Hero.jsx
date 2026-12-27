import { useState } from 'react'
import { profile } from '../../content'
import { calm, scrollTo } from '../../lib/motion'
import Name from './Name'

export default function Hero() {
  const [project, setProject] = useState(null)
  const [paused, setPaused] = useState(false)

  const go = (e) => {
    e.preventDefault()
    scrollTo(e.currentTarget.getAttribute('href'))
  }

  return (
    <section id="top" className="hero">
      <Name onShow={setProject} paused={paused} />
      <div className="hero-foot">
        <p className="hero-lead">{profile.intro}</p>
        <p className="hero-links">
          <a className="button" href="#work" onClick={go}>See the work</a>
          <a className="link" href="#contact" onClick={go}>Write to me</a>
        </p>
        <div className="hero-now">
          {project && (
            <p key={project.id}>
              <b>{project.name}</b>
              {project.line}
            </p>
          )}
          {!calm() && (
            <button type="button" className="link" onClick={() => setPaused(!paused)}>
              {paused ? 'Play' : 'Pause'}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
