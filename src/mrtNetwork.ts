import type { FilterSpecification, Map as MapLibreMap } from 'maplibre-gl'
import data from './data/mrtStations2026.json'
import type { ColorTokens } from './colorTokens'
import { mrtLineColors } from './mrtPilot'
import type { PilotStation, MrtAppearance } from './mrtPilot'

// Render 146 stations with native labels and one small dot per line.
// Station codes, geographic proxy points and provenance live in one JSON file.
export const networkSourceId = 'sma-mrt-network'
export const networkOverviewLayerId = 'sma-mrt-network-overview'
export const networkContextLayerId = 'sma-mrt-network-context'
export const networkFullLayerId = 'sma-mrt-network-full'
// Three zoom stages: interchange context -> all stations in compact form -> full codes.
export const networkOverviewMinZoom = 13.25
export const networkContextMinZoom = 14.25
export const networkFullMinZoom = 15

// Public default and preview overrides are tested separately from rendering.
export { isMrtNetworkEnabled } from './mrtActivation'

const stations: ReadonlyArray<PilotStation> = data.stations.map(station => ({
  id: station.id,
  nameEn: station.nameEn,
  coordinates: station.coordinates as [number, number],
  codes: station.codes as PilotStation['codes'],
  status: 'operational',
  coordinateSource: station.coordMethod,
  codeSource: data.metadata.primarySource,
  verifiedOn: data.metadata.snapshotDate,
}))

const stationsById = new Map(stations.map(station => [station.id, station]))

// Exclude the full MRT inventory from Liberty railway POI labels to avoid
// two names at one location. All other railway POIs (e.g. LRT) remain eligible.
const stationNameVariants = stations.flatMap(station => [
  station.nameEn.toUpperCase(),
  `${station.nameEn.toUpperCase()} MRT STATION`,
  `${station.nameEn.toUpperCase()} STATION`,
])
export const mrtNetworkFallbackFilter: FilterSpecification = [
  'all',
  ['==', ['get', 'class'], 'railway'],
  ['match', ['get', 'subclass'], ['station', 'halt', 'subway'], true, false],
  ['any', ['has', 'name'], ['has', 'name_en']],
  ['!', ['in',
    ['upcase', ['coalesce', ['get', 'name_en'], ['get', 'name'], '']],
    ['literal', stationNameVariants],
  ]],
]

const featureCollection = {
  type: 'FeatureCollection' as const,
  features: stations.map(station => ({
    type: 'Feature' as const,
    geometry: { type: 'Point' as const, coordinates: station.coordinates },
    properties: {
      id: station.id,
      name: station.nameEn,
      closeName: station.nameEn+'  '+station.codes.map(c=>c.code).join(' · '),
      lineCount: station.codes.length,
      // Lower symbol-sort-key is placed first when overlap is disabled.
      // Interchanges are more useful as orientation landmarks at intermediate zooms.
      labelPriority: 3 - station.codes.length,
    },
  })),
}

// Only the line colours are rasterised. Station names use the basemap glyphs.
function routeDots(station:PilotStation){
  const width=station.codes.length*7
  const dots=station.codes.map(({line},i)=>
    `<circle cx="${3.5+7*i}" cy="3.5" r="2.65" fill="${mrtLineColors[line]}"/>`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width*3}" height="21" viewBox="0 0 ${width} 7">${dots}</svg>`
}
export function applyMrtNetworkAppearance(map:MapLibreMap,scheme:MrtAppearance,tokens:ColorTokens){
  for(const id of [networkOverviewLayerId,networkContextLayerId,networkFullLayerId]){
    if(!map.getLayer(id))continue
    map.setPaintProperty(id,'text-color',tokens[scheme].typography.geographicSecondary)
    map.setPaintProperty(id,'text-halo-color',tokens[scheme].typography.geographicHalo)
  }
}

