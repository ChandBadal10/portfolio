import { Box, Camera, Geometry, Mat4, Mesh, Plane, Program, Renderer, Texture, Transform, Triangle, Vec3 } from 'ogl'
import { calm, gsap } from '../../../lib/motion'
import * as draw from './engrave'
import { createRing } from './ring'
import * as shaders from './shaders'

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
export const COLORS = { screen: '#ff5b45', api: '#ffab2e', data: '#ff5fa8', pulse: '#d6fbff', ground: '#22060f', light: '#5a1429' }
const LAYERS = ['screen', 'api', 'data']
const THICK = 0.026
const FOOT = 0.045
const FLOOR = -0.5 - FOOT
const FOV = 26

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const mix = (a, b, t) => a + (b - a) * t
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** Text beside the stack, or under it on phones and upright tablets. The stylesheet uses the same rule. */
const beside = matchMedia('(min-width: 900px), (min-width: 640px) and (min-aspect-ratio: 13/10)')
export const isWide = () => beside.matches

/** The narrow band around a sheet with rounded corners. `half` is half its width. */
function rimGeometry(gl, half) {
  const r = 0.05
  const points = []
  for (const [cx, cy, from] of [[half - r, 0.5 - r, 0], [r - half, 0.5 - r, 90], [r - half, r - 0.5, 180], [half - r, r - 0.5, 270]])
    for (let k = 0; k <= 6; k++) {
      const a = ((from + k * 15) * Math.PI) / 180
      points.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.cos(a), Math.sin(a)])
    }
  const position = []
  const normal = []
  const uv = []
  const index = []
  points.forEach(([x, y, nx, ny], i) => {
    position.push(x, y, THICK / 2, x, y, -THICK / 2)
    normal.push(nx, ny, 0, nx, ny, 0)
    uv.push(i / points.length, 1, i / points.length, 0)
    const a = i * 2
    const b = ((i + 1) % points.length) * 2
    index.push(a, a + 1, b, b, a + 1, b + 1)
  })
  return new Geometry(gl, {
    position: { size: 3, data: new Float32Array(position) },
    normal: { size: 3, data: new Float32Array(normal) },
    uv: { size: 2, data: new Float32Array(uv) },
    index: { data: new Uint16Array(index) },
  })
}

/** Two crossed ribbons along the depth axis, so the light is visible from any side. */
function beamGeometry(gl) {
  const w = 0.09
  const position = []
  const uv = []
  const index = []
  for (const [x, y] of [[w, 0], [0, w]]) {
    const at = position.length / 3
    for (const [side, z] of [[-1, 0], [1, 0], [-1, -1], [1, -1]]) {
      position.push(x * side, y * side, z)
      uv.push(-z, side / 2 + 0.5)
    }
    index.push(at, at + 1, at + 2, at + 2, at + 1, at + 3)
  }
  return new Geometry(gl, {
    position: { size: 3, data: new Float32Array(position) },
    normal: { size: 3, data: new Float32Array(position.length) },
    uv: { size: 2, data: new Float32Array(uv) },
    index: { data: new Uint16Array(index) },
  })
}

/**
 * Draws a ring of `pictures` for the first screen, then one stack of three sheets for every item, and walks past them.
 * `items` are functions that return what is on the sheets: `{ screen, api, data, photo }`. The first one is the ring.
 * The last one carries the contact form: `form` holds the real form (`el`), the place it takes up on the page (`slot`) and how far it faces the reader (`face`, 0 to 1).
 */
