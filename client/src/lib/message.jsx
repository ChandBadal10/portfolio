import { useState } from 'react'
import { profile } from '../content'
import { post } from './api'

/** State and submit handler for the contact form: idle, sending, sent (with the time it took) or failed. */
export function useMessage() {
  const [state, setState] = useState({ status: 'idle' })
  const send = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    setState({ status: 'sending' })
    const started = performance.now()
    try {
      const { saved } = await post('/messages', Object.fromEntries(new FormData(form)))
      form.reset()
      setState({ status: 'sent', saved, took: Math.round(performance.now() - started) })
    } catch (err) {
      setState({ status: 'failed', error: err.message, fields: err.fields })
    }
  }
  return [state, send]
}

/** Labelled input with its error underneath. */
export function Field({ label, name, error, area, ...props }) {
  const Tag = area ? 'textarea' : 'input'
  return (
    <p className="field">
      <label htmlFor={`f-${name}`}>{label}</label>
      <Tag id={`f-${name}`} name={name} required aria-invalid={error ? 'true' : undefined} aria-describedby={error ? `e-${name}` : undefined} {...props} />
      {error && <span id={`e-${name}`} className="field-error">{error}</span>}
    </p>
  )
}

export function CopyEmail() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      location.href = `mailto:${profile.email}`
    }
  }
  return (
    <p className="mail">
      <a href={`mailto:${profile.email}`}>{profile.email}</a>
      <button type="button" className="link" onClick={copy} aria-live="polite">{copied ? 'Copied' : 'Copy'}</button>
    </p>
  )
}
