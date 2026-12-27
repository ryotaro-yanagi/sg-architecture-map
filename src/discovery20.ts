import { delta, radians, wrap } from './sightProjection'
import type { Point } from './sightProjection'

export function heading(event: DeviceOrientationEvent, rotation: number) {
  const compass = event as DeviceOrientationEvent & {
    webkitCompassHeading?: number
    webkitCompassAccuracy?: number
  }
  const h = compass.webkitCompassHeading
  if (h != null && h >= 0 && (compass.webkitCompassAccuracy ?? 0) >= 0) return wrap(h + rotation)

  const { alpha, beta, gamma } = event
  if (alpha == null || !(event.absolute || event.type === 'deviceorientationabsolute')) return NaN
  if (beta == null || gamma == null) return wrap(rotation - alpha)
  // Project the rear camera's -Z axis onto the horizontal plane.
  const x = -Math.sin(gamma * radians)
  const y = Math.sin(beta * radians) * Math.cos(gamma * radians)
  return Math.hypot(x, y) < 0.1 ? wrap(rotation - alpha) : wrap(Math.atan2(x, y) / radians - alpha)
}

type Site = { name: string; coordinates: Point }
export function around(origin: Point, sites: Site[]) {
  const lat = origin[1] * radians
  const sorted = sites.map(({ name, coordinates: [lng, latitude] }) => {
    const other = latitude * radians
    const d = (lng - origin[0]) * radians
    const x = Math.sin(d) * Math.cos(other)
    const y = Math.cos(lat) * Math.sin(other) - Math.sin(lat) * Math.cos(other) * Math.cos(d)
    const z = Math.sin(lat) * Math.sin(other) + Math.cos(lat) * Math.cos(other) * Math.cos(d)
    return { name, distance: 6371000 * Math.atan2(Math.hypot(x, y), z), bearing: wrap(Math.atan2(x, y) / radians) }
  }).sort((a, b) => a.distance - b.distance)
  // Beyond Singapore, a single real bearing avoids stacking the whole catalogue.
  const nearby = sorted.filter(s => s.distance <= 1500)
  return nearby.length ? nearby : sorted.slice(0, sorted[0]?.distance > 40000 ? 1 : 5)
}

export function discover(sites: ReturnType<typeof around>, yaw: number, held?: string) {
  const candidates = sites.map(site => ({ ...site, angle: delta(site.bearing, yaw) }))
    .sort((a,b) => Math.abs(a.angle) - Math.abs(b.angle))
  const previous = candidates.find(c => c.name === held)
  const best = candidates[0]
  // Keep a name through slight hand movements, including across north.
  const focus = previous && Math.abs(previous.angle) <= 9 && Math.abs(previous.angle) <= Math.abs(best.angle) + 3
    ? previous : best && Math.abs(best.angle) <= 6 ? best : undefined
  const side = (sign: number) => candidates.find(c =>
    c !== focus && c.angle * sign > 0 && (!focus || Math.abs(c.angle - focus.angle) > 9))
  return { focus, left: side(-1), right: side(1) }
}

export function range(m: number) {
  if (m < 995) return Math.round(m / 10) * 10 + ' m'
  return (m / 1000).toFixed(m < 10000 ? 1 : 0) + ' km'
}
