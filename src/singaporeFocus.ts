import { currentRegions, districts } from './districtTiles'
import rings from './r12.json'
import coast from './data/share-record-coastline-sla.json'
import type { FilterSpecification, ImageSource, Map as MapLibreMap } from 'maplibre-gl'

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
  applyRegionStudy(map, color)
  // The radial mask is only used for older comparison links.
  if (!['03','04'].includes(new URLSearchParams(location.search).get('regions') ?? '')) return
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
// Study 04: sampled from the five numbered discs in NDC's Ginza Sony Park photo.
// Keep the same inks on both base maps. ?regions=03 restores the previous study.
const ginzaInks = { west:'#47C57B', north:'#F178AB', northeast:'#00BAED', east:'#7474D8', central:'#F67A56' }
// Study 09. Sampled spread backgrounds #9dc5bf / #f1d4c1 / #fbe686.
// Keep the five Ginza hue angles, with OKLCH L .79–.862 and C .054–.064.
const printInks = { west:'#a1cbae', north:'#e9b7c9', northeast:'#9acbe0', east:'#b4b7dd', central:'#f8c4b4' }
const regionInks = {
  day:   { west:'#53BFA9', north:'#E886A2', northeast:'#9AC856', east:'#F59B69', central:'#F7C64D' },
  night: { west:'#469C91', north:'#BD6A88', northeast:'#82A957', east:'#CC805A', central:'#C8A044' },
}
const renderedTheme = new WeakMap<MapLibreMap, string>()

function applyRegionStudy(map: MapLibreMap, background: string) {
  const id = 'archimap-regions-01'
  if (new URLSearchParams(location.search).get('regions') === '0') return
  // Use the same hex background as the focus mask, including alternate preview palettes.
  const [r,g,b] = [1,3,5].map(i => parseInt(background.slice(i,i+2),16))
  const theme = (299*r+587*g+114*b < 128000) ? 'night' : 'day'
  const study = new URLSearchParams(location.search).get('regions')
  if (map.getLayer(id) && renderedTheme.get(map) === theme) {
    if (!['03','04','05','06','07','08'].includes(study ?? '')) applyPrint(map,theme === 'night')
    return
  }
  if (!['03','04','05','06','07'].includes(study ?? '')) {
    const paper = study !== '08'
    applyVectorRegions(map,id,paper ? printInks : ginzaInks)
    if (paper) applyPrint(map,theme === 'night')
    applySilhouettes(map, theme === 'night', true)
    renderedTheme.set(map,theme)
    return
  }
  const solid = !['03','04','05'].includes(study ?? '')
  const inks = study === '03' ? regionInks[theme] : ginzaInks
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
      ctx.fillStyle=inks.west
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
  paintDistricts(inks, fill)
  const corners: typeof coordinates = [[west,north],[east,north],[east,south],[west,south]]
  const url = canvas.toDataURL()
  const source = map.getSource(id) as ImageSource | undefined
  if (source) source.updateImage({url, coordinates:corners})
  else map.addSource(id,{type:'image',url,coordinates:corners})
  if (!map.getLayer(id)) {
    const before = map.getStyle().layers.find(l =>
      l.id === 'water' || l.id.startsWith('waterway_') || l.id === 'building' ||
      l.id.startsWith('road_') || l.type === 'symbol' || l.id === singaporeFocusLayerId)
    map.addLayer({id,type:'raster',source:id,paint:{
      'raster-opacity':solid ? 1 : 0.40,
      'raster-fade-duration':0,
    }},before?.id)
  }
  if (solid) applySilhouettes(map, theme === 'night')
  renderedTheme.set(map, theme)
}

