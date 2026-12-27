import { waitUntil } from '@vercel/functions'
import { existsSync } from 'node:fs'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import helmet from 'helmet'
import mongoose from 'mongoose'
import { connected } from './db.js'
import { getRepos } from './github.js'
import { HitStore } from './hits.js'
import { notify } from './mail.js'
import { Lamp, Message } from './models.js'

const limit = (name, max) =>
  rateLimit({
    store: new HitStore(name),
    passOnStoreError: true,
    windowMs: 60 * 60 * 1000,
    limit: max,
    skipFailedRequests: true, // a typo in the form should not use up a visitor's messages
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'That is a lot in one hour. Please try again later.' },
  })

/** `site` is the folder of the built client. Leave it out where something else serves it, as Vercel does. */
export function createApp({ site, messageLimit = 5, lampLimit = 5 } = {}) {
  const app = express()
  app.set('trust proxy', Number(process.env.TRUST_PROXY ?? (process.env.VERCEL ? 1 : 0)) || false)
  app.use(helmet({ contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } } }))

  const api = express.Router()
  api.use(express.json({ limit: '20kb' }))

  const origin = process.env.CLIENT_ORIGIN
  if (origin) {
    api.use((req, res, next) => {
      res.set({
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Headers': 'Content-Type',
        'Cross-Origin-Resource-Policy': 'cross-origin',
        Vary: 'Origin',
      })
      if (req.method === 'OPTIONS') return res.sendStatus(204)
      next()
    })
  }

  api.get('/health', (req, res) => {
    res.json({ ok: true, database: connected() })
  })

  api.get('/repos', async (req, res) => {
    try {
      res.set('Cache-Control', 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400').json(await getRepos())
    } catch (err) {
      console.warn('No repo data:', err.message)
      res.status(502).set('Cache-Control', 'no-store').json({ error: 'GitHub is not reachable right now.' })
    }
  })

  // `website` is hidden from people. Only bots fill it in, and they are told it worked.
  const trap = (req, res, next) => (req.body?.website ? res.status(201).json({ ok: true }) : next())

  api.post('/messages', limit('messages', messageLimit), trap, async (req, res) => {
    const { name, email, message } = req.body ?? {}
    const entry = new Message({ name, email, message })
    await entry.validate()

    const report = (what) => (err) => {
      console.error(what, err.message)
      return false
    }
    const saved = connected() && (await entry.save().then(() => true, report('Could not save a message:')))
    const mail = notify(entry).catch(report('Could not email a message:'))
    // A saved message is safe, so the visitor does not wait for the email. Otherwise the email is the only copy.
    if (saved) waitUntil(mail)
    else if (!(await mail)) return res.status(503).json({ error: 'The message could not be sent. Please email me instead.' })
    res.status(201).json({ ok: true, saved })
  })

  // Lamps need the database. Answer at once when it is down, instead of leaving the visitor waiting.
  api.use('/lamps', (req, res, next) => {
    if (connected()) return next()
    res.status(503).json({ error: 'The database is not reachable right now.' })
  })

  api.get('/lamps', async (req, res) => {
    const lamps = await Lamp.find({ approved: true }).sort({ createdAt: -1 }).limit(40).select('name').lean()
    res.json(lamps.map((l) => ({ id: l._id, name: l.name })))
  })

  api.post('/lamps', limit('lamps', lampLimit), trap, async (req, res) => {
    const lamp = await Lamp.create({ name: req.body?.name })
    res.status(201).json({ id: lamp._id, name: lamp.name })
  })

  api.use((req, res) => res.status(404).json({ error: 'Not found' }))
  app.use('/api', api)

  if (site && existsSync(site)) {
    app.use('/assets', express.static(`${site}/assets`, { immutable: true, maxAge: '1y' }))
    app.use(express.static(site))
    // Pages the browser draws itself. Anything else gets the same shell, which says the page does not exist.
    app.get(['/works', '/resume', '/code'], (req, res) => res.sendFile('index.html', { root: site }))
    app.use((req, res) => res.status(404).sendFile('404.html', { root: site }))
  }

  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err)
    if (err instanceof mongoose.Error.ValidationError) {
      const fields = Object.fromEntries(
        Object.entries(err.errors).map(([key, e]) => [key, e.name === 'CastError' ? 'This has to be text.' : e.message]),
      )
      return res.status(400).json({ error: 'Please check the form.', fields })
    }
    const status = err.status ?? 500
    if (status >= 500) console.error(err)
    res.status(status).json({ error: status >= 500 ? 'Something went wrong here.' : 'That request could not be read.' })
  })

  return app
}