export function createStage(canvas, pictures, items, { onLost, form }) {
  const renderer = new Renderer({ canvas, webgl: 2, alpha: false, depth: false, antialias: devicePixelRatio < 2, dpr: 1, powerPreference: 'high-performance' })
  const { gl } = renderer
  if (!renderer.isWebgl2) throw new Error('This browser has no WebGL 2.')
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    gsap.ticker.remove(frame)
    onLost()
  })
  gl.clearColor(...hex(COLORS.ground), 1)

  const camera = new Camera(gl, { fov: FOV, near: 0.1, far: 60 })
  const scene = new Transform()
  const program = (shader, uniforms) => {
    const p = new Program(gl, { ...shader, uniforms, transparent: true, cullFace: false, depthTest: false, depthWrite: false })
    p.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    return p
  }
  const pulse = hex(COLORS.pulse)
  const shared = () => ({ uColor: { value: [1, 1, 1] }, uFade: { value: 1 }, uFlare: { value: 0 }, uMirror: { value: 0 }, uFloor: { value: FLOOR } })
  const programs = {
    ground: program(shaders.ground, { uSpot: { value: [0.5, 0.5] }, uAspect: { value: 1 }, uGlow: { value: 0 }, uGround: { value: hex(COLORS.ground) }, uLight: { value: hex(COLORS.light) } }),
    face: program(shaders.face, { ...shared(), tMap: { value: null }, uPhoto: { value: 0 }, uReady: { value: 0 }, uRing: { value: 0 }, uWide: { value: 0.8 }, uSolid: { value: 0 }, uHit: { value: [0, 0] }, uPulse: { value: pulse } }),
    edge: program(shaders.edge, shared()),
    foot: program(shaders.foot, shared()),
    spill: program(shaders.spill, { ...shared(), uColors: { value: LAYERS.flatMap((l) => hex(COLORS[l])) }, uFlares: { value: [0, 0, 0] }, uGap: { value: 0 }, uWide: { value: 0.8 } }),
    beam: program(shaders.beam, { ...shared(), uHead: { value: 0 }, uWay: { value: 1 }, uFrom: { value: 0 }, uTo: { value: 1 }, uPulse: { value: pulse } }),
  }
  const cut = (wide) => ({
    face: new Plane(gl, { width: wide, height: 1 }),
    edge: rimGeometry(gl, wide / 2),
    foot: new Box(gl, { width: wide + 0.04, height: FOOT, depth: 0.05 }),
  })
  const shapes = {
    ...cut(1.6),
    spill: new Plane(gl, { width: 7, height: 6 }),
    beam: beamGeometry(gl),
  }
  const mesh = (kind, parent, order, before) => {
    const m = new Mesh(gl, { geometry: shapes[kind], program: programs[kind], frustumCulled: false, renderOrder: order })
    m.setParent(parent)
    m.onBeforeRender(() => {
      const u = programs[kind].uniforms
      if (u.uWide) u.uWide.value = 0.8
      if (u.uSolid) u.uSolid.value = 0
      before(u)
    })
    return m
  }
  const backdrop = new Mesh(gl, { geometry: new Triangle(gl), program: programs.ground, frustumCulled: false, renderOrder: -1000 })
  backdrop.setParent(scene)

  /* Textures: only the stacks near the current one stay in memory. */
  const blank = new Texture(gl)
  const small = matchMedia('(max-width: 899px)').matches
  // On a phone the sheets are small, so they carry pictures of a smaller window, where the text is larger.
  const close = (src) => src.replace('/work/', '/work/close/')
  const loaded = new Map()
  const queue = [] // one sheet is prepared per frame, so scrolling stays smooth
  const toTexture = (image) => new Texture(gl, { image, generateMipmaps: true, minFilter: gl.LINEAR_MIPMAP_LINEAR, anisotropy: 8 })
  function load(k) {
    if (loaded.has(k) || !items[k]) return loaded.get(k)
    const sheets = {}
    const entry = { sheets, photo: false, ready: { screen: { v: 0 }, api: { v: 0 }, data: { v: 0 } } }
    loaded.set(k, entry)
    const show = (name, image) => {
      if (loaded.get(k) !== entry) return
      sheets[name] = toTexture(image)
      gsap.to(entry.ready[name], { v: 1, duration: 0.5 })
    }
    const { photo, ...drawn } = items[k](small)
    for (const [name, make] of Object.entries(drawn)) queue.push(() => loaded.get(k) === entry && show(name, make()))
    if (photo) {
      entry.photo = true
      const image = new Image()
      const fetched = (src) => {
        image.src = src
        return image.decode()
      }
      // Without the copy for phones, the full picture does.
      fetched(small ? close(photo) : photo).catch(() => fetched(photo)).then(() => {
        queue.push(() => {
          const c = document.createElement('canvas')
          c.width = small ? 1200 : 1440
          c.height = c.width / 1.6
          c.getContext('2d', { alpha: false }).drawImage(image, 0, 0, c.width, c.height)
          show('screen', c)
        })
      }, () => {})
    }
    return entry
  }
  function forget(keep) {
    for (const [k, entry] of loaded) {
      if (keep.has(k)) continue
      for (const t of Object.values(entry.sheets)) gl.deleteTexture(t.texture)
      loaded.delete(k)
    }
  }

  /* Two stacks take turns: one leaves while the next one arrives. */
  function buildStack(n) {
    const root = new Transform()
    root.setParent(scene)
    const stack = { root, item: -1, fade: 0, gap: 0, clear: 0, wide: 1.6, solid: 0, sheets: [], running: [], beam: { head: 0, way: 1, on: 0, x: 0, y: 0 } }
    const order = () => stack.order * 100
    const meshes = []
    const add = (kind, parent, at, before) => {
      const m = mesh(kind, parent, 0, before)
      meshes.push([m, at, kind])
      return m
    }
    const spill = add('spill', root, 0, (u) => {
      u.uFade.value = stack.fade
      u.uGap.value = stack.gap
      u.uWide.value = stack.wide / 2
      u.uFlares.value = stack.sheets.map((s) => s.flare)
    })
    spill.rotation.x = -Math.PI / 2
    spill.position.y = FLOOR
    const mirror = new Transform()
    mirror.setParent(root)
    mirror.scale.y = -1
    mirror.position.y = FLOOR * 2
    LAYERS.forEach((name, i) => {
      const sheet = { name, color: hex(COLORS[name]), flare: 0, ring: 0, hit: [0, 0], groups: [] }
      stack.sheets.push(sheet)
      for (const [parent, mirrored] of [[mirror, 1], [root, 0]]) {
        const group = new Transform()
        group.setParent(parent)
        sheet.groups.push(group)
        const depth = (mirrored ? 10 : 40) + (2 - i) * 10
        const common = (u) => {
          u.uColor.value = sheet.color
          u.uFade.value = stack.fade
          u.uFlare.value = sheet.flare
          u.uMirror.value = mirrored
        }
        const foot = add('foot', group, depth, common)
        foot.position.y = -0.5 - FOOT / 2
        add('edge', group, depth + 1, common)
        const face = add('face', group, depth + 2, (u) => {
          common(u)
          const entry = loaded.get(stack.item)
          u.tMap.value = entry?.sheets[name] ?? blank
          // While the stack is closed, only the sheet in front can be read.
          u.uReady.value = entry?.sheets[name] ? entry.ready[name].v * (i ? stack.clear : 1) : 0
          u.uPhoto.value = name === 'screen' && entry?.photo ? 1 : 0
          u.uRing.value = sheet.ring
          u.uHit.value = sheet.hit
          u.uWide.value = stack.wide / 2
          u.uSolid.value = i ? 0 : stack.solid
        })
        face.position.z = THICK / 2
        if (!mirrored) sheet.face = face
      }
      if (i < 2) {
        sheet.beam = add('beam', root, 40 + (2 - i) * 10 - 4, (u) => {
          const b = stack.beam
          u.uFade.value = stack.fade * b.on
          u.uHead.value = b.head
          u.uWay.value = b.way
          u.uFrom.value = i * 0.5
          u.uTo.value = i * 0.5 + 0.5
        })
      }
    })
    stack.sort = (front) => {
      stack.order = front ? 2 : 1
      for (const [m, at] of meshes) m.renderOrder = order() + at
    }
    /** Gives the sheets another width. */
    stack.cut = (wide, set) => {
      stack.wide = wide
      for (const [m, , kind] of meshes) if (set[kind]) m.geometry = set[kind]
    }
    stack.sort(n)
    return stack
  }
  const stacks = [buildStack(0), buildStack(1)]
  const stackOf = (k) => stacks[k % 2]

  const ring = createRing({ scene, mesh, blank, floor: FLOOR, foot: FOOT, colors: LAYERS.map((l) => hex(COLORS[l])), still: calm() }, pictures.length)
  pictures.forEach((src, i) => {
    const image = new Image()
    // Small copies are enough here. Without one, the full picture does.
    image.onerror = () => image.src !== new URL(src, location.href).href && (image.src = src)
    image.onload = () =>
      queue.push(() => {
        const p = ring.panels[i]
        p.map = toTexture(image)
        gsap.to(p, { ready: 1, duration: 0.6 })
      })
    image.src = small ? close(src) : src.replace('/work/', '/work/small/')
  })

  /* Where the stack stands on the page: beside the text, or above it on a phone. */
  // `dpr` is how sharp it is drawn while something moves, `full` once everything stands still.
  const finger = matchMedia('(hover: none)').matches
  const least = finger ? 1.25 : 0.8
  const view = { w: 0, h: 0, dpr: 1, full: 1, dist: 8, spot: [0.7, 0.5] }
  function sharpen(dpr) {
    renderer.dpr = dpr
    renderer.setSize(view.w, view.h)
    canvas.style.width = canvas.style.height = ''
  }
  function resize() {
    view.w = canvas.clientWidth
    view.h = canvas.clientHeight
    const [cx, cy, rw, rh] = isWide() ? [0.695, 0.48, 0.57, 0.84] : [0.5, view.h < 720 ? 0.215 : 0.245, view.w > 600 ? 0.84 : 0.98, 0.4]
    const aspect = view.w / view.h
    const tan = 2 * Math.tan((FOV * Math.PI) / 360)
    view.dist = Math.max(2.6 / (tan * aspect * rw), 1.36 / (tan * rh))
    view.spot = [cx, 1 - cy]
    // With a mouse it never quite stands still, so there it has one sharpness.
    view.full = finger ? Math.max(view.dpr, Math.min(devicePixelRatio || 1, 3, Math.sqrt(6e6 / (view.w * view.h)))) : view.dpr
    sharpen(view.dpr)
    camera.perspective({ aspect })
    programs.ground.uniforms.uAspect.value = aspect
  }
  view.dpr = Math.min(devicePixelRatio || 1, small ? 2 : 1.75)
  resize()
  // A new size empties the canvas, so it waits for the next frame, which draws right after.
  let stale = false
  const watch = new ResizeObserver(() => (stale = true))
  watch.observe(canvas)

  /** `at` is the item in front and how far it has been passed, `open` is how far each one is swung open. */
  // `lift` moves the picture up, in screen heights. `frame` is where the name stands, in pixels.
  const want = { at: 0, open: items.map(() => 0), show: true, lift: 0, frame: { mid: 300, half: 60, unit: 200 } }
  const now = { at: 0, open: items.map(() => 0), mx: 0, my: 0, face: 0, intro: calm() ? 1 : 0 }
  const mouse = { x: 0, y: 0 }
  const sway = () => (calm() || finger ? 0 : Math.sin(performance.now() / 2000) * 0.025)

  /** Puts the sheets one behind the other, with the light between them. */
  function spread(stack) {
    stack.sheets.forEach((s, i) => {
      for (const g of s.groups) g.position.z = stack.gap * (1 - i)
      if (s.beam) {
        s.beam.position.set(stack.beam.x, stack.beam.y, stack.gap * (1 - i))
        s.beam.scale.z = stack.gap
        s.beam.visible = stack.beam.on > 0
      }
    })
  }

  function pose(k, passed, shown = 1) {
    const stack = stackOf(k)
    if (stack.item !== k) {
      stack.item = k
      // A request that is still on its way belongs to the stack that has just left.
      for (const run of stack.running) run.kill()
      stack.running = []
      stack.beam.on = 0
      stack.solid = 0
      if (stack.wide !== 1.6) stack.cut(1.6, shapes)
      for (const s of stack.sheets) s.ring = s.flare = 0
    }
    load(k)
    const open = now.open[k] * mix(0.0, 1, now.intro)
    const coming = passed < 0 ? 1 + passed : 1
    const leaving = passed > 0 ? passed : 0
    const arrive = 1 - (1 - coming) ** 2.4
    stack.clear = smooth(0.12, 0.5, open)
    stack.gap = mix(0.075, 0.95, open)
    stack.fade = smooth(0.1, 0.75, coming) * (1 - smooth(0.08, 0.62, leaving)) * smooth(0, 0.45, now.intro) * shown
    spread(stack)
    stack.root.position.set(mix(0.9, 0, arrive) + leaving ** 1.4 * 3 + open * 0.03, 0, mix(-7, 0, arrive) + leaving * 3 + (1 - open) * view.dist * 0.27)
    stack.root.rotation.y = mix(-0.1, -0.86, open) + sway() + now.mx * 0.16 - leaving * 0.3
    stack.sort(passed > 0)
    return stack
  }

  /* The last stack carries the contact form. It follows the place the form takes up on the page and has the same proportions. */
  const LAST = items.length - 1
  const TAN = 2 * Math.tan((FOV * Math.PI) / 360)
  const mvp = new Mat4()
  const middle = new Vec3()
  const DEPTH = 1200
  let formShapes = null
  function poseForm(box, dt) {
    const stack = pose(LAST, 0)
    const wide = box.width / box.height
    if (!formShapes || Math.abs(formShapes.wide - wide) > 0.004) {
      const old = formShapes
      formShapes = { ...cut(wide), wide }
      stack.cut(wide, formShapes)
      if (old) {
        for (const kind of ['face', 'edge', 'foot']) old[kind].remove()
        // What is engraved on the other two has to fit the new width.
        forget(new Set([LAST - 1]))
        load(LAST)
        fresh = true
      }
    } else if (stack.wide !== formShapes.wide) stack.cut(formShapes.wide, formShapes)

    // It stands open until it is in view, and faces the reader who is writing.
    const aim = box.top > view.h * 0.7 ? 0 : form.face
    now.face = calm() ? form.face : Math.abs(aim - now.face) < 0.002 ? aim : mix(now.face, aim, 1 - Math.exp(-dt * 4.5))
    const f = now.face
    const free = 1 - f
    const turn = mix(-0.86, 0, f) + (sway() + now.mx * 0.09) * free
    stack.gap = mix(0.98, 0.5, f) * Math.min(1, 0.45 + wide * 0.4)
    stack.clear = 1 - smooth(0.4, 0.75, f)
    stack.solid = mix(0.62, 0.93, smooth(0, 0.6, f))
    stack.fade = smooth(0, 0.45, now.intro)
    spread(stack)
    stack.root.position.set(0, 0, 0)
    stack.root.rotation.y = turn

    // Facing the reader it fills its place exactly. Turned, the whole stack has to fit there.
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    const room = Math.min(x, view.w - x, box.width * 0.7) - 6
    const reach = stack.gap * Math.abs(Math.sin(turn)) + (wide / 2) * Math.cos(turn) * 1.1
    const zoom = mix(Math.min(1, room / (reach * box.height)), 1, f)
    const front = stack.gap * Math.cos(turn)
    // Facing the reader, the camera looks straight ahead: the sheet is then flat on the screen and its text as sharp as any other.
    const eye = mix(0.42, 0.16, f) + now.my * 0.2 * free
    camera.position.set(0, eye, front + view.h / (TAN * box.height * zoom))
    camera.lookAt([0, mix(-0.03, eye, f), 0])
    camera.projectionMatrix[8] = camera.projectionMatrix[9] = 0
    scene.updateMatrixWorld()
    camera.updateMatrixWorld()
    middle.set(stack.gap * Math.sin(turn) * f, 0, front * f).applyMatrix4(camera.viewMatrix).applyMatrix4(camera.projectionMatrix)
    camera.projectionMatrix[8] = middle.x - ((x / view.w) * 2 - 1)
    camera.projectionMatrix[9] = middle.y - (1 - (y / view.h) * 2)
    programs.ground.uniforms.uSpot.value = [x / view.w, 1 - y / view.h]
    return stack
  }

  /** Lays the real form on the glass: the same way from the sheet to the screen, written as a CSS matrix. */
  function layForm(stack, box) {
    form.el.dataset.glass = ''
    const m = mvp.multiply(camera.projectionMatrix, camera.viewMatrix).multiply(stack.sheets[0].face.worldMatrix)
    const row = ([x, y, w]) => [(x * view.w) / 2 + w * (view.w / 2 - box.left), (-y * view.h) / 2 + w * (view.h / 2 - box.top), w]
    const along = [0, 1, 3].map((r) => (m[r] * stack.wide) / box.width)
    const down = [4, 5, 7].map((r) => -m[r] / box.height)
    const corner = [0, 1, 3].map((r) => (-m[r] * stack.wide) / 2 + m[r + 4] / 2 + m[r + 12])
    const [a, d, c] = [along, down, corner].map((v) => row(v).map((n) => n / corner[2]))
    // The depth changes nothing on the screen, but without one that fits the perspective Firefox cuts the letters.
    const css = [a[0], a[1], -DEPTH * a[2], a[2], d[0], d[1], -DEPTH * d[2], d[2], 0, 0, 1, -1 / DEPTH, c[0], c[1], 0, 1].map((v) => v.toFixed(7))
    const value = now.face === 1 ? 'none' : `matrix3d(${css})`
    const { style } = form.el
    style.transform = value
    // While it is tilted it is one picture for the graphics card, which is cheaper to move.
    style.willChange = value === 'none' ? '' : 'transform'
  }

  /** Everything that can move, as one row of numbers. The same row twice means the same picture. */
  function pictured(k, box) {
    const row = [now.at, now.intro, now.mx, now.my, now.open[k], now.open[k + 1] ?? 0, now.face, want.lift, want.frame.mid / view.h, want.frame.unit / view.h]
    if (box) row.push(box.left / view.w, box.top / view.h, box.width / view.w, box.height / view.h)
    if (k === 0) row.push(ring.turned, ...ring.panels.flatMap((p) => [p.flare, p.ready]))
    for (const s of stacks) {
      const ready = loaded.get(s.item)?.ready
      row.push(s.beam.on, s.beam.on && s.beam.head, ...s.sheets.flatMap((sheet) => [sheet.flare, sheet.ring, ready?.[sheet.name].v ?? 0]))
    }
    return row
  }
  const change = (a, b) => (a.length === b.length ? a.reduce((most, v, i) => Math.max(most, Math.abs(v - b[i])), 0) : 1)

  let before = [] // the row of the last frame
  let drawn = [] // the row that is on the screen
  let fresh = true // something changed that the rows do not show
  let quiet = 0 // frames in a row in which nothing moved to speak of
  let slow = 0
  let frames = 0
  let last = 0
  function frame(seconds) {
    if (!want.show) return
    // About 60 pictures a second are enough, also on screens that ask for 144.
    const delta = (seconds - last) * 1000
    if (delta < 12) return
    last = seconds
    if (stale) {
      stale = false
      fresh = true
      resize()
    }
    if (!view.w) return
    queue.shift()?.()
    const dt = Math.min(delta, 100) / 1000
    const ease = 1 - Math.exp(-dt * 7)
    now.at = Math.abs(want.at - now.at) < 0.0005 ? want.at : mix(now.at, want.at, ease)
    now.open.forEach((v, i) => (now.open[i] = mix(v, want.open[i], ease)))
    now.mx = mix(now.mx, mouse.x, 1 - Math.exp(-dt * 4))
    now.my = mix(now.my, mouse.y, 1 - Math.exp(-dt * 4))

    const k = clamp(Math.floor(now.at), 0, items.length - 1)
    const u = now.at - k
    const box = k === LAST && form.slot ? form.slot.getBoundingClientRect() : null
    for (const s of stacks) s.root.visible = false
    ring.root.visible = k === 0
    let [cx, up] = [view.spot[0], view.spot[1] + want.lift]
    let eye = [0, 0.42 + now.my * 0.25, view.dist]
    let look = -0.03
    if (k === 0) {
      // The first project flies out of the ring and lands exactly where its stack is waiting.
      const turn = -0.1 + sway() + now.mx * 0.16
      ring.pose(Math.min(delta, 250) / 1000, now.intro, u, { x: Math.sin(turn) * 0.075, z: view.dist * 0.27 + Math.cos(turn) * 0.075, turn })
      if (u > 0.86) pose(1, 0, smooth(0.86, 0.93, u)).root.visible = true
      const c = ring.camera(want.frame, 2 * Math.tan((FOV * Math.PI) / 360), view.h)
      const pitch = c.pitch + now.my * 0.03
      const t = smooth(0, 0.86, u)
      cx = mix(0.5, cx, t)
      up = mix(c.up, up, t)
      eye = [now.mx * 0.5 * (1 - t), mix(c.look + Math.sin(pitch) * c.dist, eye[1], t), mix(Math.cos(pitch) * c.dist, eye[2], t)]
      look = mix(c.look, look, t)
    } else if (box) poseForm(box, dt).root.visible = true
    else {
      pose(k, u).root.visible = true
      if (u > 0.001 && k + 1 < items.length) pose(k + 1, u - 1).root.visible = true
    }
    load(k + 1)
    forget(new Set([k - 1, k, k + 1, k + 2]))

    // On a phone the pictures are drawn as sharp as its screen can show as soon as they stand still, and after that not again until something moves.
    const row = pictured(k, box)
    quiet = (change(row, before) * 16) / delta < 0.0012 ? quiet + 1 : 0
    before = row
    const dpr = quiet > 2 ? view.full : view.dpr
    if (renderer.dpr !== dpr) sharpen(dpr)
    else if (!fresh && change(row, drawn) < 0.0002) return
    fresh = false
    drawn = row

    if (!box) {
      // Shifts the picture like a view camera, so the stack stays free of wide-angle distortion.
      camera.projectionMatrix[8] = -(2 * cx - 1)
      camera.projectionMatrix[9] = 1 - 2 * up
      programs.ground.uniforms.uSpot.value = [cx, up]
      camera.position.set(...eye)
      camera.lookAt([0, look, 0])
    }
    programs.ground.uniforms.uGlow.value = k === 0 ? 0 : Math.max(...stackOf(k).sheets.map((s) => s.flare))
    renderer.render({ scene, camera, frustumCull: false })
    canvas.dataset.drawn = 'true'
    if (box) layForm(stackOf(LAST), box)

    // Too slow for this device: draw fewer pixels.
    if (dpr === view.dpr && ++frames > 12) {
      slow = mix(slow || 16, Math.min(delta, 120), 0.08)
      if (slow > 28 && view.dpr > least) {
        view.dpr = Math.max(least, view.dpr * (delta > 60 ? 0.6 : 0.8))
        slow = 0
        frames = 0
        stale = true
      }
    }
  }
  gsap.ticker.add(frame)

  const point = new Vec3()
  const ray = new Vec3()
  /** Whether a spot on the page lies on this sheet. */
  function hits(face, x, y) {
    point.set(0, 0, 0).applyMatrix4(camera.worldMatrix)
    ray.set((x / view.w) * 2 - 1, 1 - (y / view.h) * 2, 0.5)
    camera.unproject(ray)
    const back = new Mat4().inverse(face.worldMatrix)
    point.applyMatrix4(back)
    ray.applyMatrix4(back)
    const t = point.z / (point.z - ray.z)
    const u = (point.x + (ray.x - point.x) * t) / 1.6 + 0.5
    const v = point.y + (ray.y - point.y) * t + 0.5
    return u > 0 && u < 1 && v > 0 && v < 1
  }

  /** Starts an animation that ends early if the stack has to show something else. */
  const run = (stack, animation) => (stack.running = [...stack.running.filter((r) => r.isActive()), animation])

  /** Lights a sheet up where the request meets it. */
  function touch(k, i, [x, y]) {
    const stack = stackOf(k)
    if (stack.item !== k) return
    const s = stack.sheets[i]
    s.hit = [x, y]
    run(stack, gsap.timeline().fromTo(s, { ring: 0.001, flare: 1 }, { ring: 1, duration: 1.1, ease: 'power2.out' }).to(s, { flare: 0, duration: 1.4, ease: 'power2.out' }, 0).set(s, { ring: 0 }, 1.1))
  }

  return {
    want,
    touch,
    mouse,
    /** The ring of projects: which one is under the pointer, which one is in front, and turning it by hand. */
    ring: {
      under: (x, y) => (now.at < 0.05 ? (ring.reachable().find((p) => hits(p.face, x, y))?.i ?? -1) : -1),
      front: ring.front,
      hold: (i) => (ring.held = i),
      grab: ring.grab,
      drag: (px) => ring.drag(px, want.frame.unit),
    },
    /** Moves the light from one sheet to another. 0 is the screen, 1 the API, 2 the database. */
    travel(k, from, to, [x, y], seconds = 0.6) {
      const stack = stackOf(k)
      if (stack.item !== k) return
      const { beam } = stack
      Object.assign(beam, { x, y, way: Math.sign(to - from), on: 1 })
      run(stack, gsap.timeline().fromTo(beam, { head: from / 2 }, { head: to / 2, duration: seconds, ease: 'power1.inOut' }).to(beam, { on: 0, duration: 0.25 }))
    },
    redraw(k, sheets) {
      const entry = loaded.get(k)
      if (!entry) return
      fresh = true
      for (const [name, image] of Object.entries(sheets)) {
        const t = entry.sheets[name]
        if (!t) continue
        t.image = image
        t.needsUpdate = true
      }
    },
    /** Puts everything in place without moving there, for changes nobody can see. */
    jump() {
      now.at = want.at
      now.open = [...want.open]
      now.face = 0
    },
    begin() {
      if (now.intro === 0) gsap.to(now, { intro: 1, duration: 2.2, ease: 'power3.inOut' })
    },
    stop() {
      gsap.ticker.remove(frame)
      watch.disconnect()
      forget(new Set())
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}

/** What every stop on the way shows. */
export const sheetsOf = (project, l) => (small) => ({
  ...(project.screens ? { photo: project.screens[0].src } : { screen: () => draw.signIn(project.name) }),
  api: () => draw.api(l.api, l.routes, small),
  data: () => draw.data(l.data, l.models, small),
})