// Returns cleanup for pending decode work and the missing-image resolver.
// The map's sources and layers are subsequently removed by map.remove().
export const installMrtNetwork = (map: MapLibreMap, tokens: ColorTokens, scheme: MrtAppearance): (() => void) => {
  const pending = new Map<string, Promise<void>>()
  let disposed = false

  // MapLibre GL JS v6 requires setMissingStyleImageResolver. The former
  // styleimagemissing event only reports unresolved images in v6.
  const resolveMissingImage = (id: string): Promise<void> | void => {
    if (disposed) return
    if(!id.startsWith('mrt-dots-') || map.hasImage(id))return
    const station=stationsById.get(id.slice('mrt-dots-'.length))
    if(!station)return
    const existing = pending.get(id)
    if (existing) return existing

    const task = new Promise<void>(resolve => {
      const image = new Image()
      image.onload = () => {
        if (!disposed) {
          try {
            if (!map.hasImage(id)) map.addImage(id, image, { pixelRatio: 3 })
          } catch (error) {
            console.warn('MRT line dots image could not be installed:', error)
          }
        }
        pending.delete(id)
        resolve()
      }
      image.onerror = () => {
        pending.delete(id)
        console.warn('MRT line dots image failed to decode:', station.id)
        resolve()
      }
      const svg = routeDots(station)
      image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
    })
    pending.set(id, task)
    return task
  }

  map.setMissingStyleImageResolver(resolveMissingImage)
  if (map.getLayer('poi_transit')) map.setFilter('poi_transit', mrtNetworkFallbackFilter)
  map.addSource(networkSourceId, { type: 'geojson', data: featureCollection })
  // Architecture layers are inserted later in App.tsx and retain their priority.
  // District view: reveal only interchanges, earlier than v0.3.
  map.addLayer({
    id: networkOverviewLayerId,
    type: 'symbol',
    source: networkSourceId,
    paint: {
      'icon-opacity':.87, 'text-opacity':.82,
      'text-color':tokens[scheme].typography.geographicSecondary,
      'text-halo-color':tokens[scheme].typography.geographicHalo,
      'text-halo-width':1.1
    },
    minzoom: networkOverviewMinZoom,
    maxzoom: networkContextMinZoom,
    filter: ['>=', ['get', 'lineCount'], 2],
    layout: {
      'icon-image': ['concat','mrt-dots-',['get','id']],
      'icon-size':1,
      'icon-anchor':'center',
      'text-field':['step',['zoom'],['get','name'],17,['get','closeName']],
      'text-size':['interpolate',['linear'],['zoom'],13,11.5,15,12,17,13],
      'text-font':['Noto Sans Regular'],
      'text-anchor':'top',
      'text-offset':[0,.48],
      'text-max-width':14,
      'icon-allow-overlap': false,
      'icon-ignore-placement': false,
      'symbol-sort-key': ['get', 'labelPriority'],
    },
  })
  // At intermediate zooms, single-line stations also appear with a small
  // colour strip and name; station codes wait until z17.
  map.addLayer({
    id: networkContextLayerId,
    type: 'symbol',
    source: networkSourceId,
    paint: {
      'icon-opacity':.87, 'text-opacity':.82,
      'text-color':tokens[scheme].typography.geographicSecondary,
      'text-halo-color':tokens[scheme].typography.geographicHalo,
      'text-halo-width':1.1
    },
    minzoom: networkContextMinZoom,
    maxzoom: networkFullMinZoom,
    layout: {
      'icon-image': ['concat','mrt-dots-',['get','id']],
      'icon-size':1,
      'icon-anchor':'center',
      'text-field':['step',['zoom'],['get','name'],17,['get','closeName']],
      'text-size':['interpolate',['linear'],['zoom'],13,11.5,15,12,17,13],
      'text-font':['Noto Sans Regular'],
      'text-anchor':'top',
      'text-offset':[0,.48],
      'text-max-width':14,
      'icon-allow-overlap': false,
      'icon-ignore-placement': false,
      'symbol-sort-key': ['get', 'labelPriority'],
    },
  })
  map.addLayer({
    id: networkFullLayerId,
    type: 'symbol',
    source: networkSourceId,
    paint: {
      'icon-opacity':.87, 'text-opacity':.82,
      'text-color':tokens[scheme].typography.geographicSecondary,
      'text-halo-color':tokens[scheme].typography.geographicHalo,
      'text-halo-width':1.1
    },
    minzoom: networkFullMinZoom,
    layout: {
      'icon-image': ['concat','mrt-dots-',['get','id']],
      'icon-size':1,
      'icon-anchor':'center',
      'text-field':['step',['zoom'],['get','name'],17,['get','closeName']],
      'text-size':['interpolate',['linear'],['zoom'],13,11.5,15,12,17,13],
      'text-font':['Noto Sans Regular'],
      'text-anchor':'top',
      'text-offset':[0,.48],
      'text-max-width':14,
      'icon-allow-overlap': false,
      'icon-ignore-placement': false,
      'symbol-sort-key': ['get', 'labelPriority'],
    },
  })
  return () => {
    disposed = true
    map.setMissingStyleImageResolver(() => {})
    pending.clear()
  }
}
