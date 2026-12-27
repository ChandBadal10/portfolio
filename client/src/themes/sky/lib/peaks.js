// Turns repos into mountains. Area, not height, stands for code size: width and
// height both follow the square root, so twice the code is twice the mountain.

function randomFrom(text) {
  let h = 2166136261
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

const path = (points) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`

// A line from a to b that wanders sideways a little, like a ridge.
function ridge([ax, ay], [bx, by], steps, wobble, random) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps
    const off = i === 0 || i === steps ? 0 : (random() - 0.5) * wobble
    return [ax + (bx - ax) * t + off, ay + (by - ay) * t + off * 0.35]
  })
}

export function layoutPeaks(repos, width, height) {
  const biggest = Math.max(...repos.map((r) => r.bytes))
  const maxH = height * 0.8
  const maxW = Math.min(width * 0.46, maxH * 1.5)
  const sizes = repos.map((r) => Math.sqrt(r.bytes / biggest))

  // Bigger mountains get more room along the ground.
  const room = sizes.map((s) => 0.3 + s)
  const total = room.reduce((a, b) => a + b, 0)
  let used = 0

  const peaks = repos.map((repo, i) => {
    const s = sizes[i]
    const random = randomFrom(repo.name)
    const w = s * maxW
    const h = s * maxH
    const x = width * 0.05 + ((used + room[i] / 2) / total) * width * 0.9
    used += room[i]

    const apex = [x, height - h]
    const left = [x - w / 2, height + 2]
    const right = [x + w / 2, height + 2]
    const foot = [x - w * (0.02 + random() * 0.14), height + 2]
    const steps = s > 0.4 ? 9 : s > 0.2 ? 6 : 4
    const west = ridge(apex, left, steps, w * 0.075, random)
    const east = ridge(apex, right, steps, w * 0.075, random)
    const spine = ridge(apex, foot, steps, w * 0.13, random)

    // Snow follows the same edges down to the snow line, then breaks into teeth.
    const cap = Math.max(1, Math.round(steps * 0.34))
    const teeth = (from, to, n) =>
      ridge(from, to, n, 0, random).map(([px, py], k) => (k === 0 || k === n ? [px, py] : [px, py + (k % 2 ? h * 0.075 : -h * 0.045)]))

    return {
      repo,
      x,
      y: height - h,
      size: s,
      shade: path([...west, foot, ...spine.slice(0, -1).reverse()]),
      light: path([...east, foot, ...spine.slice(0, -1).reverse()]),
      snowShade: path([...west.slice(0, cap + 1), ...teeth(west[cap], spine[cap], 4).slice(1), ...spine.slice(1, cap).reverse()]),
      snowLight: path([...east.slice(0, cap + 1), ...teeth(east[cap], spine[cap], 4).slice(1), ...spine.slice(1, cap).reverse()]),
    }
  })

  // Largest at the back.
  return peaks.sort((a, b) => b.size - a.size)
}
