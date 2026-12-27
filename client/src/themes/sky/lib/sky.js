import { calm } from '../../../lib/motion'
import { blend, css, PHASES } from './phases'
import { fragment, VERTEX } from './shader'

// Shared between the two canvases. Sections write to it, the loop reads from it.
export const sky = {
  look: PHASES.moonrise,
  cover: 0, // 1 hides the whole screen behind cloud, used for the opening
  moonAge: 0.5, // 0 new, 0.5 full
  tonight: 0.5, // the real moon, shown in the last section
  frontVisible: true,
  covered: false, // true while the project panels hide the sky
}

const uniforms = [
  'uRes', 'uMoon', 'uSun', 'uDrift', 'uTime', 'uCover', 'uStars', 'uCloud', 'uRange', 'uMoonR', 'uMoonA', 'uSunA',
  'uMoonAge', 'uTop', 'uMid', 'uBot', 'uLit', 'uShade', 'uSnow', 'uRock', 'uHill', 'uWind', 'uNoise',
]

function createLayer(canvas, front) {
  const gl = canvas.getContext('webgl', { alpha: front, antialias: false, depth: false, powerPreference: 'high-performance' })
  if (!gl) return null

  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment(front)]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.warn(gl.getShaderInfoLog(shader))
      return null
    }
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'a')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  // Seeded, so the sky has the same clouds and the same peaks on every visit.
  let seed = 20
  const noise = new Uint8Array(256 * 256 * 4).map(() => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed >>> 24
  })
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, noise)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

  const at = Object.fromEntries(uniforms.map((name) => [name, gl.getUniformLocation(program, name)]))

  return {
    draw({ time, drift, wind, scale }) {
      const width = Math.max(1, Math.round(canvas.clientWidth * scale))
      const height = Math.max(1, Math.round(canvas.clientHeight * scale))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        gl.viewport(0, 0, width, height)
      }
      const s = sky.look
      gl.uniform2f(at.uRes, width, height)
      gl.uniform2fv(at.uMoon, width < height * 0.8 ? s.moonTall : s.moon)
      gl.uniform2fv(at.uSun, s.sun)
      gl.uniform2fv(at.uDrift, drift)
      gl.uniform1f(at.uTime, time)
      gl.uniform1f(at.uCover, sky.cover)
      gl.uniform1f(at.uStars, s.stars)
      gl.uniform1f(at.uCloud, s.cloud)
      gl.uniform1f(at.uRange, s.range)
      gl.uniform1f(at.uMoonR, s.moonR)
      gl.uniform1f(at.uMoonA, s.moonA)
      gl.uniform1f(at.uSunA, s.sunA)
      gl.uniform1f(at.uMoonAge, sky.moonAge)
      gl.uniform3fv(at.uTop, s.top)
      gl.uniform3fv(at.uMid, s.mid)
      gl.uniform3fv(at.uBot, s.bot)
      gl.uniform3fv(at.uLit, s.lit)
      gl.uniform3fv(at.uShade, s.shade)
      gl.uniform3fv(at.uSnow, s.snow)
      gl.uniform3fv(at.uRock, s.rock)
      gl.uniform3fv(at.uHill, s.hill)
      gl.uniform4fv(at.uWind, wind)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}

// Blend the look of the sky from whichever section is arriving.
function readScroll(sections) {
  const vh = innerHeight
  let from = sections[0]?.dataset.sky ?? 'moonrise'
  let to = from
  let t = 0
  for (const section of sections) {
    const top = section.getBoundingClientRect().top
    if (top > vh) break
    from = to
    to = section.dataset.sky
    // A cut happens out of sight, while the section before still covers the sky.
    t = 'skyCut' in section.dataset ? 1 : Math.min(1, (vh - top) / (vh * 0.85))
    if (t >= 1) from = to
  }
  const eased = t * t * (3 - 2 * t)
  sky.look = blend(from, to, eased)
  sky.moonAge = to === 'dusk' ? sky.tonight : 0.5
}

export function startSky(backCanvas, frontCanvas) {
  const back = createLayer(backCanvas, false)
  const front = createLayer(frontCanvas, true)
  const sections = [...document.querySelectorAll('[data-sky]')]
  const still = calm()

  // The last few pointer positions, each fading out, so clouds close slowly behind it.
  const wind = new Float32Array(32)
  const pointer = { x: 0.5, y: 0.5, moved: false }
  let slot = 0
  const onMove = (e) => {
    pointer.x = e.clientX / innerWidth
    pointer.y = 1 - e.clientY / innerHeight
    pointer.moved = true
  }
  addEventListener('pointermove', onMove, { passive: true })

  let frame = 0
  let last = performance.now()
  let clock = 40
  let quality = Math.min(devicePixelRatio || 1, 1.5) * 0.72
  let slow = 0
  let sinceGust = 0
  let scrollShift = scrollY
  let dirty = true
  const wake = () => (dirty = true)
  addEventListener('resize', wake)
  addEventListener('scroll', wake, { passive: true })

  const tick = (now) => {
    frame = requestAnimationFrame(tick)
    const dt = Math.min((now - last) / 1000, 0.1)
    last = now
    if (still && !dirty) return
    dirty = false
    if (!still) clock += dt

    readScroll(sections)
    const root = document.documentElement.style
    root.setProperty('--sky-top', css(sky.look.top))
    root.setProperty('--sky-bot', css(sky.look.bot))

    for (let i = 0; i < 8; i++) wind[i * 4 + 2] *= Math.exp(-dt * 1.1)
    sinceGust += dt
    if (pointer.moved && sinceGust > 0.05) {
      wind.set([pointer.x, pointer.y, 0.75, 0], slot * 4)
      slot = (slot + 1) % 8
      pointer.moved = false
      sinceGust = 0
    }

    scrollShift += (scrollY - scrollShift) * Math.min(1, dt * 6)
    const drift = [(pointer.x - 0.5) * 0.05, (scrollShift / innerHeight) * -0.16]

    // Step the resolution down on machines that cannot keep up. Clouds are soft, so it barely shows.
    slow = dt > 0.021 ? slow + 1 : Math.max(0, slow - 0.5)
    if (slow > 24 && quality > 0.5) {
      quality *= 0.8
      slow = 0
    }

    if (!sky.covered) back?.draw({ time: clock, drift, wind, scale: quality })
    if (sky.frontVisible) front?.draw({ time: clock, drift, wind, scale: quality * 0.62 })
  }
  frame = requestAnimationFrame(tick)

  return () => {
    cancelAnimationFrame(frame)
    removeEventListener('pointermove', onMove)
    removeEventListener('resize', wake)
    removeEventListener('scroll', wake)
  }
}
