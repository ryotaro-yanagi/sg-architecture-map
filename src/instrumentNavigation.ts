/** Projected map points, not a suggested itinerary or ranked recommendation. */
export type ProjectedPlace = Readonly<{ id: string; x: number; y: number }>
export type ViewingBounds = Readonly<{ left: number; right: number; top: number; bottom: number }>
export const instrumentModes = ['explore', 'trace', 'voices'] as const
export type InstrumentMode = typeof instrumentModes[number]

export function visiblePlaceOrder(points: readonly ProjectedPlace[], bounds: ViewingBounds): string[] {
  const {left,right,top,bottom} = bounds
  if (right <= left || bottom <= top) return []
  // Read the map left to right, with a stable tie-break for overlapping dots.
  return points.filter(p => Number.isFinite(p.x) && Number.isFinite(p.y) &&
    p.x >= left && p.x <= right && p.y >= top && p.y <= bottom)
    .sort((a,b) => a.x-b.x || a.y-b.y || a.id.localeCompare(b.id)).map(p=>p.id)
}
export function advancePlace(ids: readonly string[], current: string | null, direction: 1 | -1): string | null {
  if (!ids.length) return null
  const index = current === null ? -1 : ids.indexOf(current)
  return index < 0 ? ids[direction === 1 ? 0 : ids.length-1] : ids[(index+direction+ids.length)%ids.length]
}
export function adjacentTool(mode: InstrumentMode, direction: 1 | -1): InstrumentMode {
  return instrumentModes[(instrumentModes.indexOf(mode)+direction+instrumentModes.length)%instrumentModes.length]
}
export const classifyGesture = (dx: number, dy: number, mode: InstrumentMode): 'tap' | 'previous' | 'next' | 'drop' | 'cancel' => {
  if (Math.hypot(dx,dy) < 12) return 'tap'
  if (mode === 'explore') return Math.abs(dx) >= 28 && Math.abs(dx) > Math.abs(dy)*1.25 ? dx < 0 ? 'next' : 'previous' : 'cancel'
  return Math.hypot(dx,dy) >= 28 ? 'drop' : 'cancel'
}
