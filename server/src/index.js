import { fileURLToPath } from 'node:url'
import { createApp } from './app.js'
import { connect, connected } from './db.js'

const PORT = Number(process.env.PORT) || 5080

// The site itself works without a database, so keep serving and keep retrying.
async function keepTrying() {
  await connect()
  if (!connected()) setTimeout(keepTrying, 15_000)
}

const site = fileURLToPath(new URL('../../client/dist', import.meta.url))

createApp({ site }).listen(PORT, (err) => {
  if (err) throw err
  console.log(`API on http://localhost:${PORT}`)
})
keepTrying()
