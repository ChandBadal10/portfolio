import { createHash } from 'node:crypto'
import { MemoryStore } from 'express-rate-limit'
import { connected } from './db.js'
import { Hit } from './models.js'

/**
 * Counts requests in MongoDB, because on Vercel each copy of the API has its own memory.
 * Addresses are stored hashed and removed after the hour. Without a database it counts in memory.
 */
export class HitStore {
  constructor(name) {
    this.name = name
    this.memory = new MemoryStore()
  }

  init(options) {
    this.windowMs = options.windowMs
    this.memory.init(options)
  }

  hit(key) {
    const slot = Math.floor(Date.now() / this.windowMs)
    return {
      _id: `${this.name}:${slot}:${createHash('sha256').update(key).digest('hex').slice(0, 24)}`,
      expiresAt: new Date((slot + 1) * this.windowMs),
    }
  }

  async increment(key) {
    if (!connected()) return this.memory.increment(key)
    const { _id, expiresAt } = this.hit(key)
    const { count } = await Hit.findOneAndUpdate(
      { _id },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
      { upsert: true, returnDocument: 'after' },
    ).lean()
    return { totalHits: count, resetTime: expiresAt }
  }

  async decrement(key) {
    if (!connected()) return this.memory.decrement(key)
    await Hit.updateOne({ _id: this.hit(key)._id }, { $inc: { count: -1 } })
  }

  async resetKey(key) {
    if (!connected()) return this.memory.resetKey(key)
    await Hit.deleteOne({ _id: this.hit(key)._id })
  }
}
