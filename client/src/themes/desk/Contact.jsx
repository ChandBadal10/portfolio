import { profile } from '../../content'
import { CopyEmail, Field, useMessage } from '../../lib/message'
import { useGSAP } from '../../lib/motion'
import { arrive, Socials } from './parts'

export default function Contact() {
  const [state, submit] = useMessage()
  const { status, fields = {} } = state
  useGSAP(() => arrive('.contact > *'))

  return (
    <section id="contact" className="contact">
      <div className="contact-text">
        <h2>Keep in touch</h2>
        <p>Kathmandu, Nepal</p>
        <CopyEmail />
        <div className="contact-icons"><Socials /></div>
      </div>
      <form onSubmit={submit}>
        <div className="pair-fields">
          <Field label="Your name" name="name" autoComplete="name" maxLength={80} error={fields.name} />
          <Field label="Your email" name="email" type="email" autoComplete="email" maxLength={160} error={fields.email} />
        </div>
        <Field label="Message" name="message" area rows={4} maxLength={4000} error={fields.message} />
        <input className="sr" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <button className="send" disabled={status === 'sending'}>{status === 'sending' ? 'Sending' : 'Send message'}</button>
        <p role="status">
          {status === 'sent' && 'Sent, thank you. I will write back by email.'}
          {status === 'failed' && <>{state.error} You can also write to <a href={`mailto:${profile.email}`}>{profile.email}</a>.</>}
        </p>
      </form>
    </section>
  )
}
