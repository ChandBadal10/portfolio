import { useRef } from 'react'
import { internship, timeline } from '../../content'
import { calm, gsap, useGSAP } from '../../lib/motion'
import { reveal } from './reveal'

const months = (ym) => {
  const [y, m] = ym.split('-').map(Number)
  return y * 12 + m - 1
}
const label = (ym) => new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${ym}-01T00:00Z`))

const FIRST = Math.floor(Math.min(...timeline.map((t) => months(t.start))) / 12)
const LAST = Math.max(new Date().getFullYear(), ...timeline.map((t) => Math.floor(months(t.end || t.start) / 12)))
const YEARS = Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i)
const SPAN = YEARS.length * 12
const at = (month) => ((month - FIRST * 12) / SPAN) * 100

export default function Experience() {
  const root = useRef(null)

  useGSAP(
    () => {
      reveal()
      if (calm()) return
      gsap.utils.toArray('.span').forEach((el, i) =>
        gsap.from(el, { scaleX: 0, transformOrigin: '0 50%', duration: 1.4, delay: i * 0.08, ease: 'expo.out', scrollTrigger: { trigger: '.chart', start: 'top 72%' } }),
      )
    },
    { scope: root },
  )

  return (
    <section ref={root} id="experience" className="experience dark">
      <div className="section-head">
        <h2 data-lines>Experience</h2>
        <p data-rise>Studying, building and working, often at the same time.</p>
      </div>
      <div className="chart" style={{ '--years': YEARS.length }}>
        <div className="chart-years" aria-hidden="true">
          {YEARS.map((y) => <span key={y}>{y}</span>)}
        </div>
        <ol>
          {timeline.map((t) => {
            const from = at(months(t.start))
            const to = t.end ? at(months(t.end) + 1) : 100
            return (
              <li key={t.what}>
                <div className="chart-what">
                  <h3>{t.what}</h3>
                  <p>{t.where}</p>
                  <p>{t.end ? `${label(t.start)} to ${label(t.end)}` : `From ${label(t.start)}`}</p>
                </div>
                <div className="chart-row">
                  <span className={`span${t.kind === 'work' ? ' job' : ''}${t.end ? '' : ' open'}`} style={{ left: `${from}%`, width: `${to - from}%` }} />
                </div>
              </li>
            )
          })}
        </ol>
      </div>
      <p className="experience-note" data-lines>{internship}</p>
    </section>
  )
}
