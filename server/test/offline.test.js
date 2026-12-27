// The API without a database, as on a first deploy. A small local mail server stands in for the real one.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'node:net'

const inbox = []
let refuse = false
let smtp
let server
let base

const mailServer = () =>
  createServer((socket) => {
    let body = null
    const say = (line) => socket.write(`${line}\r\n`)
    say('220 test')
    let rest = ''
    socket.on('error', () => {})
    socket.on('data', (chunk) => {
      const lines = (rest + chunk).split('\r\n')
      rest = lines.pop()
      for (const line of lines) {
        if (body) {
          if (line !== '.') body.push(line)
          else { inbox.push(body.join('\n')); body = null; say('250 ok') }
        } else if (line.startsWith('EHLO')) say('250-test\r\n250 AUTH PLAIN')
        else if (line.startsWith('AUTH')) say(refuse ? '535 no' : '235 ok')
        else if (line === 'DATA') { body = []; say('354 go') }
        else if (line === 'QUIT') { say('221 bye'); socket.end() }
        else say('250 ok')
      }
    })
  })

const post = (body) =>
  fetch(`${base}/messages`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
const good = { name: 'Asha', email: 'asha@example.com', message: 'Hello from the test' }

before(async () => {
  smtp = mailServer().listen(0, '127.0.0.1')
  await new Promise((resolve) => smtp.once('listening', resolve))
  Object.assign(process.env, {
    SMTP_HOST: '127.0.0.1', SMTP_PORT: String(smtp.address().port), SMTP_USER: 'u', SMTP_PASS: 'p',
    SENDER_EMAIL: 'site@example.com', ADMIN_NOTIFICATION_EMAIL: 'me@example.com',
  })
  const { createApp } = await import('../src/app.js')
  server = createApp({ messageLimit: 3 }).listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  base = `http://127.0.0.1:${server.address().port}/api`
})

after(() => {
  server.close()
  smtp.close()
})

test('emails the message when it cannot be saved', async () => {
  const res = await post(good)
  assert.equal(res.status, 201)
  assert.deepEqual(await res.json(), { ok: true, saved: false })
  assert.equal(inbox.length, 1)
  assert.match(inbox[0], /From: Portfolio <site@example\.com>/)
  assert.match(inbox[0], /Reply-To: Asha <asha@example\.com>/)
  assert.match(inbox[0], /Hello from the test/)
})

test('still checks the form', async () => {
  const res = await post({ ...good, email: 'nope' })
  assert.equal(res.status, 400)
  assert.deepEqual(Object.keys((await res.json()).fields), ['email'])
  assert.equal(inbox.length, 1)
})

test('says so when the message reached nobody', async () => {
  refuse = true
  const res = await post(good)
  refuse = false
  assert.equal(res.status, 503)
  assert.match((await res.json()).error, /could not be sent/)
})

test('answers at once for the parts that need a database', async () => {
  assert.equal((await fetch(`${base}/lamps`)).status, 503)
  assert.equal((await fetch(`${base}/nope`)).status, 404)
  assert.deepEqual(await (await fetch(`${base}/health`)).json(), { ok: true, database: false })
})

test('serves the repo list from memory', async () => {
  const realFetch = globalThis.fetch
  let calls = 0
  globalThis.fetch = async (url, options) => {
    if (!String(url).startsWith('https://api.github.com')) return realFetch(url, options)
    calls += 1
    return Response.json([{ name: 'a', fork: false, full_name: 'me/a', pushed_at: '2026-01-01T00:00:00Z', created_at: '2026-01-01T00:00:00Z', html_url: 'https://github.com/me/a', language: 'CSS', description: null }].slice(0, String(url).endsWith('languages') ? 0 : 1))
  }
  try {
    for (let i = 0; i < 2; i += 1) assert.equal((await (await realFetch(`${base}/repos`)).json())[0].name, 'a')
    assert.equal(calls, 2)
  } finally {
    globalThis.fetch = realFetch
  }
})
