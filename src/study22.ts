import { openFinder } from './findView'
import type { Frame } from './findView'
import { clamp } from './sightProjection'
import './study22.css'

// Diameter indicates how far to turn. Only the settled dot gets a name.
function hint(offset: number) {
  return 5 + 5 * clamp(1 - offset / 75, 0, 1)
}

function horizon({ ranked, held }: Frame) {
  const sizes = new Map<string, number>()
  const lead = ranked.find(p => p.name === held) ?? ranked[0]
  if (!lead) return sizes

  // Leave the centre open when nothing is ahead. Keep a small cue for
  // sparse areas, shrinking it to zero as the bearing crosses behind us.
  const front = clamp((18 - lead.offset) / 9, 0, 1)
  const rear = clamp((180 - lead.offset) / 12, 0, 1)
  sizes.set(lead.name, held ? 18 : (hint(lead.offset) + 3 * front) * rear)

  for (const side of [-1, 1]) {
    // Treat very close bearings as one direction. Do not move them apart
    // or shift them vertically to make space.
    const next = ranked.find(p => p.angle * side > 0 &&
      Math.abs(p.angle - lead.angle) >= 7)
    if (!next) continue
    const sameSide = lead.angle * side > 0
    const visibility = clamp((110 - next.offset) / 25, 0, 1)
    const size = hint(next.offset) * visibility * (sameSide ? front : 1)
    if (size > 0) sizes.set(next.name, size)
  }
  return sizes
}

openFinder(horizon)