// Cover provider detail outside the mapped islands, then restore only the ocean.
// Installed before the app's MRT, architecture and personal records.
function applySilhouettes(map: MapLibreMap, night: boolean, vector = false) {
  const land = 'archimap-context-land'
  const sea = 'archimap-context-sea'
  const grey = night ? '#252525' : '#eeeeee'
  const blue = night ? '#101d32' : vector && new URLSearchParams(location.search).get('regions') !== '08' ? '#d5e3e6' : '#afc5df'
  const previous = new URLSearchParams(location.search).get('regions') === '06'
  if (!map.getSource(land)) {
    const holes = coast.features.flatMap(({geometry:g}) => {
      const parts = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates) as number[][][][]
      return parts.map(part => part[0])
    })
    if (!previous) {
      // Keep the bay, barrage and bridge decks inside the detail window.
      // The original region colour geometry still follows the shore.
      const mainland = holes[0].slice()
      const start = mainland.findIndex(([x,y])=>x>103.87 && x<103.873 && y<1.276)
      const end = mainland.findIndex(([x,y],i)=>i>start && x>103.878 && y<1.284)
      if (start >= 0 && end > start) {
        mainland.splice(start+1,end-start-1,[103.876,1.275])
        holes[0] = mainland
      }
    }
    const frame = [[-180,-85.051129],[180,-85.051129],[180,85.051129],[-180,85.051129],[-180,-85.051129]]
    map.addSource(land, {type:'geojson', tolerance:0, data:{
      type:'Feature', properties:{}, geometry:{type:'Polygon',coordinates:vector ? [frame,detailWindow.slice().reverse()] : [frame,...holes]},
    }})
  }
  if (!map.getLayer(land)) {
    map.addLayer({id:land,type:'fill',source:land,paint:{'fill-color':grey}})
  } else map.setPaintProperty(land,'fill-color',grey)
  if (!map.getLayer(sea)) {
    map.addLayer({id:sea,type:'fill',source:'openmaptiles','source-layer':'water',
      filter:['==',['get','class'],'ocean'],paint:{'fill-color':blue}})
    if (vector) {
      const within = ['within',{type:'Polygon',coordinates:[detailWindow]}] as FilterSpecification
      for (const l of map.getStyle().layers) {
        if (!l.id.startsWith('bridge_') || l.type !== 'line') continue
        const filter = map.getFilter(l.id)
        map.setFilter(l.id, filter == null ? within : ['all',filter,within] as FilterSpecification)
        map.moveLayer(l.id)
      }
    }
    if (!previous) refineDetail(map,vector)
    if (map.getLayer('label_city_singapore')) map.moveLayer('label_city_singapore')
  } else map.setPaintProperty(sea,'fill-color',blue)
}

function refineDetail(map: MapLibreMap, vector = false) {
  const coordinates = coast.features.flatMap(({geometry:g}) =>
    (g.type === 'Polygon' ? [g.coordinates] : g.coordinates) as number[][][][])
  const inside = ['within',vector ? {type:'Polygon',coordinates:[detailWindow]} : {type:'MultiPolygon',coordinates}] as FilterSpecification
  for (const layer of map.getStyle().layers) {
    const id = layer.id
    if (layer.type === 'symbol' && layer.source === 'openmaptiles') {
      const filter = map.getFilter(id)
      map.setFilter(id, filter == null ? inside : ['all', filter, inside] as FilterSpecification)
      // Keep glyphs whole, with place names appearing only at district scale.
      if (id.startsWith('label_') || id === 'airport') {
        const min = Math.max(layer.minzoom ?? 0, id === 'label_village' ? 12 : 11.5)
        if (min < (layer.maxzoom ?? 24)) map.setLayerZoomRange(id,min,layer.maxzoom ?? 24)
        else map.setLayoutProperty(id,'visibility','none')
      }
      map.moveLayer(id)
    }
    if (layer.type !== 'line' || !/^(road|bridge|tunnel)_/.test(id) || id.includes('rail')) continue
    const width = layer.paint?.['line-width']
    if (!Array.isArray(width) || width[0] !== 'interpolate') continue
    const stops: unknown[] = [...width]
    for (let i=4;i<stops.length;i+=2) {
      const value = stops[i]
      if (typeof value === 'number') stops[i] = value * (Number(stops[i-1]) <= 14 ? 0.68 : 0.83)
    }
    map.setPaintProperty(id,'line-width',stops as typeof width)
  }
}

// This display window runs through open water. It is not a territorial boundary.
// Both shore edges and inland water are drawn by the basemap at native tile resolution.
const detailWindow = [[103.594,1.2],[103.678,1.2],[103.7375,1.22],[103.777,1.2225],[103.814,1.229],[103.829,1.2335],[103.913,1.2625],[104.06,1.294],[104.06,1.346],[104.024,1.38],[104.002,1.398],[103.9895,1.4265],[103.9775,1.4245],[103.952,1.4245],[103.934,1.4285],[103.916,1.427],[103.889,1.4295],[103.8835,1.43],[103.8765,1.433],[103.868,1.435],[103.8525,1.459],[103.82,1.477],[103.791,1.472],[103.7825,1.461],[103.7725,1.4505],[103.7515,1.4445],[103.7205,1.4575],[103.694,1.4365],[103.675,1.4315],[103.661,1.4055],[103.647,1.3755],[103.62,1.34],[103.594,1.2785],[103.594,1.2]]
function paintDistricts(inks: typeof ginzaInks, fill:(color:string,ring:number[][])=>void) {
  fill(inks.north,[[103.69,1.49],[104.06,1.49],[104.06,1.17],[103.815,1.17],[103.778,1.341],[103.755,1.373],[103.744,1.406],[103.69,1.423]])
  fill(inks.northeast,[[103.903,1.49],[104.06,1.49],[104.06,1.17],[103.85,1.17],[103.849,1.344],[103.833,1.37],[103.858,1.387],[103.879,1.401]])
  fill(inks.east,[[103.98,1.399],[104.06,1.399],[104.06,1.17],[103.872,1.17],[103.886,1.308],[103.902,1.339],[103.947,1.364]])
  fill(inks.central,[[103.728,1.17],[103.745,1.284],[103.773,1.316],[103.778,1.341],[103.816,1.355],[103.849,1.344],[103.881,1.334],[103.902,1.339],[103.886,1.308],[103.872,1.17]])
}

