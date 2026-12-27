// The Vercel entry point. Locally and on a normal server, server/src/index.js runs instead.
import { createApp } from '../server/src/app.js'
import { connect } from '../server/src/db.js'

const app = createApp()

export default async function handler(req, res) {
  await connect()
  return app(req, res)
}
