import { forwardRef, useEffect, useRef } from 'react'
import { profile } from '../../content'
import { CopyEmail, Field, useMessage } from '../../lib/message'
import { calm } from '../../lib/motion'
import * as draw from './gl/engrave'
import { links } from './parts'

const STEPS = ['Check every field', 'Five an hour at most', 'Send the email']
export const contactSheets = () => ({
  screen: draw.letter,
  api: () => draw.checks('/messages', STEPS),
  data: () => draw.inbox(),
})

const Contact = forwardRef(function Contact({ stage, item }, root) {
  const [state, submit] = useMessage()
  const { status, fields = {} } = state
  const started = useRef(0)

  // The sheets show what is happening to the message for real.
  useEffect(() => {
    const s = stage.current
    if (!s || calm() || status === 'idle') return
    const at = [0, -0.12]
    if (status === 'sending') {
      started.current = performance.now()
      s.redraw(item, { api: draw.checks('/messages', STEPS), data: draw.inbox() })
      s.touch(item, 0, at)
      s.travel(item, 0, 1, at)
      return
    }
    // The light needs 0.6 seconds to reach the API, even when the answer comes sooner.
    const wait = Math.max(0, 650 - (performance.now() - started.current))
    const later = setTimeout(() => {
      s.touch(item, 1, at)
      const done = status === 'sent' ? 3 : Object.keys(fields).length ? 1 : 3
      s.redraw(item, { api: draw.checks('/messages', STEPS, { done, refused: status === 'failed' }) })
      s.travel(item, 1, status === 'sent' ? 2 : 0, at)
      setTimeout(() => {
        s.touch(item, status === 'sent' ? 2 : 0, at)
        if (status === 'sent') s.redraw(item, { data: draw.inbox({ arrived: true }) })
      }, 600)
    }, wait)
    return () => clearTimeout(later)
  }, [status])

  return (
    <section id="contact" ref={root} className="contact" data-tone="dark">
      <div className="contact-in">
        <h2>Write to me</h2>
        <p>Your message takes the same trip: this form, my API, then my inbox. I answer by email.</p>
        <form onSubmit={submit}>
          <div className="pair">
            <Field label="Your name" name="name" autoComplete="name" maxLength={80} error={fields.name} />
            <Field label="Your email" name="email" type="email" autoComplete="email" maxLength={160} error={fields.email} />
          </div>
          <Field label="Message" name="message" area rows={4} maxLength={4000} error={fields.message} />
          <input className="sr" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <button className="button full" disabled={status === 'sending'}>{status === 'sending' ? 'Sending' : 'Send message'}</button>
          <p role="status">
            {status === 'sent' && 'Sent, thank you. I will write back by email.'}
            {status === 'failed' && <>{state.error} You can also write to <a href={`mailto:${profile.email}`}>{profile.email}</a>.</>}
          </p>
        </form>
        <footer className="foot">
          <CopyEmail />
          <p>{links.map(([name, href]) => <a key={name} href={href} target="_blank" rel="noreferrer">{name}</a>)}</p>
          <p>© {new Date().getFullYear()} {profile.name}, Kathmandu</p>
        </footer>
      </div>
    </section>
  )
})
export default Contact
