import { useRef } from 'react'
import { STEPS } from '../../data/mero-event'
import { calm, gsap, useGSAP } from '../../lib/motion'

export default function DataModel() {
  const root = useRef(null)

  useGSAP(
    () => {
      if (calm()) return
      const wide = matchMedia('(min-width: 1000px)').matches
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: root.current, start: 'top 80%', end: wide ? 'top 25%' : 'bottom 70%', scrub: 0.5 },
      })
      gsap.utils.toArray('.model').forEach((el, i) => {
        timeline.from(el, { opacity: 0.18, duration: 0.5 }, i)
        const line = el.querySelector('.model-line')
        if (line) timeline.from(line, { [wide ? 'scaleX' : 'scaleY']: 0, duration: 0.6 }, i + 0.45)
      })
    },
    { scope: root },
  )

  return (
    <ol ref={root} className="models" aria-label="How the data fits together">
      {STEPS.map((s) => (
        <li key={s.model} className="model">
          <h4>{s.model}</h4>
          <ul className="model-fields">{s.fields.map((f) => <li key={f}>{f}</li>)}</ul>
          {s.states && <ul className="model-states">{s.states.map((x) => <li key={x}>{x}</li>)}</ul>}
          {s.link && (
            <>
              <span className="model-line" aria-hidden="true" />
              <span className="model-link">{s.link}</span>
            </>
          )}
        </li>
      ))}
    </ol>
  )
}
