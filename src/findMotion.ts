import { clamp, delta, wrap } from './sightProjection'
import type { Places } from './liveDiscovery'

// Sample the compass at its native rate. Ignore an isolated discontinuity
// but accept a confirmed turn, including one through 359° -> 0°.
export function motion() {
  let yaw: number | undefined
  let input: number | undefined
  let spike: number | undefined
  let lastSample = -Infinity
  let lastPaint = -Infinity
  let held: string | undefined
  let pending: string | undefined
  let since = 0
  const bearings = new Map<string, number>()

  function sample(angle: number, now: number) {
    if (input != null && now - lastSample < 200 && Math.abs(delta(angle, input)) > 35 &&
        (spike == null || Math.abs(delta(angle, spike)) > 24)) {
      spike = angle
      return
    }
    lastSample = now
    input = angle
    spike = undefined
  }

  function advance(places: Places, time: number) {
    const dt = clamp(time - lastPaint, 1, 32)
    lastPaint = time
    const target = input ?? 0
    yaw ??= target
    const error = delta(target, yaw)
    // Dampen small tremors, shorten the response during a sweep.
    const tau = 116 - 76 * clamp(Math.abs(error) / 9, 0, 1)
    const step = error * (1 - Math.exp(-dt / tau))
    yaw = wrap(yaw + clamp(step, -.18 * dt, .18 * dt))
    const direction = yaw
    let moving = Math.abs(error) > .04
    const ranked = places.map(place => {
      const previous = bearings.get(place.name) ?? place.bearing
      const gap = delta(place.bearing, previous)
      const next = wrap(previous + clamp(gap * (1 - Math.exp(-dt / 240)), -.045 * dt, .045 * dt))
      bearings.set(place.name, next)
      if (Math.abs(gap) > .04) moving = true
      const angle = delta(next, direction)
      return { ...place, angle, offset: Math.abs(angle) }
    }).sort((a, b) => a.offset - b.offset)

    const best = ranked[0]
    const old = ranked.find(item => item.name === held)
    const keep = old && old.offset < 10 && old.offset < best.offset + 4
    const candidate = best?.offset <= 6.5 ? best : undefined
    if (keep) {
      pending = undefined
    } else {
      held = undefined
      if (candidate?.name !== pending) {
        pending = candidate?.name
        since = time
      }
      if (pending && time - since >= 100) {
        held = pending
        pending = undefined
      }
    }

    // One leading dot. As it approaches the centre, reduce other marks
    // to zero diameter. No marker is reassigned to a different building.
    const lead = keep ? old : best
    const sizes = new Map<string, number>()
    if (lead) {
      const f = held ? 0 : clamp((lead.offset - 6.5) / 14, 0, 1)
      const away = f * f * (3 - 2 * f)
      sizes.set(lead.name, 26 - 13 * away)
      const other = ranked.find(p => p.angle * lead.angle < 0 && p.offset < 160)
      if (other && away > 0) sizes.set(other.name, 13 * away)
    }
    return { ranked, sizes, held, moving: moving || !!pending, dt, direction }
  }
  return { sample, advance }
}

// A continuous horizontal mapping, with room for the dot at either edge.
export function position(angle: number, width: number) {
  return (width / 2 - 28) * Math.tanh(angle / 42)
}
