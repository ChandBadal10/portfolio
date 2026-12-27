// A small spring simulation: every kite hangs on its string, leans in the wind,
// can be dragged, and flies off when its string is cut.

const TAIL = 9

export function flyKites({ area, canvas, elements, kites, colors, hands, still }) {
  const ctx = canvas.getContext('2d')
  let width = 0
  let height = 0
  let ratio = 1
  let frame = 0
  let last = performance.now()
  let time = 0
  const pointer = { x: -999, y: -999 }

  const flock = kites.map((kite, i) => ({
    i,
    color: colors[kite.group],
    seed: i * 1.71,
    x: 0, y: 0, vx: 0, vy: 0, angle: 0,
    state: 'fly', // fly, held or cut
    since: 0,
    tail: Array.from({ length: TAIL }, () => ({ x: 0, y: 0 })),
  }))

  // Rows of alternating length, nudged about so they do not read as a grid.
  function home(k) {
    const columns = width < 560 ? 3 : width < 1000 ? 5 : 6
    const rows = Math.ceil(kites.length / columns)
    const row = Math.floor(k.i / columns)
    const column = k.i % columns
    const stagger = row % 2 ? 0.28 : -0.28
    return {
      x: width * (0.05 + ((column + 0.5 + stagger * 0.6) / columns) * 0.9) + Math.sin(k.seed * 3.1) * width * 0.022,
      y: 74 + ((row + 0.35) / rows) * (height * 0.74) + Math.cos(k.seed * 2.3) * 24,
    }
  }
  const hand = (k) => {
    // Whoever stands closest holds the string.
    const at = home(k).x / width
    const [x, y] = hands.reduce((best, next) => (Math.abs(next[0] - at) < Math.abs(best[0] - at) ? next : best))
    return { x: x * width, y: height - y }
  }

  function measure() {
    width = area.clientWidth
    height = area.clientHeight
    ratio = Math.min(devicePixelRatio || 1, 2)
    canvas.width = width * ratio
    canvas.height = height * ratio
    if (still) for (const k of flock) settle(k)
  }
  function settle(k) {
    Object.assign(k, home(k), { vx: 0, vy: 0, angle: Math.sin(k.seed) * 10 })
    k.tail.forEach((t, n) => Object.assign(t, { x: k.x + Math.sin(n * 0.8 + k.seed) * 5, y: k.y + 44 + n * 9 }))
  }

  function move(k, dt) {
    k.since += dt
    if (k.state === 'cut') {
      k.vx += (150 + Math.sin(time * 3 + k.seed) * 160 - k.vx) * dt * 1.4
      k.vy += (-90 + Math.cos(time * 4 + k.seed) * 150 - k.vy) * dt * 1.4
      k.angle += Math.sin(time * 5 + k.seed) * dt * 190
      if (k.since > 4.2) {
        // Back up on a new string.
        Object.assign(k, hand(k), { state: 'fly', since: 0, vx: 0, vy: -200, angle: 0 })
        k.tail.forEach((t) => Object.assign(t, { x: k.x, y: k.y }))
      }
    } else if (k.state === 'fly') {
      const h = home(k)
      const gust = Math.sin(time * 0.45 + h.x * 0.004) * 16
      let tx = h.x + Math.sin(time * 0.8 + k.seed) * 16 + gust
      let ty = h.y + Math.cos(time * 1.05 + k.seed * 1.7) * 13
      const dx = k.x - pointer.x
      const dy = k.y - pointer.y
      const near = Math.hypot(dx, dy)
      if (near > 52 && near < 190) {
        const shove = ((190 - near) / 190) * 46
        tx += (dx / near) * shove
        ty += (dy / near) * shove
      }
      k.vx += (tx - k.x) * 9 * dt
      k.vy += (ty - k.y) * 9 * dt
      const drag = Math.exp(-dt * 2.6)
      k.vx *= drag
      k.vy *= drag
      const lean = Math.max(-20, Math.min(20, k.vx * 0.12)) + Math.sin(time * 1.3 + k.seed) * 6
      k.angle += (lean - k.angle) * Math.min(1, dt * 7)
    } else {
      k.angle += (Math.sin(time * 9) * 5 - k.angle) * Math.min(1, dt * 9)
    }
    if (k.state !== 'held') {
      k.x += k.vx * dt
      k.y += k.vy * dt
    }

    // The tail follows link by link, pulled down a little and blown sideways.
    const rad = (k.angle * Math.PI) / 180
    const reach = elements[k.i].offsetHeight * 0.5
    let from = { x: k.x - Math.sin(rad) * reach, y: k.y + Math.cos(rad) * reach }
    k.tail.forEach((t, n) => {
      t.x += Math.sin(time * 4 - n * 0.7 + k.seed) * 26 * dt
      t.y += 85 * dt
      const dx = t.x - from.x
      const dy = t.y - from.y
      const d = Math.hypot(dx, dy) || 1
      if (d > 9 || n === 0) {
        const keep = n === 0 ? 0 : 9
        t.x = from.x + (dx / d) * keep
        t.y = from.y + (dy / d) * keep
      }
      from = t
    })
  }

  function draw() {
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.clearRect(0, 0, width, height)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (const k of flock) {
      if (k.state !== 'cut') {
        const h = hand(k)
        ctx.beginPath()
        ctx.moveTo(k.x, k.y)
        ctx.quadraticCurveTo((k.x + h.x) / 2, (k.y + h.y) / 2 + 60, h.x, h.y)
        ctx.strokeStyle = 'rgb(20 21 63 / 0.34)'
        ctx.lineWidth = 1
        ctx.stroke()
      }
      ctx.beginPath()
      ctx.moveTo(k.tail[0].x, k.tail[0].y)
      for (const t of k.tail) ctx.lineTo(t.x, t.y)
      ctx.strokeStyle = k.color.second
      ctx.lineWidth = 6
      ctx.stroke()
      elements[k.i].style.transform = `translate(${k.x}px, ${k.y}px) translate(-50%, -50%) rotate(${k.angle}deg)`
    }
  }

  function tick(now) {
    frame = requestAnimationFrame(tick)
    const dt = Math.min((now - last) / 1000, 0.033)
    last = now
    time += dt
    for (const k of flock) move(k, dt)
    draw()
  }

  measure()
  for (const k of flock) {
    settle(k)
    if (!still) Object.assign(k, hand(k)) // they climb from the hill the first time
  }
  draw()

  const resize = new ResizeObserver(() => {
    measure()
    draw()
  })
  resize.observe(area)

  const seen = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)
    if (still || !entry.isIntersecting) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  })
  seen.observe(area)

  const locate = (e) => {
    const box = area.getBoundingClientRect()
    return { x: e.clientX - box.left, y: e.clientY - box.top }
  }

  return {
    point: (e) => Object.assign(pointer, e ? locate(e) : { x: -999, y: -999 }),
    hold: (i) => flock[i].state === 'fly' && (flock[i].state = 'held'),
    drag(i, e) {
      const k = flock[i]
      if (k.state !== 'held') return
      const p = locate(e)
      k.vx = (p.x - k.x) * 12
      k.vy = (p.y - k.y) * 12
      k.x = p.x
      k.y = p.y
    },
    release: (i) => flock[i].state === 'held' && (flock[i].state = 'fly'),
    cut(i) {
      const k = flock[i]
      if (k.state === 'cut' || still) return null
      Object.assign(k, { state: 'cut', since: 0, vy: k.vy + 120 })
      return { x: k.x, y: k.y }
    },
    stop() {
      cancelAnimationFrame(frame)
      resize.disconnect()
      seen.disconnect()
    },
  }
}
