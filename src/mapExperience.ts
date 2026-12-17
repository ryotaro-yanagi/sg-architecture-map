import type { CollectionSnapshot } from './collectionState'

export type ExperienceMode = 'browse' | 'explore' | 'trace' | 'voices'
export type MapVoice = Readonly<{ id: string; coordinates: [number, number]; text: string; title?: string }>
type Place = Readonly<{ id: string; coordinates: [number, number] }>
export const VOICE_KEY = 'sgm-map-voices-v1'
export const VOICE_LIMIT = 80
export const VOICE_TEXT_LIMIT = 1200
export const PLACE_TITLE_LIMIT = 80
const empty = (): GeoJSON.FeatureCollection => ({ type: 'FeatureCollection', features: [] })
const validCoordinates = (value: unknown): value is [number, number] => Array.isArray(value) && value.length === 2 && value.every(v => typeof v === 'number' && Number.isFinite(v)) && Math.abs(value[0]) <= 180 && Math.abs(value[1]) <= 90
export function readMapVoices(storage: Pick<Storage,'getItem'>): MapVoice[] {
  try {
    const raw: unknown = JSON.parse(storage.getItem(VOICE_KEY) ?? '[]')
    if (!Array.isArray(raw)) return []
    const ids = new Set<string>()
    return raw.filter((v): v is MapVoice => !!v && typeof v.id === 'string' && v.id.length > 0 && validCoordinates(v.coordinates) && typeof v.text === 'string' && (v.title === undefined ? !!v.text.trim() : typeof v.title==='string' && v.title.length<=PLACE_TITLE_LIMIT) && v.text.length <= VOICE_TEXT_LIMIT && !ids.has(v.id) && !!ids.add(v.id)).slice(0,VOICE_LIMIT)
  } catch { return [] }
}
export function writeMapVoices(storage: Pick<Storage,'setItem'>, voices: readonly MapVoice[]): boolean {
  try { storage.setItem(VOICE_KEY, JSON.stringify(voices)); return true } catch { return false }
}
// Show all visited points. Link only adjacent dates with one known place each;
// same-day and undated records do not establish a trustworthy visit order.
// These lines express temporal relations, never GPS tracks or walking routes.
export function createExperienceFeatures(mode: ExperienceMode, places: readonly Place[], snapshot: CollectionSnapshot, voices: readonly MapVoice[]): GeoJSON.FeatureCollection {
  const result = empty()
  if (mode === 'browse') return result
  if (mode === 'voices') {
    for (const voice of voices) result.features.push({ type:'Feature', geometry:{type:'Point',coordinates:voice.coordinates}, properties:{kind:'voice',id:voice.id,text:voice.title??voice.text} })
    return result
  }
  const groups = new Map<string,Place[]>()
  for (const place of places) {
    const state = snapshot.buildings[place.id]
    if (!state || (mode === 'explore' ? !state.saved : !state.visited)) continue
    result.features.push({type:'Feature',geometry:{type:'Point',coordinates:place.coordinates},properties:{kind:mode,id:place.id}})
    if (mode === 'trace' && state.visitDate) groups.set(state.visitDate,[...(groups.get(state.visitDate) ?? []),place])
  }
  const dates = [...groups.keys()].sort()
  for(let i=1;i<dates.length;i++){
    const a=groups.get(dates[i-1])!, b=groups.get(dates[i])!
    if(a.length===1 && b.length===1) result.features.push({type:'Feature',geometry:{type:'LineString',coordinates:[a[0].coordinates,b[0].coordinates]},properties:{kind:'trace-line'}})
  }
  return result
}

// Refuse one-tap marking when the camera is too far away or a second point is
// almost as close. The caller retains the identification preview in that case.
export function canMarkDirectly(zoom: number, distances: readonly number[], minimumZoom = 13.5): boolean {
  const first = distances[0], second = distances[1]
  return zoom >= minimumZoom && first !== undefined && first <= 16 && (second === undefined || second-first >= 8)
}
