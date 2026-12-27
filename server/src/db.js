import mongoose from 'mongoose'

const URI = process.env.MONGODB_URI || (process.env.VERCEL ? '' : 'mongodb://127.0.0.1:27017/badal_portfolio')
const RETRY = 10_000

let attempt = null
let failedAt = 0

export const connected = () => mongoose.connection.readyState === 1

/** Settles once the database has answered or given up. It never throws, because the site works without one. */
export async function connect() {
  if (!URI || connected() || Date.now() - failedAt < RETRY) return
  attempt ??= mongoose
    .connect(URI, { serverSelectionTimeoutMS: 5000, maxPoolSize: 5 })
    .then(() => console.log('MongoDB connected'))
    .catch((err) => {
      failedAt = Date.now()
      console.warn('MongoDB is not reachable:', err.message)
    })
    .finally(() => {
      attempt = null
    })
  await attempt
}
