const SYNODIC = 29.530588853
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14)
const NAMES = ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent']

/** Mean lunar phase, good to within about half a day. */
export function moonTonight(date = new Date()) {
  const days = (date.getTime() - KNOWN_NEW_MOON) / 86_400_000
  const age = (((days / SYNODIC) % 1) + 1) % 1
  return {
    age,
    lit: Math.round((0.5 - 0.5 * Math.cos(age * 2 * Math.PI)) * 100),
    name: NAMES[Math.round(age * 8) % 8],
  }
}
