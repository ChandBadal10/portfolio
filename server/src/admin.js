// Read messages and approve lamps from the terminal, so the site needs no admin login.
import mongoose from 'mongoose'
import { Lamp, Message } from './models.js'

const [command = 'help', id] = process.argv.slice(2)
const when = (d) => d.toISOString().slice(0, 16).replace('T', ' ')

const commands = {
  async messages() {
    const all = await Message.find().sort({ createdAt: -1 }).limit(50).lean()
    if (!all.length) return console.log('No messages yet.')
    for (const m of all) console.log(`\n${when(m.createdAt)}  ${m.name} <${m.email}>\n${m.message}`)
  },
  async lamps() {
    const all = await Lamp.find().sort({ createdAt: -1 }).limit(100).lean()
    if (!all.length) return console.log('No lamps yet.')
    for (const l of all) console.log(`${l._id}  ${l.approved ? 'lit    ' : 'waiting'}  ${when(l.createdAt)}  ${l.name}`)
  },
  async approve() {
    const filter = id === 'all' ? { approved: false } : { _id: id }
    const { modifiedCount } = await Lamp.updateMany(filter, { approved: true })
    console.log(`Approved ${modifiedCount} lamp(s).`)
  },
  async remove() {
    const { deletedCount } = await Lamp.deleteOne({ _id: id })
    console.log(`Removed ${deletedCount} lamp(s).`)
  },
}

const needsId = ['approve', 'remove'].includes(command)
if (!commands[command] || (needsId && id !== 'all' && !mongoose.isValidObjectId(id)) || (command === 'remove' && id === 'all')) {
  console.log(`Usage:
  npm run admin messages          read the latest contact messages
  npm run admin lamps             list lamps and their ids
  npm run admin approve <id|all>  show lamps on the site
  npm run admin remove <id>       delete a lamp`)
  process.exit(command === 'help' ? 0 : 1)
}

await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/badal_portfolio', {
  serverSelectionTimeoutMS: 5000,
})
await commands[command]()
await mongoose.disconnect()