function applyVectorRegions(map:MapLibreMap,id:string, inks:typeof ginzaInks) {
  if (map.getLayer(id)) return
  const features: Array<{type:'Feature',properties:{ink:string},geometry:{type:'Polygon',coordinates:number[][][]}}> = []
  function add(ink:string,ring:number[][]) {
    features.push({type:'Feature',properties:{ink},geometry:{type:'Polygon',coordinates:[[...ring,ring[0]]]}})
  }
  if (currentRegions()) districts.forEach((key,i)=>add(inks[key],rings[i]))
  else {
    add(inks.west,[[103.58,1.16],[104.07,1.16],[104.07,1.50],[103.58,1.50]])
    paintDistricts(inks,add)
  }
  if (!map.getSource(id)) map.addSource(id,{type:'geojson',tolerance:0,data:{type:'FeatureCollection',features}})
  const before = map.getStyle().layers.find(l=>l.id.startsWith('waterway_') || l.id==='water')
  map.addLayer({id,type:'fill',source:id,paint:{'fill-color':['get','ink'],'fill-antialias':false}},before?.id)
}

// Keep one quiet footprint below the ink so narrow buildings remain legible.
function applyPrint(map: MapLibreMap, night: boolean) {
  const water = night ? '#101d32' : '#d5e3e6'
  for (const layer of map.getStyle().layers) {
    if (layer.id === 'water' && layer.type === 'fill') {
      map.setPaintProperty(layer.id,'fill-color',water)
      map.setPaintProperty(layer.id,'fill-outline-color',water)
    }
    if (layer.id.startsWith('waterway_') && layer.type === 'line')
      map.setPaintProperty(layer.id,'line-color',water)
  }
  const params = new URLSearchParams(location.search)
  if (currentRegions() && !['white','ink'].includes(params.get('roads') ?? '')) applyDistrictRoads(map)
  else if (params.get('regions') === '10') applyRoadStudy10(map, night, params.get('roads'), water)
  else if (params.get('regions') !== '09') applyGroundInk(map, night, params.get('roads'))
  if (!map.getLayer('building')) return
  const mode = new URLSearchParams(location.search).get('print') ?? 'flat'
  const flat = mode === 'flat'
  map.setPaintProperty('building','fill-color',flat ? '#a5a69d' : '#e8e4d9')
  map.setPaintProperty('building','fill-outline-color','rgba(57,58,54,0.36)')
  const id = 'archimap-building-print'
  if (flat || map.getLayer(id)) return
  const tile = document.createElement('canvas')
  const diagonal = mode !== 'horizontal'
  tile.width = tile.height = diagonal ? 16 : 12
  const ctx = tile.getContext('2d')
  if (!ctx) return
  ctx.strokeStyle = '#686d66'
  ctx.lineWidth = 2
  ctx.beginPath()
  if (diagonal) {
    ctx.moveTo(-2,18)
    ctx.lineTo(18,-2)
    ctx.moveTo(-2,2)
    ctx.lineTo(2,-2)
    ctx.moveTo(14,18)
    ctx.lineTo(18,14)
  } else {
    ctx.moveTo(0,6)
    ctx.lineTo(12,6)
  }
  ctx.stroke()
  if (!map.hasImage(id)) map.addImage(id,ctx.getImageData(0,0,tile.width,tile.height),{pixelRatio:2})
  const layers = map.getStyle().layers
  const next = layers[layers.findIndex(l=>l.id==='building')+1]
  map.addLayer({id,type:'fill',source:'openmaptiles','source-layer':'building',minzoom:13.2,
    paint:{'fill-pattern':id,'fill-opacity':['interpolate',['linear'],['zoom'],13.2,0,15,0.77],
      'fill-antialias':false}}, next?.id)
  if (mode === 'photo') installPhotoPicker(map,id)
}

