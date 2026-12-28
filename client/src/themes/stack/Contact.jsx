import { forwardRef, useEffect, useRef } from 'react'
import { profile } from '../../content'
import { CopyEmail, Field, useMessage } from '../../lib/message'
import { calm } from '../../lib/motion'
import * as draw from './gl/engrave'
import { links } from './parts'

const STEPS = ['Check every field', 'Limit: 5 an hour', 'Send the email']
const ratio = ({ slot }) => slot.offsetWidth / slot.offsetHeight
/** The two sheets behind the form. The sheet in front carries the form itself. */
export const contactSheets = (form) => () => ({
  api: () => draw.checks(ratio(form), STEPS),
  data: () => draw.inbox(ratio(form)),
})

/** The form stands on the front sheet of glass. `form` tells the stage where it is and how far it faces the reader. */
const Contact = forwardRef(function Contact({ stage, item, form, lost }, root) {
  const [state, submit] = useMessage()
  const { status, fields = {} } = state
  const started = useRef(0)
  const turning = useRef(0)

  /** Half turned, so all three sheets can be seen. A narrow screen has less room for that. */
  const rest = () => (calm() ? 0.9 : innerWidth >= 640 ? 0.32 : 0.8)
  const turn = (face, seconds = 0) => {
    clearTimeout(turning.current)
    turning.current = setTimeout(() => (form.face = calm() ? rest() : (face ?? rest())), seconds * 1000)
  }
  // Fields turn the sheet, the button does not: it would slip away from under the pointer.
  const write = (e) => /INPUT|TEXTAREA/.test(e.target.tagName) && status !== 'sending' && turn(1)
  // Another window in front also takes the focus away, but the field keeps it for later.
  const leave = (e) => e.currentTarget.contains(e.relatedTarget) || e.target === document.activeElement || (status !== 'sending' && turn(null, 0.7))
  // Pressing the glass between two fields should not turn it away.
  const press = () => form.face === 1 && turn(1)

  useEffect(() => {
    turn(null)
    return () => clearTimeout(turning.current)
  }, [])

  // Without 3D the form is an ordinary panel.
  useEffect(() => {
    if (!lost) return
    form.el.style.transform = form.el.style.willChange = ''
    delete form.el.dataset.glass
  }, [lost])

  // The sheets show what is happening to the message for real.
  useEffect(() => {
    if (status === 'idle') return
    const wrong = () => form.el.querySelector('[aria-invalid]')?.focus({ preventScroll: true })
    const s = stage.current
    if (!s || calm()) return wrong()
    const at = [0, -0.12]
    if (status === 'sending') {
      started.current = performance.now()
      turn(0)
      s.redraw(item, { api: draw.checks(ratio(form), STEPS), data: draw.inbox(ratio(form)) })
      s.touch(item, 0, at)
      s.travel(item, 0, 1, at)
      return
    }
    // The sheets need a moment to open and the light to reach the API, even when the answer comes sooner.
    const wait = Math.max(0, 900 - (performance.now() - started.current))
    const timers = [
      setTimeout(() => {
        s.touch(item, 1, at)
        const done = status === 'sent' ? 3 : Object.keys(fields).length ? 1 : 3
        s.redraw(item, { api: draw.checks(ratio(form), STEPS, { done, refused: status === 'failed' }) })
        s.travel(item, 1, status === 'sent' ? 2 : 0, at)
      }, wait),
      setTimeout(() => {
        s.touch(item, status === 'sent' ? 2 : 0, at)
        if (status === 'sent') {
          s.redraw(item, { data: draw.inbox(ratio(form), { arrived: true }) })
          turn(null, 3)
        } else {
          turn(1)
          wrong()
        }
      }, wait + 600),
    ]
    return () => timers.forEach(clearTimeout)
  }, [state])

  return (
    <section id="contact" ref={root} className="contact" data-tone="dark">
      <div className="contact-text">
        <h2 id="write">Write to me</h2>
        <p>The form goes through my API to my inbox, and I answer by email.</p>
      </div>
      <div className="slot" ref={(el) => (form.slot = el)}>
        <form ref={(el) => (form.el = el)} className="glass" aria-labelledby="write" onSubmit={submit} onFocus={write} onInput={write} onBlur={leave} onPointerDown={press}>
          <div className="pair">
            <Field label="Your name" name="name" autoComplete="name" maxLength={80} error={fields.name} />
            <Field label="Your email" name="email" type="email" autoComplete="email" maxLength={160} error={fields.email} />
          </div>
          <Field label="Message" name="message" area rows={4} maxLength={4000} error={fields.message} />
          <input className="sr" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <div className="send">
            <button className="button full" disabled={status === 'sending'}>{status === 'sending' ? 'Sending' : 'Send message'}</button>
            <p role="status">
              {status === 'sent' && 'Sent, thank you. I will write back by email.'}
              {status === 'failed' && <>{state.error} You can also write to <a href={`mailto:${profile.email}`}>{profile.email}</a>.</>}
            </p>
          </div>
        </form>
      </div>
      <footer className="foot">
        <CopyEmail />
        <p>{links.map(([name, href]) => <a key={name} href={href} target="_blank" rel="noreferrer">{name}</a>)}</p>
        <p>© {new Date().getFullYear()} {profile.name}, Kathmandu</p>
      </footer>
    </section>
  )
})
export default Contact
