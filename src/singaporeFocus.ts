import coast from './data/share-record-coastline-sla.json'
import type { ImageSource, Map as MapLibreMap } from 'maplibre-gl'

// A soft editorial focus, NOT a territorial boundary. Coordinates encompass
// the normal overview at the minimum zoom. No extra geographic dataset.
export const focusBounds = { west: 101, east: 106.6, south: -1.2, north: 4.0 }
const center = { lng: 103.83, lat: 1.338 }
const radius = { lng: 0.255, lat: 0.137 }
const fadeWidth = 0.85
export const singaporeFocusLayerId = 'study-singapore-focus'
const sourceId = 'study-singapore-focus-image'

export function singaporeFocusAlpha(lng: number, lat: number): number {
  const distance = Math.hypot((lng - center.lng) / radius.lng, (lat - center.lat) / radius.lat)
  const t = Math.max(0, Math.min(1, (distance - 0.88) / fadeWidth))
  return t * t * (3 - 2 * t)
}

const mercatorY = (lat: number) => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360))
const inverseMercatorY = (y: number) => (2 * Math.atan(Math.exp(y)) - Math.PI / 2) * 180 / Math.PI
const coordinates: [[number, number], [number, number], [number, number], [number, number]] = [
  [focusBounds.west, focusBounds.north], [focusBounds.east, focusBounds.north],
  [focusBounds.east, focusBounds.south], [focusBounds.west, focusBounds.south],
]
const imageCache = new Map<string, string>()
function focusImage(color: string): string {
  const cached = imageCache.get(color)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Focus image canvas unavailable')
  const data = ctx.createImageData(canvas.width, canvas.height)
  const channels = [1, 3, 5].map(offset => Number.parseInt(color.slice(offset, offset + 2), 16))
  const north = mercatorY(focusBounds.north)
  const south = mercatorY(focusBounds.south)
  for (let y = 0; y < canvas.height; y++) {
    const lat = inverseMercatorY(north + (south - north) * (y + 0.5) / canvas.height)
    for (let x = 0; x < canvas.width; x++) {
      const lng = focusBounds.west + (focusBounds.east - focusBounds.west) * (x + 0.5) / canvas.width
      const i = (y * canvas.width + x) * 4
      data.data[i] = channels[0]
      data.data[i + 1] = channels[1]
      data.data[i + 2] = channels[2]
      data.data[i + 3] = Math.round(singaporeFocusAlpha(lng, lat) * 255)
    }
  }
  ctx.putImageData(data, 0, 0)
  const url = canvas.toDataURL('image/png')
  imageCache.set(color, url)
  return url
}

const activeColor = new WeakMap<MapLibreMap, string>()

// Install above the provider geography and labels, before MRT and architecture.
// At close zoom, remove the editorial emphasis so surrounding streets stay legible.
export function applySingaporeFocus(map: MapLibreMap, color: string): void {
  applyRegionStudy(map)
  if (activeColor.get(map) === color && map.getLayer(singaporeFocusLayerId)) return
  const url = focusImage(color)
  const source = map.getSource(sourceId) as ImageSource | undefined
  if (source) {
    source.updateImage({ url, coordinates })
  } else {
    map.addSource(sourceId, { type: 'image', url, coordinates })
  }
  if (!map.getLayer(singaporeFocusLayerId)) {
    map.addLayer({
      id: singaporeFocusLayerId,
      type: 'raster',
      source: sourceId,
      paint: {
        'raster-opacity': ['interpolate', ['linear'], ['zoom'], 9, 0.63, 11, 0.58, 12, 0.35, 13.5, 0],
        'raster-fade-duration': 0,
        'raster-resampling': 'linear',
      },
    }, map.getLayer('building-hit-targets') ? 'building-hit-targets' : undefined)
  }
  activeColor.set(map, color)
}

// Study only. The shore is from SLA. Interior divisions are sketches, not administrative boundaries.
function applyRegionStudy(map: MapLibreMap) {
  const id = 'archimap-regions-01'
  if (map.getLayer(id) || new URLSearchParams(location.search).get('regions') === '0') return
  const [west,south,east,north] = coast.bbox
  const canvas = document.createElement('canvas')
  canvas.width = 1536
  canvas.height = 960
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const draw = (ring:number[][]) => {
    ring.forEach(([lon,lat],i) => {
      const x = (lon-west)/(east-west)*canvas.width
      const y = (mercatorY(north)-mercatorY(lat))/(mercatorY(north)-mercatorY(south))*canvas.height
      if (i===0) ctx.moveTo(x,y)
      else ctx.lineTo(x,y)
    })
    ctx.closePath()
  }
  for (const {geometry} of coast.features) {
    const parts = (geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates) as number[][][][]
    for (const part of parts) {
      ctx.beginPath()
      part.forEach(draw)
      ctx.fillStyle='#58a9b7'
      ctx.fill('evenodd')
    }
  }
  ctx.globalCompositeOperation='source-atop'
  const fill = (color:string,ring:number[][]) => {
    ctx.beginPath()
    draw(ring)
    ctx.fillStyle=color
    ctx.fill()
  }
  fill('#da819e',[[103.69,1.49],[104.06,1.49],[104.06,1.17],[103.815,1.17],[103.778,1.341],[103.755,1.373],[103.744,1.406],[103.69,1.423]])
  fill('#77b578',[[103.903,1.49],[104.06,1.49],[104.06,1.17],[103.85,1.17],[103.849,1.344],[103.833,1.37],[103.858,1.387],[103.879,1.401]])
  fill('#ef955f',[[103.98,1.399],[104.06,1.399],[104.06,1.17],[103.872,1.17],[103.886,1.308],[103.902,1.339],[103.947,1.364]])
  fill('#e2bd49',[[103.728,1.17],[103.745,1.284],[103.773,1.316],[103.778,1.341],[103.816,1.355],[103.849,1.344],[103.881,1.334],[103.902,1.339],[103.886,1.308],[103.872,1.17]])
  if (!map.getSource(id)) map.addSource(id,{type:'image',url:canvas.toDataURL(),coordinates:[
    [west,north],[east,north],[east,south],[west,south],
  ]})
  const before = map.getStyle().layers.find(l=>l.type==='symbol' || l.id===singaporeFocusLayerId)
  map.addLayer({id,type:'raster',source:id,maxzoom:13,paint:{
    'raster-opacity':['interpolate',['linear'],['zoom'],9,0.54,10,0.5,11,0.34,12,0.14,13,0],
    'raster-fade-duration':0,
  }},before?.id)
}
