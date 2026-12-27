import { useRef } from 'react'
import { profile } from '../../content'
import { CopyEmail, Field, useMessage } from '../../lib/message'
import { calm, gsap, useGSAP } from '../../lib/motion'
import { reveal } from './reveal'

export default function Contact() {
  const root = useRef(null)
  const [state, submit] = useMessage()
  const { status, fields = {} } = state

  useGSAP(
    () => {
      reveal()
      if (calm()) return
      gsap.from('.contact-ground', {
        scaleX: 0.86,
        scaleY: 0.9,
        transformOrigin: '50% 100%',
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top 25%', scrub: true },
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="contact" className="contact">
      <span className="contact-ground" aria-hidden="true" />
      <div className="contact-grid">
        <div>
          <h2 data-lines>Write to me</h2>
          <p className="contact-lead" data-rise>About a role, a project or any of the code above. Nepali, English and Hindi all work.</p>
          <div data-rise>
            <CopyEmail />
            <p className="contact-links">
              <a className="link" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
              <a className="link" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
              {profile.cv && <a className="link" href={profile.cv} download>Download CV</a>}
            </p>
          </div>
        </div>
        <form onSubmit={submit} data-rise>
          <Field label="Your name" name="name" autoComplete="name" maxLength={80} error={fields.name} />
          <Field label="Your email" name="email" type="email" autoComplete="email" maxLength={160} error={fields.email} />
          <Field label="Message" name="message" area rows={5} maxLength={4000} error={fields.message} />
          <input className="sr" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <button className="button" disabled={status === 'sending'}>{status === 'sending' ? 'Sending' : 'Send message'}</button>
          <p role="status">
            {status === 'sent' && `Sent, thank you.${state.saved ? ` Your browser, my Express API and MongoDB took ${state.took} ms to save it.` : ''}`}
            {status === 'failed' && (
              <>
                {state.error} You can also write to <a href={`mailto:${profile.email}`}>{profile.email}</a>.
              </>
            )}
          </p>
        </form>
      </div>
      <footer>
        <p>{profile.name}, {profile.role.toLowerCase().replace('kathmandu', 'Kathmandu')}</p>
        <p>Built with MongoDB, Express, React and Node</p>
      </footer>
    </section>
  )
}
