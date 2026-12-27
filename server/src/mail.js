import nodemailer from 'nodemailer'

let transport

/** Emails a contact message to you. Resolves to false when email is not set up, and rejects when sending fails. */
export async function notify({ name, email, message }) {
  const { SMTP_HOST, SMTP_PORT = '587', SMTP_USER, SMTP_PASS, SENDER_EMAIL, ADMIN_NOTIFICATION_EMAIL } = process.env
  if (!SMTP_HOST || !SMTP_USER || !SENDER_EMAIL || !ADMIN_NOTIFICATION_EMAIL) return false

  transport ??= nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: Number(SMTP_PORT) === 465,
    requireTLS: Number(SMTP_PORT) === 587,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10_000,
  })
  await transport.sendMail({
    from: { name: 'Portfolio', address: SENDER_EMAIL },
    to: ADMIN_NOTIFICATION_EMAIL,
    replyTo: { name, address: email },
    subject: `Portfolio message from ${name}`,
    text: `${message}\n\nFrom ${name} <${email}>. Reply to this email to answer.`,
  })
  return true
}
