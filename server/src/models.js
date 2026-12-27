import mongoose from 'mongoose'

const { Schema, model } = mongoose

export const Message = model(
  'Message',
  new Schema(
    {
      name: { type: String, trim: true, required: 'Tell me your name.', maxlength: [80, 'Keep the name under 80 characters.'] },
      email: {
        type: String,
        trim: true,
        lowercase: true,
        required: 'I need an email address to reply to.',
        maxlength: [160, 'That email address is too long.'],
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'That email address looks incomplete.'],
      },
      message: {
        type: String,
        trim: true,
        required: 'Write a message first.',
        maxlength: [4000, 'Keep the message under 4000 characters.'],
      },
    },
    { timestamps: true },
  ),
)

// A lamp is public, so it stays hidden until it is approved with `npm run admin`.
export const Lamp = model(
  'Lamp',
  new Schema(
    {
      name: { type: String, trim: true, required: 'Add a name for the lamp.', maxlength: [24, 'Keep the name under 24 characters.'] },
      approved: { type: Boolean, default: false, index: true },
    },
    { timestamps: true },
  ),
)

// How often one visitor posted this hour. MongoDB deletes each entry once it expires.
export const Hit = model(
  'Hit',
  new Schema({ _id: String, count: { type: Number, default: 0 }, expiresAt: { type: Date, index: { expireAfterSeconds: 0 } } }),
)

export const Cache = model(
  'Cache',
  new Schema({ _id: String, value: Schema.Types.Mixed }, { timestamps: true }),
)
