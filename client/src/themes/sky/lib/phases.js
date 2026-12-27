// How the sky looks at each point of the page. Neighbouring phases are blended
// while the next section scrolls into view, so every key exists in every phase.
// Positions are fractions of the screen, measured from the bottom left. `moonTall` is
// where the moon sits on a phone.
export const PHASES = {
  // Blue hour, full moon over the valley
  moonrise: {
    top: '#16268f', mid: '#3f5fd0', bot: '#b9b4ee', lit: '#f4f1ff', shade: '#6d7fdc',
    snow: '#aebcf6', rock: '#3a4fbd', hill: '#18246f',
    stars: 0.55, cloud: 0.5, range: 0.36, moon: [0.76, 0.62], moonTall: [0.68, 0.8], moonR: 0.25, moonA: 1, sun: [0.5, -0.4], sunA: 0,
  },
  // Deep night, the moon small and high
  night: {
    top: '#0a0f3d', mid: '#16206b', bot: '#33459f', lit: '#8ea0ee', shade: '#1f2c80',
    snow: '#5469c4', rock: '#1c2872', hill: '#0a0f3d',
    stars: 1, cloud: 0.42, range: 0.2, moon: [0.86, 0.8], moonTall: [0.84, 0.915], moonR: 0.075, moonA: 1, sun: [0.9, -0.4], sunA: 0,
  },
  // First light, just before the sun clears the range
  dawn: {
    top: '#7d8fe0', mid: '#f6b8b4', bot: '#ffd6a1', lit: '#fff1dc', shade: '#e6929f',
    snow: '#ffc6a4', rock: '#b56f97', hill: '#7c4a86',
    stars: 0.08, cloud: 0.34, range: 0, moon: [0.8, 0.82], moonTall: [0.84, 0.915], moonR: 0.06, moonA: 0.35, sun: [0.82, 0.3], sunA: 1,
  },
  // Kite weather
  day: {
    top: '#3fa6ee', mid: '#85cbf6', bot: '#dff3fb', lit: '#ffffff', shade: '#9ccdee',
    snow: '#ffffff', rock: '#86b4dc', hill: '#4d86ae',
    stars: 0, cloud: 0.52, range: 0.16, moon: [0.2, 1.3], moonTall: [0.2, 1.3], moonR: 0.05, moonA: 0, sun: [0.7, 1.25], sunA: 0.6,
  },
  // Dusk turning to evening
  dusk: {
    top: '#1c1c6e', mid: '#6a3a92', bot: '#e8747c', lit: '#d07a9e', shade: '#4f2f86',
    snow: '#a862a6', rock: '#46297c', hill: '#241a5c',
    stars: 0.5, cloud: 0.36, range: 0.27, moon: [0.84, 0.76], moonTall: [0.84, 0.915], moonR: 0.1, moonA: 1, sun: [0.15, -0.1], sunA: 0.25,
  },
}

const COLORS = ['top', 'mid', 'bot', 'lit', 'shade', 'snow', 'rock', 'hill']
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
for (const phase of Object.values(PHASES)) for (const key of COLORS) phase[key] = rgb(phase[key])

const lerp = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t)

export function blend(from, to, t) {
  if (t <= 0) return PHASES[from]
  if (t >= 1) return PHASES[to]
  const a = PHASES[from]
  const b = PHASES[to]
  return Object.fromEntries(Object.keys(a).map((key) => [key, lerp(a[key], b[key], t)]))
}

export const css = (c) => `rgb(${c.map((v) => Math.round(v * 255)).join(' ')})`
