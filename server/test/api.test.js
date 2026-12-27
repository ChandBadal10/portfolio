// Runs against its own database on your local MongoDB and drops it afterwards.
import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import mongoose from 'mongoose'
import { createApp } from '../src/app.js'
import { Cache, Hit, Lamp, Message } from '../src/models.js'

const URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/badal_portfolio_test'
const realFetch = globalThis.fetch
let server
let base

const post = (path, body) =>
  realFetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })

before(async () => {
  await mongoose.connect(URI, { serverSelectionTimeoutMS: 5000 })
  server = createApp({ messageLimit: 100, lampLimit: 3 }).listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  base = `http://127.0.0.1:${server.address().port}/api`
})

beforeEach(() => Promise.all([Message.deleteMany(), Lamp.deleteMany(), Cache.deleteMany(), Hit.deleteMany()]))

after(async () => {
  globalThis.fetch = realFetch
  await mongoose.connection.dropDatabase()
  await mongoose.disconnect()
  server.close()
})

test('saves a valid message', async () => {
  const res = await post('/messages', { name: ' Asha ', email: 'Asha@Example.com', message: 'Hello' })
  assert.equal(res.status, 201)
  const [saved] = await Message.find().lean()
  assert.equal(saved.name, 'Asha')
  assert.equal(saved.email, 'asha@example.com')
  assert.deepEqual(await res.json(), { ok: true, saved: true })
})

test('explains which message fields are wrong', async () => {
  const res = await post('/messages', { name: '', email: 'nope', message: { $gt: '' } })
  assert.equal(res.status, 400)
  assert.deepEqual(Object.keys((await res.json()).fields).sort(), ['email', 'message', 'name'])
  assert.equal(await Message.countDocuments(), 0)
})

test('counts only messages that were accepted towards the hourly limit', async () => {
  const strict = createApp({ messageLimit: 1 }).listen(0)
  await new Promise((resolve) => strict.once('listening', resolve))
  const send = (body) =>
    realFetch(`http://127.0.0.1:${strict.address().port}/api/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).then((res) => res.status)
  const good = { name: 'Asha', email: 'asha@example.com', message: 'Hello' }
  try {
    assert.equal(await send({ ...good, email: 'asha@' }), 400)
    assert.equal(await send(good), 201)
    assert.equal(await send(good), 429)
  } finally {
    strict.close()
  }
})

test('rejects broken JSON and an empty body without a crash', async () => {
  assert.equal((await post('/messages', '{oops')).status, 400)
  assert.equal((await realFetch(`${base}/messages`, { method: 'POST' })).status, 400)
})

test('drops messages from bots that fill the hidden field', async () => {
  const res = await post('/messages', { name: 'Bot', email: 'b@b.co', message: 'x', website: 'http://spam' })
  assert.equal(res.status, 201)
  assert.equal(await Message.countDocuments(), 0)
})

test('hides a lamp until it is approved, then limits how many one visitor lights', async () => {
  const lamp = await (await post('/lamps', { name: 'Asha' })).json()
  assert.deepEqual(await (await realFetch(`${base}/lamps`)).json(), [])
  await Lamp.updateOne({ _id: lamp.id }, { approved: true })
  assert.deepEqual(await (await realFetch(`${base}/lamps`)).json(), [{ id: lamp.id, name: 'Asha' }])

  // Trying to approve your own lamp has no effect.
  await post('/lamps', { name: 'Sly', approved: true })
  assert.equal(await Lamp.countDocuments({ approved: true }), 1)
  assert.equal((await post('/lamps', { name: 'x'.repeat(25) })).status, 400)
  assert.equal((await post('/lamps', { name: 'Third' })).status, 201)
  assert.equal((await post('/lamps', { name: 'Fourth' })).status, 429)
})

test('fetches repos once, then only re-measures the ones that changed', async () => {
  const calls = []
  let pushed = '2026-01-01T00:00:00Z'
  const repo = (name, pushed_at, fork = false) => ({
    name, full_name: `me/${name}`, fork, pushed_at, created_at: pushed_at,
    html_url: `https://github.com/me/${name}`, language: 'JavaScript', description: null,
  })
  globalThis.fetch = async (url) => {
    calls.push(String(url))
    if (String(url).endsWith('/languages')) return Response.json({ JavaScript: 900, CSS: 100 })
    return Response.json([repo('a', '2026-01-01T00:00:00Z'), repo('b', pushed), repo('forked', pushed, true)])
  }

  const first = await (await realFetch(`${base}/repos`)).json()
  assert.deepEqual(first.map((r) => [r.name, r.bytes]), [['a', 1000], ['b', 1000]])
  assert.equal(calls.length, 3)

  await realFetch(`${base}/repos`)
  assert.equal(calls.length, 3, 'a fresh cache makes no requests')

  pushed = '2026-02-02T00:00:00Z'
  await Cache.collection.updateOne({ _id: 'repos' }, { $set: { updatedAt: new Date(0) } })
  await realFetch(`${base}/repos`)
  await new Promise((r) => setTimeout(r, 300))
  assert.equal(calls.length, 5, 'one list request and one for the changed repo')
})

test('shares the hourly limit between copies of the API', async () => {
  const copies = await Promise.all([1, 2].map(async () => {
    const copy = createApp({ messageLimit: 1 }).listen(0)
    await new Promise((resolve) => copy.once('listening', resolve))
    return copy
  }))
  const send = (copy) =>
    realFetch(`http://127.0.0.1:${copy.address().port}/api/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Asha', email: 'asha@example.com', message: 'Hello' }),
    }).then((res) => res.status)
  try {
    assert.deepEqual([await send(copies[0]), await send(copies[1])], [201, 429])
  } finally {
    copies.forEach((copy) => copy.close())
  }
})

test('unknown API paths answer with JSON', async () => {
  const res = await realFetch(`${base}/nope`)
  assert.equal(res.status, 404)
  assert.equal((await res.json()).error, 'Not found')
})
