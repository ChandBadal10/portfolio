// Archivo has a width axis from 62 to 125. These helpers find the width setting
// that makes a word fill an exact space, so letters can squeeze to let something in.

export const NARROW = 62
export const WIDE = 125
const STOPS = [62, 75, 87.5, 100, 112.5, 125]

/** Width of each letter at every stop, in em. */
export function measure(letters) {
  const probe = document.createElement('span')
  probe.className = 'name-letter'
  probe.style.cssText = 'position:absolute;visibility:hidden;font-size:200px'
  document.body.append(probe)
  const table = new Map()
  for (const letter of new Set(letters)) {
    probe.textContent = letter
    table.set(
      letter,
      STOPS.map((stop) => {
        probe.style.fontVariationSettings = `'wdth' ${stop}`
        return probe.getBoundingClientRect().width / 200
      }),
    )
  }
  probe.remove()
  return table
}

/** Empty space at the outer sides of a word, in em, narrow and normal, so it can line up with the page margin. */
export function bearings(word) {
  const pen = document.createElement('canvas').getContext('2d')
  return ['extra-condensed', 'normal'].map((stretch) => {
    pen.font = "760 200px 'Archivo Variable'"
    pen.fontStretch = stretch
    const last = pen.measureText(word.at(-1))
    return [-pen.measureText(word[0]).actualBoundingBoxLeft / 200, (last.width - last.actualBoundingBoxRight) / 200]
  })
}

/** The bearing on one side (0 left, 1 right) for a letter at this width setting. */
export const bearing = ([narrow, normal], side, setting) => narrow[side] + ((normal[side] - narrow[side]) * (setting - 62.5)) / 37.5

const clamp = (v) => Math.min(WIDE, Math.max(NARROW, v))

function widthAt(widths, setting) {
  const i = Math.min(STOPS.length - 2, STOPS.findLastIndex((stop) => stop <= setting))
  const t = (setting - STOPS[i]) / (STOPS[i + 1] - STOPS[i])
  return widths[i] + (widths[i + 1] - widths[i]) * t
}

export const total = (table, word, setting) => [...word].reduce((sum, l) => sum + widthAt(table.get(l), setting), 0)

/** One width setting per letter so the word is `space` em wide. `heat` makes some letters wider than the rest. */
export function fit(table, word, heat, space) {
  const letters = [...word]
  let low = NARROW - 60
  let high = WIDE
  for (let n = 0; n < 16; n++) {
    const mid = (low + high) / 2
    const sum = letters.reduce((s, l, i) => s + widthAt(table.get(l), clamp(mid + heat[i] * 60)), 0)
    if (sum > space) high = mid
    else low = mid
  }
  return letters.map((_, i) => clamp(low + heat[i] * 60))
}
