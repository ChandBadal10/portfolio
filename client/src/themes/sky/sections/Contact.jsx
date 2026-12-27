import { useEffect, useRef, useState } from 'react'
import { profile } from '../../../content'
import { get, post } from '../../../lib/api'
import { calm, gsap, useGSAP } from '../../../lib/motion'
import { moonTonight } from '../lib/moon'
import { sky } from '../lib/sky'
import Rooftops from '../scenes/Rooftops'

const SAVED = 'my-lamp'
const readSaved = () => {
  try {
    return JSON.parse(localStorage.getItem(SAVED))
  } catch {
    return null
  }
}

const Trap = () => (
  <input className="sr" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
)

function Field({ label, name, error, area, ...props }) {
  const Tag = area ? 'textarea' : 'input'
  return (
    <p className="field">
      <label htmlFor={`f-${name}`}>{label}</label>
      <Tag id={`f-${name}`} name={name} required aria-invalid={error ? 'true' : undefined} aria-describedby={error ? `e-${name}` : undefined} {...props} />
      {error && <span id={`e-${name}`} className="field-error">{error}</span>}
    </p>
  )
}

function MessageForm() {
  const [state, setState] = useState({ status: 'idle' })
  const { status, fields = {} } = state

  const submit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    setState({ status: 'sending' })
    try {
      await post('/messages', Object.fromEntries(new FormData(form)))
      form.reset()
      setState({ status: 'sent' })
    } catch (err) {
      setState({ status: 'failed', error: err.message, fields: err.fields })
    }
  }

  return (
    <form className="message" onSubmit={submit}>
      <Field label="Your name" name="name" autoComplete="name" maxLength={80} error={fields.name} />
      <Field label="Your email" name="email" type="email" autoComplete="email" maxLength={160} error={fields.email} />
      <Field label="Message" name="message" area rows={4} maxLength={4000} error={fields.message} />
      <Trap />
      <div className="message-end">
        <button className="button" disabled={status === 'sending'}>{status === 'sending' ? 'Sending' : 'Send message'}</button>
        <p role="status">
          {status === 'sent' && 'Sent. Thank you, I will write back.'}
          {status === 'failed' && (
            <>
              {state.error} You can also write to <a href={`mailto:${profile.email}`}>{profile.email}</a>.
            </>
          )}
        </p>
      </div>
    </form>
  )
}

const Diyo = ({ name, mine }) => (
  <li className={mine ? 'diyo mine' : 'diyo'}>
    <svg viewBox="0 0 64 70" aria-hidden="true">
      <circle cx="32" cy="28" r="27" className="diyo-glow" />
      <path className="flame" d="M32 6q12 16 8 26-3 8-8 8t-8-8q-3-10 8-26z" fill="#ffb02e" />
      <path className="flame" d="M32 20q6 9 4 14-1 5-4 5t-4-5q-2-5 4-14z" fill="#fff3c4" />
      <path d="M4 40q28 9 56 0-3 24-28 24T4 40z" fill="#b5522b" />
      <path d="M4 40q28-9 56 0-28 9-56 0z" fill="#7c3218" />
      <path d="M60 40q-3 24-28 24 18-6 20-21z" fill="#8f3d1f" />
    </svg>
    <span>{name}</span>
  </li>
)

function Lamps({ moon }) {
  const [lamps, setLamps] = useState([])
  const [mine, setMine] = useState(readSaved)
  const [state, setState] = useState({ status: 'idle' })

  useEffect(() => {
    get('/lamps').then(setLamps).catch(() => {})
  }, [])

  const light = async (e) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setState({ status: 'sending' })
    try {
      const lamp = await post('/lamps', Object.fromEntries(form))
      const saved = { id: lamp.id, name: String(form.get('name')).trim() }
      try {
        localStorage.setItem(SAVED, JSON.stringify(saved))
      } catch {
        // Private windows can refuse storage. The lamp still burns until the page is closed.
      }
      setMine(saved)
      setState({ status: 'lit' })
    } catch (err) {
      setState({ status: 'failed', error: err.fields?.name ?? err.message })
    }
  }

  const others = lamps.filter((l) => l.id !== mine?.id)

  return (
    <div className="lamps">
      <div className="lamps-head">
        <h3>Light a lamp before you go</h3>
        <p>
          On the nights of Tihar, every roof in Kathmandu has a row of these. The moon above is tonight's: {moon.name.toLowerCase()},{' '}
          {moon.lit}% lit.
          {mine && ' Yours is burning. Everyone else will see it once I have checked the name.'}
        </p>
        {!mine && (
          <form onSubmit={light}>
            <label className="sr" htmlFor="lamp-name">Name for your lamp</label>
            <input id="lamp-name" name="name" placeholder="Your name" required maxLength={24} autoComplete="given-name" />
            <Trap />
            <button className="button" disabled={state.status === 'sending'}>Light it</button>
          </form>
        )}
        <p role="status" className="field-error">{state.status === 'failed' && state.error}</p>
      </div>
      <ul className="ledge" aria-label="Lamps lit by visitors">
        {mine && <Diyo name={mine.name} mine />}
        {others.map((l) => <Diyo key={l.id} name={l.name} />)}
      </ul>
    </div>
  )
}

export default function Contact() {
  const root = useRef(null)
  const [moon] = useState(moonTonight)

  useEffect(() => {
    sky.tonight = moon.age
  }, [moon])

  useGSAP(
    () => {
      if (calm()) return
      gsap.from('.contact-main > *', {
        y: 50,
        autoAlpha: 0,
        duration: 1,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.contact-main', start: 'top 78%' },
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="contact" className="contact" data-sky="dusk">
      <div className="contact-main">
        <h2>Write to me</h2>
        <p className="contact-lead">About a project, a role, or one of the repos up there. I read everything, in Nepali, English or Hindi.</p>
        <MessageForm />
        <p className="contact-links">
          <a className="plain" href={`mailto:${profile.email}`}>Email</a>
          <a className="plain" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
          <a className="plain" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          {profile.cv && <a className="plain" href={profile.cv} download>CV</a>}
        </p>
      </div>
      <footer className="roof">
        <Rooftops />
        <Lamps moon={moon} />
      </footer>
    </section>
  )
}