// Opt-in preview only. Decode locally and mirror the crop at each repeat.
function installPhotoPicker(map:MapLibreMap,id:string) {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = '写真を選ぶ'
  button.style.cssText = 'position:absolute;top:calc(80px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:5;border:0;border-radius:24px;padding:12px 18px;background:#fcfbf4;color:#243944;font:500 14px system-ui;white-space:nowrap'
  button.onclick = () => input.click()
  map.getContainer().appendChild(button)
  map.once('remove',()=>button.remove())
  input.onchange = async () => {
    const file = input.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    try {
      const image = new Image()
      image.src = url
      await image.decode()
      if (!button.isConnected) return
      const tile = document.createElement('canvas')
      tile.width = tile.height = 1024
      const ctx = tile.getContext('2d')
      if (!ctx) return
      const w = image.naturalWidth, h = image.naturalHeight, side = Math.min(w,h)
      for (const x of [1,-1]) for (const y of [1,-1]) {
        ctx.setTransform(x,0,0,y,512,512)
        ctx.drawImage(image,(w-side)/2,(h-side)/2,side,side,0,0,512,512)
      }
      const pixels = ctx.getImageData(0,0,1024,1024)
      const key = id+'-photo'
      if (map.hasImage(key)) map.updateImage(key,pixels)
      else map.addImage(key,pixels,{pixelRatio:2})
      map.setPaintProperty(id,'fill-pattern',key)
      button.textContent = '写真を変更'
    } catch {
      button.textContent = '別の写真を選ぶ'
    } finally {
      URL.revokeObjectURL(url)
      input.value = ''
    }
  }
}

// Study 10. Resolve the same shared vertices as paintDistricts into disjoint
// footprints. A crossing line takes a translucent ink from its actual ground.
function roadTones() {
  const rings: number[][][] = []
  paintDistricts(printInks,(_,ring)=>rings.push(ring))
  const [n,ne,e,c] = rings
  const inside = (ring:number[][]): import('maplibre-gl').ExpressionSpecification => ['within',{type:'Polygon',coordinates:[[...ring,ring[0]]]}]
  return ['case',
    inside(c), '#bd7159',
    inside([n[0],ne[0],ne[7],ne[6],ne[5],ne[4],c[4],...n.slice(4)]), '#b76385',
    inside([ne[0],ne[1],e[1],e[0],e[6],e[5],c[6],...ne.slice(4)]), '#48879f',
    inside(e), '#686ba6',
    inside([[103.55,1.49],n[0],n[7],n[6],n[5],...c.slice(0,4).reverse(),[103.55,1.17]]), '#508867',
    'rgba(32,42,40,0.36)'] as import('maplibre-gl').ExpressionSpecification
}

function applyRoadStudy10(map:MapLibreMap, night:boolean, mode:string|null, sea:string) {
  const paper = night ? '#252525' : '#ffffff'
  const ink = mode === 'white' ? '#ffffff' : mode === 'ink' ? (night ? '#e0f0f7' : '#213d50') : roadTones()
  for (const {id,type} of map.getStyle().layers) {
    if (id === 'water' && type === 'fill') {
      const fill = ['case',['==',['get','class'],'ocean'],sea,paper] as import('maplibre-gl').ExpressionSpecification
      map.setPaintProperty(id,'fill-color',fill)
      map.setPaintProperty(id,'fill-outline-color',fill)
    }
    if (type !== 'line') continue
    if (id.startsWith('waterway_')) map.setPaintProperty(id,'line-color',paper)
    if (!/^(road|bridge|tunnel)_/.test(id) || id.includes('rail')) continue
    map.setPaintProperty(id,'line-color',ink)
    if (id.endsWith('_casing')) map.setPaintProperty(id,'line-opacity',0)
  }
}

// Study 11. Use the ground beneath each pixel instead of classifying whole
// lines. Low zoom tiles can group many roads into one MultiLineString.
// Set opacity on the layer so adjacent segments of a stroke don't overprint.
function applyGroundInk(map:MapLibreMap, night:boolean, mode:string|null) {
  const tone = mode !== 'white' && mode !== 'ink'
  const color = tone ? '#303536' : mode === 'white' ? '#ffffff' : night ? '#e0f0f7' : '#213d50'
  for (const {id,type} of map.getStyle().layers) {
    if (type !== 'line' || !/^(road|bridge|tunnel)_/.test(id) || id.includes('rail')) continue
    const strength = id.endsWith('_casing') ? 0 : id.endsWith('_pedestrian') ? 0.75 : 1
    map.setPaintProperty(id,'line-color',color)
    map.setPaintProperty(id,'line-opacity',strength * (tone ? 0.4 : 1))
  }
}

function applyDistrictRoads(map:MapLibreMap) {
  const ink: import('maplibre-gl').ExpressionSpecification = ['match',['get','archimap_region'],
    'west','#508867','north','#b76385','northeast','#48879f','east','#686ba6','central','#bd7159',
    '#879ea4']
  for (const {id,type} of map.getStyle().layers) {
    if (type !== 'line' || !/^(road|bridge|tunnel)_/.test(id) || id.includes('rail')) continue
    map.setPaintProperty(id,'line-color',ink)
    map.setPaintProperty(id,'line-opacity',id.endsWith('_casing') ? 0 : 1)
  }
}
