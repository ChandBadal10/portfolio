// Draws what is engraved on each sheet. Red is the engraving, green its glow, blue the parts lit up by a request.
const W = 1280
const H = 800
// Phones show the sheets small, so they are drawn smaller there.
const DETAIL = matchMedia('(max-width: 899px)').matches ? 1.8 : 1
const FONT = '"Mona Sans Variable", "Segoe UI", Roboto, sans-serif'

// Red and blue on the sheet itself. The glow is the same drawing, small and green, stretched back over it.
const SHARP = ['#f00', '#00f']
const GLOW = ['#0f0', '#0f0']

function sheet(shrink, pens, wide = W) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(wide / shrink)
  canvas.height = Math.round(H / shrink)
  const c = canvas.getContext('2d', { alpha: false })
  c.imageSmoothingQuality = 'high'
  c.scale(1 / shrink, 1 / shrink)
  c.lineWidth = 5
  c.pens = pens
  c.wide = wide
  return pen(c)
}

/** Switches between the engraving and the parts lit by a request, or to black for cutting out of a filled shape. */
function pen(c, lit = false, cut = false) {
  c.fillStyle = c.strokeStyle = cut ? '#000' : c.pens[+lit]
  return c
}

function engrave(draw, wide = W) {
  const out = sheet(DETAIL, SHARP, wide)
  draw(out)
  const near = sheet(8, GLOW, wide)
  draw(near)
  const far = sheet(32, GLOW, wide)
  far.drawImage(near.canvas, 0, 0, wide, H)
  out.globalCompositeOperation = 'lighter'
  for (const [c, strength] of [[near, 0.5], [far, 0.8]]) {
    out.globalAlpha = strength
    out.drawImage(c.canvas, 0, 0, wide, H)
  }
  return out.canvas
}

function text(c, words, x, y, size, { weight = 500, room = c.wide - x - 70, alpha = 1, align = 'left' } = {}) {
  c.font = `${weight} ${size}px ${FONT}`
  const wide = c.measureText(words).width
  if (wide > room) c.font = `${weight} ${Math.floor((size * room) / wide)}px ${FONT}`
  c.globalAlpha = alpha
  c.textAlign = align
  c.fillText(words, x, y)
  c.globalAlpha = 1
  c.textAlign = 'left'
}

function round(c, x, y, w, h, r, fill) {
  c.beginPath()
  c.moveTo(x + r, y)
  c.arcTo(x + w, y, x + w, y + h, r)
  c.arcTo(x + w, y + h, x, y + h, r)
  c.arcTo(x, y + h, x, y, r)
  c.arcTo(x, y, x + w, y, r)
  c.closePath()
  c[fill ? 'fill' : 'stroke']()
}

const mark = (c, x, y, ok) => {
  c.lineWidth = 9
  c.beginPath()
  if (ok) c.moveTo(x, y - 14), c.lineTo(x + 13, y), c.lineTo(x + 38, y - 32)
  else c.moveTo(x + 3, y - 32), c.lineTo(x + 34, y), c.moveTo(x + 34, y - 32), c.lineTo(x + 3, y)
  c.stroke()
  c.lineWidth = 5
}

// The sheets behind stand to the right of the one in front, so their left part stays empty.
const LEFT = 500
const DEEP = 630

export const api = (title, routes, small) =>
  engrave((c) => {
    text(c, 'API', LEFT, 150, 120, { weight: 650 })
    text(c, title, LEFT + 260, 150, 40, { alpha: 0.7 })
    const step = small ? 170 : 105
    routes.slice(0, small ? 3 : 5).forEach(([method, path], i) => {
      const y = (small ? 330 : 280) + i * step
      const size = small ? 62 : 46
      text(c, method, LEFT, y, size * 0.72, { weight: 650, alpha: 0.75 })
      text(c, path, LEFT + size * 3, y, size)
    })
  })

export const data = (title, models, small) =>
  engrave((c) => {
    text(c, 'Database', DEEP, 150, 120, { weight: 650 })
    text(c, title, DEEP, 212, 40, { alpha: 0.7 })
    const step = small ? 175 : 130
    models.slice(0, small ? 3 : 4).forEach(([name, fields], i) => {
      const y = (small ? 345 : 320) + i * step
      c.fillRect(DEEP, y - 62 - (small ? 20 : 0), W - DEEP - 70, 2)
      text(c, name, DEEP, y, small ? 66 : 50, { weight: 600 })
      text(c, fields, DEEP, y + (small ? 58 : 46), small ? 46 : 35, { alpha: 0.72 })
    })
  })

/** For projects whose own screen is only a sign-in page so far. */
export const signIn = (name) =>
  engrave((c) => {
    text(c, name, 90, 190, 92, { weight: 650 })
    text(c, 'Sign in', 90, 290, 48, { alpha: 0.75 })
    for (const [label, y] of [['Email', 345], ['Password', 475]]) {
      round(c, 90, y, 620, 100, 18)
      text(c, label, 124, y + 64, 38, { alpha: 0.6 })
    }
    round(c, 90, 615, 260, 100, 18, true)
    text(pen(c, false, true), 'Sign in', 220, 679, 40, { weight: 650, align: 'center' })
  })

/* The two sheets behind the contact form. `ratio` is their width for a height of 1, the same as the form's. Only their right part can be seen, from `from` on when the form is wide. */
const behind = (ratio, from, draw) => {
  const wide = H * ratio
  const left = wide * (ratio > 1.1 ? from : 0.42)
  return engrave((c) => draw(c, left, wide - left - 34), wide)
}

/** The checks the API makes. `done` of them are lit, and `refused` marks the last one as failed. */
export const checks = (ratio, steps, { done = 0, refused = false } = {}) =>
  behind(ratio, 0.715, (c, left, room) => {
    text(c, 'API', left, 170, 110, { weight: 650, room })
    // One size for all, set by the longest.
    c.font = `500 42px ${FONT}`
    const size = Math.floor(42 * Math.min(1, (room - 58) / Math.max(...steps.map((s) => c.measureText(s).width))))
    steps.forEach((step, i) => {
      const y = 330 + i * 120
      const on = i < done
      pen(c, on)
      if (on) mark(c, left, y, !(refused && i === done - 1))
      else round(c, left, y - 34, 36, 36, 9)
      text(c, step, left + 58, y - 2, size, { alpha: on ? 1 : 0.85, room: room })
    })
  })

export const inbox = (ratio, { arrived } = {}) =>
  behind(ratio, 0.775, (c, left, room) => {
    text(c, 'My inbox', left, 170, 84, { weight: 650, room })
    pen(c, arrived)
    round(c, left, 290, room, room * 0.66, 24)
    c.beginPath()
    c.moveTo(left + 12, 308)
    c.lineTo(left + room / 2, 290 + room * 0.38)
    c.lineTo(left + room - 12, 308)
    c.stroke()
  })
