import { Transform } from 'ogl'

const RADIUS = 2.6
const SIZE = 0.72 // of a full sheet
const TURN = Math.PI * 2
const REST = 2.6 // seconds a project stays in front
const LAYERS = ['foot', 'edge', 'face']

const mix = (a, b, t) => a + (b - a) * t
const smooth = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// Not quite a circle: the two beside the front one stand further out, clear of the name, and the one at the back stays below the menu.
const across = (a) => Math.sin(a) + 0.08 * Math.sin(3 * a)
const along = (a) => Math.cos(a) + 0.14 * ((1 - Math.cos(a)) / 2) ** 2

/**
 * The first screen: one sheet of glass for every project, circling the name.
 * Each one stops in front for a moment before the next one comes. `frame` says where the name stands, so the sheets behind it pass above and the ones in front pass below.
 */
export function createRing({ scene, mesh, blank, floor, foot, colors, still }, count) {
  const root = new Transform()
  root.setParent(scene)
  const mirror = new Transform()
  mirror.setParent(root)
  mirror.scale.y = -1
  mirror.position.y = floor * 2

  const panels = Array.from({ length: count }, (_, i) => {
    const p = { i, angle: 0, near: 0, fade: 0, flare: 0, ready: 0, map: null, meshes: [], groups: [] }
    // Neighbours never share a colour, also where the last one meets the first.
    p.color = colors[i === count - 1 && i % 3 === 0 ? 1 : i % 3]
    for (const [parent, mirrored] of [[mirror, 1], [root, 0]]) {
      const group = new Transform()
      group.setParent(parent)
      p.groups.push(group)
      LAYERS.forEach((kind, at) => {
        const m = mesh(kind, group, 0, (u) => {
          u.uColor.value = p.color
          u.uFade.value = p.fade
          u.uFlare.value = p.flare
          u.uMirror.value = mirrored
          if (kind !== 'face') return
          u.tMap.value = p.map ?? blank
          u.uReady.value = p.ready
          u.uPhoto.value = 1
          u.uRing.value = 0
        })
        if (kind === 'foot') m.position.y = -0.5 - foot / 2
        if (kind === 'face') m.position.z = 0.013
        if (kind === 'face' && !mirrored) p.face = m
        p.meshes.push([m, mirrored ? 0 : 1, at])
      })
    }
    return p
  })

  const ring = { root, panels, held: -1, dragging: false }
  const step = TURN / count
  let spin = 0
  let speed = 0
  let aim = 0 // how many steps the ring should have turned
  let pulled = 0 // how far a hand has dragged it, in pixels
  let waited = -1.5 // the first one stays a little longer
  let order = panels

  /** The project standing in front. */
  ring.front = () => (ring.dragging ? order.at(-1).i : ((aim % count) + count) % count)
  /** The sheets that can be pressed, nearest first. */
  ring.reachable = () => order.filter((p) => p.near > 0.35).reverse()
  ring.drag = (px, unit) => {
    const by = px / (unit * RADIUS * 1.8)
    pulled += px
    spin += by
    speed = mix(speed, by * 60, 0.4)
  }
  ring.grab = (on) => {
    // Let go, it runs on a little and stops at the nearest project.
    if (ring.dragging && !on) {
      const near = Math.round(-(spin + speed * 0.22) / step)
      // Even a short swipe should bring the next one.
      aim = near === aim && Math.abs(pulled) > 36 ? aim - Math.sign(pulled) : near
    }
    pulled = 0
    ring.dragging = on
    waited = -1.5
  }

  /** How the camera has to stand for the space the page leaves around the name. All lengths in pixels. */
  ring.camera = ({ mid, half, unit }, tan, height) => {
    const dist = height / unit / tan
    const near = dist / (dist - RADIUS)
    const drop = (half + unit * (0.11 + 0.165 + 0.545 * SIZE * near)) / near
    const pitch = Math.asin(Math.min(0.62, drop / (RADIUS * unit)))
    return { dist, pitch, look: floor + SIZE * 0.545, up: 1 - (mid - 0.165 * unit) / height }
  }

  /** `left` is how far the page has moved on to the first project, whose sheet flies to `target`. */
  ring.pose = (dt, intro, left, target) => {
    if (ring.dragging) speed *= Math.exp(-dt * 8)
    else {
      if (still || ring.held >= 0 || left > 0 || intro < 1) waited = Math.min(waited, 0)
      else if ((waited += dt) > REST) {
        aim++
        waited = -0.9 // the turn itself
      }
      if (still) spin = -aim * step
      else {
        // In small steps, so it keeps time on a slow device too.
        for (let rest = dt; rest > 0; rest -= 0.05) {
          const t = Math.min(rest, 0.05)
          speed += (18 * (-aim * step - spin) - 8.4 * speed) * t
          spin += speed * t
        }
      }
    }
    const turned = mix(spin, Math.round(spin / TURN) * TURN, smooth(0, 0.5, left)) - (1 - intro) * 1.9
    ring.turned = turned
    const radius = RADIUS * mix(0.3, 1, intro) * (1 + smooth(0, 0.8, left) * 1.3)
    for (const p of panels) {
      const a = turned + (p.i / count) * TURN
      p.near = (Math.cos(a) + 1) / 2
      const lift = ring.held === p.i ? 1 : 0
      p.flare = mix(p.flare, lift, 1 - Math.exp(-dt * 9))
      p.fade = mix(0.34, 1, smooth(0.05, 0.8, p.near)) * smooth(0, 0.55, intro)
      const pose = { x: across(a) * radius, z: along(a) * radius, turn: Math.sin(a) * 0.8, size: SIZE * (1 + p.flare * 0.05) }
      if (p.i === 0) {
        const t = smooth(0.08, 0.86, left)
        pose.x = mix(across(a) * RADIUS, target.x, t)
        pose.z = mix(along(a) * RADIUS * mix(0.3, 1, intro), target.z, t)
        pose.turn = mix(pose.turn, target.turn, t)
        pose.size = mix(pose.size, 1, t)
        p.fade = mix(p.fade, 1, t) * (1 - smooth(0.93, 1, left))
      } else p.fade *= 1 - smooth(0.12, 0.6, left)
      for (const g of p.groups) {
        g.position.set(pose.x, floor + pose.size * 0.545, pose.z)
        g.rotation.y = pose.turn
        g.scale.set(pose.size)
        g.visible = p.fade > 0.004
      }
      p.depth = pose.z
    }
    order = [...panels].sort((a, b) => a.depth - b.depth)
    order.forEach((p, rank) => {
      for (const [m, front, at] of p.meshes) m.renderOrder = 300 + front * 100 + rank * 4 + at
    })
  }
  return ring
}
