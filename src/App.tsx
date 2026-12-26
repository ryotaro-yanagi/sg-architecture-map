import Sight from './Sight'
import { Component, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { CSSProperties } from 'react'
import GenerativeLoading, { BrandMark } from './GenerativeLoading'
import { ArrowLeft, ArrowRight, ArrowSquareOut, CheckCircle, Cloud, CloudRain, CloudSun, DownloadSimple, Gear, Info, Lightning, MagnifyingGlass, Moon, NavigationArrow, ExploreEyes, VisitTrace, Voices, SoftArrow, NorthMark, ListMark, PlusMark, graphicGlyphs, createSoftArrowSvg, InkPath, InkSvg, graphicInkWeight, ShareNetwork, Sun, X, drawnCategoryPaths, drawnGenericBuildingPath } from './drawnIcons'
import * as maplibregl from 'maplibre-gl'
import type { ExpressionSpecification, GeoJSONSource, Map as MapLibreMap } from 'maplibre-gl'
import coast from './data/share-record-coastline-sla.json'
import data from './data/buildings.json'
import { getBuildingCopy, getLocaleFromPath, localeHref, translations } from './i18n'
import type { ErrorInfo, ReactNode, RefObject } from 'react'
import type { Locale, Translation } from './i18n'
import { parseWeatherPayloads } from './weather'
import type { WeatherState } from './weather'
import ColorLabPanel from './ColorLabPanel'
import { cloneColorTokens, colorTokenCssVariables, createInteractionStudyTokens, previewPrint, softPolychromy, readColorLabDraft, saveColorLabDraft } from './colorTokens'
import type { ArchitectureColorTokens, ColorSchemeTokens, ColorTokens } from './colorTokens'
import { categoryColor, getMapCategory, mapCategories } from './buildingCategories'
import { createInteractionSketchSvg, interactionSketchPath } from './interactionSymbol'
import { currentRegions, tileRequest, loadDistrictTile } from './districtTiles'
import { applySingaporeFocus } from './singaporeFocus'
import { applyRailStationLabels, getCartographyStudyCamera, getCartographyReviewZoom, snapshotCartographyLayers, railStationLabelLayerId } from './cartographyRail'
import { applyMrtPilotAppearance, installMrtPilot, isMrtPilotEnabled } from './mrtPilot'
import { applyMrtNetworkAppearance, installMrtNetwork, isMrtNetworkEnabled } from './mrtNetwork'
import type { MapCategory } from './buildingCategories'
import { perspectives, getPerspectiveIds, getPerspectiveEvidence } from './perspectives'
import type { PerspectiveId } from './perspectives'
import { addInitialVisitDate, createArchitectureRecordGroups, getWantToVisitBuildings } from './architectureRecord'
import { collectionStateStore } from './collection'
import { canMarkDirectly, createExperienceFeatures, readMapVoices, writeMapVoices, VOICE_LIMIT, VOICE_TEXT_LIMIT, PLACE_TITLE_LIMIT } from './mapExperience'
import type { ExperienceMode, MapVoice } from './mapExperience'
import type { BuildingCollectionState } from './collectionState'
import { advancePlace, visiblePlaceOrder, type InstrumentMode } from './instrumentNavigation'
import { InstrumentTool } from './InstrumentTool'
import { InkLayer, MarkerInk, flagPath } from './InkLayer'

import type { CollectionUpdate } from './collection'
import { canShareRecordFile, createShareRecordFile, generateShareRecordPng, SHARE_RECORD_FILENAME } from './shareRecordExport'

// Set only at build time by Vite; true for Vercel Preview, never Production.
declare const __SGM_VERCEL_PREVIEW__: boolean

type Coordinates = [number, number]
type Appearance = 'system' | 'day' | 'night'
type InitialMapState = 'loading' | 'fading' | 'hidden' | 'error'
type CollectionTab = 'visited' | 'saved'
const appearanceKey = 'sgm-appearance'
const undatedVisitedIdsThisSession = new Set<string>()
const readAppearance = (): Appearance => {
  try {
    const value = window.localStorage.getItem(appearanceKey)
    return value === 'day' || value === 'night' ? value : 'system'
  } catch { return 'system' }
}
const weatherPortalUrl = 'https://www.weather.gov.sg/'
const weatherTemperatureUrl = 'https://api-open.data.gov.sg/v2/real-time/api/air-temperature'
const weatherForecastUrl = 'https://api-open.data.gov.sg/v2/real-time/api/twenty-four-hr-forecast'

type Building = {
  id: string
  name: string
  aliases?: string[]
  architects: string[]
  buildingType: string
  completionYear: number | null
  openingYear?: number
  pdaAwardYear?: number
  pdaAwardDiscipline?: string
  pdaAwardSource?: string
  address: string
  coordinates: Coordinates
  coordinatePrecision: string
  coordinateSource: string
  officialSource: string
  photo: null
  publicAccess: string
}

// Keep building completion, public opening, and design awards as distinct events.
const getOpeningLabel = (building: Building, t: Translation): string =>
  building.buildingType === 'hospitality' ? t.openedHospitality
    : building.buildingType === 'education' ? t.openedEducation
      : t.opened

const yearEvent = (label: string, year: number, locale: Locale): string =>
  locale === 'ja' ? `${year}年${label}` : `${label} ${year}`

const getBuildingYearDetails = (building: Building, locale: Locale, t: Translation) => {
  const primary = building.completionYear != null
    ? yearEvent(t.completed, building.completionYear, locale)
    : building.openingYear != null
      ? yearEvent(getOpeningLabel(building, t), building.openingYear, locale)
      : null
  const details: string[] = []
  if (building.completionYear != null) details.push(yearEvent(t.completed, building.completionYear, locale))
  if (building.openingYear != null && building.openingYear !== building.completionYear)
    details.push(yearEvent(getOpeningLabel(building, t), building.openingYear, locale))
  if (building.pdaAwardYear != null) {
    const award = `P*DA ${locale === 'ja' ? `${building.pdaAwardYear}年` : building.pdaAwardYear}`
    const discipline = building.pdaAwardDiscipline === 'Interior Design' ? ` (${t.awardInterior})` : ''
    details.push(award + discipline)
  }
  return { primary, details }
}

type RestoredMapState = {
  savedAt: number
  center: Coordinates
  zoom: number
  bearing: number
  pitch: number
  selectedId: string | null
  expanded: boolean
}

const buildings = data.buildings as unknown as Building[]
// Main island, Sentosa and Pulau Ubin; peripheral southern islands are outside this overview.
const cityHall: Coordinates = [103.8524408, 1.2932059]
function areaZoom(width: number, span=2400) {
  return Math.min(14.5, Math.max(12.5, Math.log2(40075017 * width / (512 * span))))
}

// Work locally with the four island outlines already licensed for the map.
function onMappedLand([x,y]: Coordinates) {
  const [west,south,east,north] = coast.bbox
  if (!(x>=west && x<=east && y>=south && y<=north)) return false
  function inside(ring:number[][]) {
    let hit=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i], [c,d]=ring[j]
      if((b>y)!==(d>y) && x < a+(c-a)*(y-b)/(d-b)) hit=!hit
    }
    return hit
  }
  return coast.features.some(({geometry:g})=>{
    const parts=(g.type==='Polygon'?[g.coordinates]:g.coordinates) as number[][][][]
    return parts.some(([outer,...holes])=>inside(outer)&&!holes.some(inside))
  })
}

const overviewBounds: [[number, number], [number, number]] = [[103.62, 1.205], [104.085, 1.465]]
const overviewPadding = { top: 132, right: 18, bottom: 100, left: 18 }
const mapStateKey = 'sgm-language-map-state'
const normalPinWidth = 31
const normalPinHeight = 36
const selectedPinWidth = 62
const selectedPinHeight = 72
const normalPinOutlineWidth = 2
const selectedPinOutlineWidth = 2.5
const normalPinIconSize = 14
const selectedPinIconSize = 28
const distantSelectionZoomThreshold = 12
const distantSelectionTargetZoom = 13.8

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

const motionDuration = (duration: number) =>
  prefersReducedMotion() ? 0 : duration

// Approximate a bounce-free, critically damped spring for the panel shell.
// The panel accelerates from rest, carries momentum through the middle,
// then spends the final part of the timeline gently settling into place.
const panelSpringOffsets = [0, 0.06, 0.12, 0.20, 0.30, 0.42, 0.56, 0.72, 0.86, 1]
const panelSpringProgress = (time: number) => {
  const response = 7
  const end = 1 - (1 + response) * Math.exp(-response)
  const x = response * time
  return (1 - (1 + x) * Math.exp(-x)) / end
}
const panelSpringHeightFrames = (from: number, to: number): Keyframe[] =>
  panelSpringOffsets.map((offset) => ({
    height: `${from + (to - from) * panelSpringProgress(offset)}px`,
    offset,
  }))

// Preserve the user's camera when selecting a building. The selected pin
// stays inside the map area that is actually visible around SGM's UI.
const revealBuilding = (
  map: MapLibreMap | null,
  coordinates: Coordinates,
  targetZoom?: number,
) => {
  if (!map) return
  const canvas = map.getCanvas()
  const bounds = canvas.getBoundingClientRect()
  const point = map.project(coordinates)
  const pinHalfWidth = selectedPinWidth / 2
  const pinHeight = selectedPinHeight
  const margin = 24

  // Start with a generous comfort zone so a selected building does not sit
  // against the viewport edge even when no surface overlaps it.
  let left = Math.max(pinHalfWidth + margin, bounds.width * 0.18)
  let right = Math.min(bounds.width - pinHalfWidth - margin, bounds.width * 0.82)
  let top = Math.max(pinHeight + margin, bounds.height * 0.16)
  let bottom = Math.min(bounds.height - margin, bounds.height * 0.84)

  // Keep the pin below the persistent Search + auxiliary-control stack.
  // Measure the visible surfaces rather than the full top UI wrapper.
  const topControls = Array.from(document.querySelectorAll<HTMLElement>('.search-bar, .control-row'))
    .map(element => element.getBoundingClientRect())
    .filter(rect => rect.bottom > bounds.top && rect.top < bounds.bottom)
  if (topControls.length) {
    const controlsBottom = Math.max(...topControls.map(rect => rect.bottom - bounds.top))
    top = Math.max(top, controlsBottom + margin + pinHeight)
  }

  const surface = document.querySelector<HTMLElement>('.bottom-surface')
  const surfaceBounds = surface?.getBoundingClientRect()
  if (surfaceBounds) {
    const surfaceLeft = surfaceBounds.left - bounds.left
    const surfaceRight = surfaceBounds.right - bounds.left
    const surfaceTop = surfaceBounds.top - bounds.top
    const surfaceWidth = surfaceBounds.width
    const surfaceHeight = surfaceBounds.height

    // Read the actual floating panel instead of assuming a mobile bottom sheet
    // or desktop side panel. This keeps camera coordination coupled to the
    // current Visual System geometry.
    if (surfaceWidth >= bounds.width * 0.72) {
      bottom = Math.min(bottom, surfaceTop - margin)
    } else if (surfaceHeight >= bounds.height * 0.72) {
      if (surfaceLeft <= bounds.width / 2) {
        left = Math.max(left, surfaceRight + margin + pinHalfWidth)
      } else {
        right = Math.min(right, surfaceLeft - margin - pinHalfWidth)
      }
    } else {
      const pinOverSurfaceX =
        point.x + pinHalfWidth + margin >= surfaceLeft &&
        point.x - pinHalfWidth - margin <= surfaceRight
      if (pinOverSurfaceX) bottom = Math.min(bottom, surfaceTop - margin)
    }
  }

  // Guard very small viewports from an inverted safe region.
  if (right < left) {
    const centerX = (left + right) / 2
    left = centerX
    right = centerX
  }
  if (bottom < top) {
    const centerY = Math.max(pinHeight + margin, Math.min(bounds.height - margin, (top + bottom) / 2))
    top = centerY
    bottom = centerY
  }

  const outside = point.x < left || point.x > right || point.y < top || point.y > bottom
  const shouldZoom = targetZoom !== undefined && map.getZoom() < targetZoom
  if (!outside && !shouldZoom) return

  // Reframe toward the visual center of the remaining map, preserving zoom,
  // bearing and pitch instead of resetting the user's camera.
  const targetX = (left + right) / 2
  const targetY = (top + bottom) / 2
  if (shouldZoom) {
    map.easeTo({
      center: coordinates,
      zoom: targetZoom,
      offset: [targetX - bounds.width / 2, targetY - bounds.height / 2],
      bearing: map.getBearing(),
      pitch: map.getPitch(),
      duration: motionDuration(760),
      easing: t => t * t * (3 - 2 * t),
      essential: false,
    })
    return
  }
  const dx = point.x - targetX
  const dy = point.y - targetY
  const distance = Math.hypot(dx, dy)
  const center = map.unproject([bounds.width / 2 + dx, bounds.height / 2 + dy])

  if (prefersReducedMotion()) {
    map.jumpTo({ center })
    return
  }
  map.easeTo({
    center,
    duration: Math.min(900, Math.max(420, distance * 1.25)),
    easing: t => t * t * (3 - 2 * t),
    essential: false,
  })
}

const getRequestedSelectedId = (): string | null => {
  const value = new URLSearchParams(window.location.search).get('selected')
  return value && buildings.some((building) => building.id === value) ? value : null
}

const getRequestedExpandedState = (): boolean | null => {
  const value = new URLSearchParams(window.location.search).get('sheet')
  if (value === 'expanded') return true
  if (value === 'compact') return false
  return null
}

const getRequestedCollectionState = (): boolean => {
  const params = new URLSearchParams(window.location.search)
  return params.get('view') === 'collection' || params.get('share') === 'record'
}

const getRequestedShareState = (): boolean =>
  getRequestedCollectionState() && new URLSearchParams(window.location.search).get('share') === 'record'
const getRequestedCollectionTab = (): CollectionTab => {
  const params = new URLSearchParams(window.location.search)
  return params.get('share') === 'record' || params.get('collectionTab') === 'visited' ? 'visited' : 'saved'
}

type MapPalette = {
  background: string
  residential: string
  park: string
  wood: string
  grass: string
  water: string
  waterway: string
  roadMinor: string
  roadMajor: string
  roadMotorway: string
  roadCasing: string
  building: string
  buildingOutline: string
  label: string
  labelSecondary: string
  labelWater: string
  labelHalo: string
  poiOpacity: number
}

const mapPaletteFromTokens = (tokens: ColorSchemeTokens): MapPalette => ({
  ...tokens.geographic,
  label: tokens.typography.geographicPrimary,
  labelSecondary: tokens.typography.geographicSecondary,
  labelWater: tokens.typography.geographicWater,
  labelHalo: tokens.typography.geographicHalo,
  poiOpacity: .58,
})

const markerPixelRatio = 3
const markerSwitchZoom = 13.5
const singaporeLabelCoordinates: Coordinates = [103.82, 1.36]
const singaporeLabelSourceId = 'singapore-city-label'
const singaporeLabelLayerId = 'label_city_singapore'

const createBuildingPinPath = (width: number, height: number, strokeWidth: number) => {
  const inset = strokeWidth / 2
  const topClearance = .25
  const drawableWidth = width - strokeWidth
  const centerX = width / 2
  const topY = inset + topClearance
  const tipY = height - inset
  const sideX = width * .07 + inset
  const headCenterY = topY + drawableWidth * .44
  const headControlY = topY + drawableWidth * .17
  const taperHeight = tipY - headCenterY
  const upperTaperControlY = headCenterY + taperHeight * .43
  const lowerTaperControlY = headCenterY + taperHeight * .71
  return {
    headCenterY,
    path: [
      `M ${centerX} ${tipY}`,
      `C ${centerX - width * .16} ${lowerTaperControlY}, ${sideX} ${upperTaperControlY}, ${sideX} ${headCenterY}`,
      `C ${sideX} ${headControlY}, ${width * .28} ${topY}, ${centerX} ${topY}`,
      `C ${width * .72} ${topY}, ${width - sideX} ${headControlY}, ${width - sideX} ${headCenterY}`,
      `C ${width - sideX} ${upperTaperControlY}, ${centerX + width * .16} ${lowerTaperControlY}, ${centerX} ${tipY} Z`,
    ].join(' '),
  }
}

const createBuildingPinSvg = (
  width: number,
  height: number,
  strokeWidth: number,
  iconSize: number,
  architecture: ArchitectureColorTokens,
  fill = architecture.genericFill,
  category: MapCategory | null = null,
  sketch = false,
) => {
  if (sketch) return createInteractionSketchSvg(width, height, width === selectedPinWidth, architecture.genericFill, fill, markerPixelRatio)
  const shape = createBuildingPinPath(width, height, strokeWidth)
  const iconX = (width - iconSize) / 2
  const iconY = shape.headCenterY - iconSize / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width * markerPixelRatio}" height="${height * markerPixelRatio}" viewBox="0 0 ${width} ${height}">
    <path d="${shape.path}" fill="${fill}" stroke="${architecture.markerOutline}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
    <svg x="${iconX}" y="${iconY}" width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24" fill="none" stroke="${category ? architecture.categoryGlyph : architecture.genericGlyph}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${category ? drawnCategoryPaths[category] : drawnGenericBuildingPath}"/></svg>
  </svg>`
}
const loadSvgMarker = (svg: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const image = new Image()
  image.onload = () => resolve(image)
  image.onerror = () => reject(new Error('Failed to load marker SVG'))
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
})

const setMapImage = (map: MapLibreMap, id: string, image: HTMLImageElement) => {
  if (map.hasImage(id)) map.updateImage(id, image)
  else map.addImage(id, image, { pixelRatio: markerPixelRatio })
}

const updateMarkerImages = async (
  map: MapLibreMap,
  tokens: ArchitectureColorTokens,
  scheme: 'day' | 'night',
  isCurrent: () => boolean = () => true,
  sketch = false,
) => {
  const [normal, selected, ...categoryImages] = await Promise.all([
    loadSvgMarker(createBuildingPinSvg(normalPinWidth, normalPinHeight, normalPinOutlineWidth, normalPinIconSize, tokens, tokens.genericFill, null, sketch)),
    loadSvgMarker(createBuildingPinSvg(selectedPinWidth, selectedPinHeight, selectedPinOutlineWidth, selectedPinIconSize, tokens, tokens.genericFill, null, sketch)),
    ...mapCategories.map((category) => loadSvgMarker(createBuildingPinSvg(
      normalPinWidth,
      normalPinHeight,
      normalPinOutlineWidth,
      normalPinIconSize,
      tokens,
      categoryColor(tokens, category),
      category,
      sketch,
    ))),
  ])
  if (!isCurrent()) return
  setMapImage(map, 'building-pin-normal', normal)
  setMapImage(map, 'building-pin-selected', selected)
  setMapImage(map, `building-pin-${scheme}-fallback`, normal)
  mapCategories.forEach((category, index) => setMapImage(map, `building-pin-${scheme}-${category}`, categoryImages[index]))
}
const legacyComparisonParams = ['ui', 'font', 'visual', 'map', 'scale', 'preset', 'lab', 'shape', 'weight', 'pin', 'surface', 'spacing', 'identity', 'mapMode', 'color', 'mapColor', 'study']

const setPaint = (map: MapLibreMap, layerId: string, property: string, value: unknown) => {
  if (map.getLayer(layerId)) map.setPaintProperty(layerId, property as never, value as never)
}

const addSingaporeCityLabel = (map: MapLibreMap, palette: MapPalette) => {
  const excludeSingapore: maplibregl.FilterSpecification = [
    '!=',
    ['coalesce', ['get', 'name_en'], ['get', 'name'], ''],
    'Singapore',
  ]
  ;['label_city', 'label_city_capital', 'label_other'].forEach((id) => {
    if (!map.getLayer(id)) return
    const libertyFilter = map.getFilter(id)
    const filter = (libertyFilter
      ? ['all', libertyFilter, excludeSingapore]
      : excludeSingapore) as maplibregl.FilterSpecification
    map.setFilter(id, filter)
  })

  map.addSource(singaporeLabelSourceId, {
    type: 'geojson',
    data: {
      type: 'Feature',
      properties: { name: 'Singapore' },
      geometry: { type: 'Point', coordinates: singaporeLabelCoordinates },
    },
  })
  map.addLayer({
    id: singaporeLabelLayerId,
    type: 'symbol',
    source: singaporeLabelSourceId,
    // Liberty's country label ends at z9, where this visual-center label takes over.
    minzoom: 9,
    maxzoom: 12.5,
    layout: {
      'text-field': ['get', 'name'],
      'text-font': ['Noto Sans Bold'],
      'text-size': ['interpolate', ['linear'], ['zoom'], 9, 17, 10, 19, 11, 22, 12, 24, 12.5, 25],
      'text-anchor': 'center',
      'text-justify': 'center',
      'text-max-width': 8,
      'text-padding': 8,
      'text-allow-overlap': true,
      'text-ignore-placement': false,
    },
    paint: {
      'text-color': palette.label,
      'text-halo-color': palette.labelHalo,
      'text-halo-width': 1.25,
      'text-halo-blur': 1,
      'text-opacity': ['interpolate', ['linear'], ['zoom'], 9, 0.9, 9.35, 1, 12, 1, 12.5, 0],
    },
  }, map.getLayer('label_city') ? 'label_city' : undefined)
}

const applyMapStructure = (map: MapLibreMap) => {
  // Liberty's residential land-use polygons reappear below z12 and resemble building footprints.
  // Keep the broad overview neutral; actual buildings remain controlled by z14–15.5.
  if (map.getLayer('landuse_residential')) map.setLayoutProperty('landuse_residential', 'visibility', 'none')
  // Local administrative boundaries are visual clutter in the architecture map.
  // Preserve national and disputed boundaries as separate semantic layers.
  // Preserve only broad administrative boundaries as quiet solid geography.
  // Liberty's default boundary_3 includes fine divisions and conspicuous dashes.
  if (map.getLayer('boundary_3')) {
    map.setFilter('boundary_3', ['all',
      ['>=', ['get', 'admin_level'], 3],
      ['<=', ['get', 'admin_level'], 4],
      ['!=', ['get', 'maritime'], 1],
      ['!=', ['get', 'disputed'], 1],
      ['!', ['has', 'claimed_by']],
    ])
    map.setLayerZoomRange('boundary_3', 5, 13)
    map.setPaintProperty('boundary_3', 'line-dasharray', [1, 0])
    map.setPaintProperty('boundary_3', 'line-width', 0.8)
  }
  // Reveal building footprints before architecture pins; at the distant-selection
  // destination (z13.8), the surrounding built fabric should already be visible.
  if (map.getLayer('building')) map.setLayerZoomRange('building', 13.2, 24)
  // Keep the same short, zoom-driven fade rather than adding a new visibility mode.
  setPaint(map, 'building', 'fill-opacity', ['interpolate', ['linear'], ['zoom'], 13.2, 0, 13.4, 1])
  if (map.getLayer('building-3d')) map.setLayoutProperty('building-3d', 'visibility', 'none')

  // Keep line-based water labels subordinate to district names.
  if (map.getLayer('waterway_line_label')) map.setLayoutProperty('waterway_line_label', 'text-size', 12)
  if (map.getLayer('water_name_line_label')) map.setLayoutProperty('water_name_line_label', 'text-size', 13)

  // City labels orient the overview; district and architecture labels lead closer in.
  ;['label_city', 'label_city_capital'].forEach((id) => {
    if (!map.getLayer(id)) return
    map.setLayerZoomRange(id, 3, 12.5)
    // Only Singapore is emphasized; other cities retain the Liberty size scale.
    const singapore: ExpressionSpecification = ['==', ['coalesce', ['get', 'name_en'], ['get', 'name'], ''], 'Singapore']
    map.setLayoutProperty(id, 'text-size', ['interpolate', ['linear'], ['zoom'],
      4, ['case', singapore, 15, id === 'label_city_capital' ? 12 : 11],
      7, ['case', singapore, 19, id === 'label_city_capital' ? 14 : 13],
      11, ['case', singapore, 26, id === 'label_city_capital' ? 20 : 18],
    ])
  })

  // Let district names lead until the viewer zooms closer to street level.
  // Preserve district names as the primary context until architecture markers appear.
  // Introduce major road names before building footprints at district scale.
  if (map.getLayer('highway-name-major')) map.setLayerZoomRange('highway-name-major', 12.5, 24)
  if (map.getLayer('highway-name-minor')) map.setLayerZoomRange('highway-name-minor', 15.5, 24)

  const layers = map.getStyle().layers ?? []
  layers.forEach((layer) => {
    const id = layer.id
    if (layer.type === 'line' && /^(road|bridge|tunnel)_.*_casing$/.test(id)) {
      map.setLayoutProperty(id, 'visibility', 'none')
      return
    }
    // Navigation-only symbols are not needed on an architecture discovery map.
    if (layer.type === 'symbol' && (
      id === 'road_one_way_arrow' ||
      id === 'road_one_way_arrow_opposite' ||
      id === 'highway-shield-non-us' ||
      id === 'highway-shield-us-interstate' ||
      id === 'road_shield_us'
    )) {
      map.setLayoutProperty(id, 'visibility', 'none')
      return
    }
    if (layer.type === 'symbol' && id.startsWith('poi_')) {
      map.setLayoutProperty(id, 'visibility', 'none')
      return
    }
    // Reduce rail cross-hatching while retaining the continuous rail geometry.
    if (layer.type === 'line' && /^(road|bridge|tunnel)_(major|transit)_rail_hatching$/.test(id)) {
      setPaint(map, id, 'line-opacity', 0.4)
    }
    // Surface walking routes use quiet solid lines; tunnel dashes still indicate underground passages.
    if (layer.type === 'line' && /^(road|bridge)_path_pedestrian$/.test(id)) {
      setPaint(map, id, 'line-dasharray', [1, 0])
      setPaint(map, id, 'line-opacity', 0.45)
    }
    if (id === 'tunnel_path_pedestrian') setPaint(map, id, 'line-opacity', 0.45)
  })
  // Station graphics are off on the integrated architecture map.
  if(showRail())applyRailStationLabels(map)
  else for(const layer of layers){
    if(/railway|_(major|transit)_rail|poi_transit/.test(layer.id))
      map.setLayoutProperty(layer.id,'visibility','none')
  }
}

const showRail=()=>isMrtNetworkEnabled(window.location.search)||isMrtPilotEnabled(window.location.search)
const applyMapColors = (map: MapLibreMap, palette: MapPalette) => {
  setPaint(map, 'background', 'background-color', palette.background)
  setPaint(map, 'park', 'fill-color', palette.park)
  setPaint(map, 'park_outline', 'line-color', palette.park)
  setPaint(map, 'landcover_wood', 'fill-color', palette.wood)
  setPaint(map, 'landcover_grass', 'fill-color', palette.grass)
  ;['landuse_pitch', 'landuse_track', 'landuse_cemetery', 'landuse_hospital', 'landuse_school'].forEach((id) => setPaint(map, id, 'fill-color', palette.grass))
  setPaint(map, 'water', 'fill-color', palette.water)
  // Keep water boundaries consistent with the same OpenMapTiles water polygons.
  setPaint(map, 'water', 'fill-outline-color', palette.waterway)
  setPaint(map, 'landuse_residential', 'fill-color', palette.residential)
  ;['waterway_tunnel', 'waterway_river', 'waterway_other'].forEach((id) => setPaint(map, id, 'line-color', palette.waterway))
  setPaint(map, 'building', 'fill-color', palette.building)
  setPaint(map, 'building', 'fill-outline-color', palette.buildingOutline)
  const layers = map.getStyle().layers ?? []
  layers.forEach((layer) => {
    const id = layer.id
    if (layer.type === 'line' && /^(road|bridge|tunnel)_/.test(id)) {
      const color = id.includes('casing')
        ? palette.roadCasing
        : /(motorway|trunk_primary)/.test(id)
          ? palette.roadMotorway
          : /(secondary_tertiary|motorway_link|road_link)/.test(id)
            ? palette.roadMajor
            : palette.roadMinor
      setPaint(map, id, 'line-color', color)
    }

    if (layer.type !== 'symbol' || id === 'building-labels') return
    const isWater = id.startsWith('water')
    const isPoi = id.startsWith('poi_')
    const isSecondary = isPoi || /^(airport|railway|highway-name)/.test(id)
    if (isWater || isSecondary || id.startsWith('label_')) {
      setPaint(map, id, 'text-color', isWater ? palette.labelWater : isSecondary ? palette.labelSecondary : palette.label)
      setPaint(map, id, 'text-halo-color', palette.labelHalo)
      setPaint(map, id, 'text-halo-width', 1.25)
      if (isPoi) setPaint(map, id, 'text-opacity', id === railStationLabelLayerId ? 0.75 : palette.poiOpacity)
    }
  })
}
const applyMapTheme = (map: MapLibreMap, tokens: ColorSchemeTokens, nightPreview = false, interactionStudy = false) => {
  const palette = mapPaletteFromTokens(tokens)
  const sightMap=interactionStudy
  if(sightMap) Object.assign(palette,nightPreview ? {
    background:'#222735',residential:'#252b38',building:'#3d424c',buildingOutline:'#555961',
    water:'#101d32',waterway:'#1b3147',park:'#293c38',wood:'#233a35',grass:'#30443c',
    roadMinor:'#535a65',roadMajor:'#68707b',roadMotorway:'#7a828b',roadCasing:'#272d3a',
    label:'#f4eee1',labelSecondary:'#d3d5d5',labelWater:'#adc7db',labelHalo:'#222735'
  } : {
    background:'#f6f2e9',residential:'#f2eee6',building:'#d6d1c9',buildingOutline:'#bdbab4',
    water:'#afc5df',waterway:'#98b3d1',park:'#d6e4cd',wood:'#c0d5be',grass:'#dee9d4',
    roadMinor:'#f9f6ee',roadMajor:'#fffcf6',roadMotorway:'#fffef9',roadCasing:'#e4dfd6',
    label:'#293e4c',labelSecondary:'#455662',labelWater:'#364f68',labelHalo:'#faf7ef'
  })
  // Study 05: one neutral ground, with colour confined to the existing island overlay and water.
  if (sightMap && !['03','04'].includes(new URLSearchParams(location.search).get('regions') ?? '')) {
    Object.assign(palette, nightPreview ? {
      background:'#252525', residential:'#292929', building:'#414141', buildingOutline:'#565656',
      park:'#353535', wood:'#393939', grass:'#333333',
      roadMinor:'#505050', roadMajor:'#616161', roadMotorway:'#717171', roadCasing:'#303030',
      label:'#eeeeee', labelSecondary:'#cccccc', labelHalo:'#252525',
    } : {
      background:'#eeeeee', residential:'#ebebeb', building:'#d2d2d2', buildingOutline:'#bebebe',
      park:'#dedede', wood:'#d5d5d5', grass:'#e2e2e2',
      roadMinor:'#f7f7f7', roadMajor:'#fcfcfc', roadMotorway:'#ffffff', roadCasing:'#dfdfdf',
      label:'#383838', labelSecondary:'#575757', labelHalo:'#f8f8f8',
    })
  }
  applyMapColors(map, palette)
  // Day: use the chosen landcover palette directly, without Liberty's inherited alpha blending.
  // Night keeps its previous softer landcover opacity until its palette is evaluated separately.
  setPaint(map, 'park', 'fill-opacity', nightPreview ? 0.7 : 1)
  setPaint(map, 'landcover_wood', 'fill-opacity', nightPreview ? 0.4 : 1)
  setPaint(map, 'landcover_grass', 'fill-opacity', nightPreview ? 0.3 : 1)
  // Make the two surface hues readable even at Night, without relying on
  // different inherited alpha values. Institutional land use is not vegetation.
  if (interactionStudy) {
    setPaint(map, 'park', 'fill-opacity', 1)
    setPaint(map, 'landcover_wood', 'fill-opacity', 1)
    setPaint(map, 'landcover_grass', 'fill-opacity', 1)
    ;['landuse_hospital', 'landuse_school'].forEach(id => setPaint(map, id, 'fill-color', sightMap ? palette.residential : palette.building))
  }
  if (map.getLayer('building-pins')) {
    map.setLayoutProperty('building-pins', 'icon-image', ['concat', nightPreview ? 'building-pin-night-' : 'building-pin-day-', ['coalesce', ['get', 'mapCategory'], 'fallback']])
  }
  // Keep transport geometry legible while reducing fine-pattern noise in Night.
  // Restore the original visibility hierarchy when returning to Day.
  const railLines = ['road_major_rail', 'road_transit_rail', 'bridge_major_rail', 'bridge_transit_rail', 'tunnel_major_rail', 'tunnel_transit_rail']
  railLines.forEach(id => {
    setPaint(map, id, 'line-opacity', nightPreview ? 0.72 : 1)
    setPaint(map, `${id}_hatching`, 'line-opacity', nightPreview ? 0.16 : 0.4)
  })
  ;['road_path_pedestrian', 'bridge_path_pedestrian'].forEach(id =>
    setPaint(map, id, 'line-opacity', nightPreview ? 0.28 : 0.45))
  setPaint(map, 'tunnel_path_pedestrian', 'line-opacity', nightPreview ? 0.3 : 0.45)
  // Replace Liberty's repeated wetland sprite with a quiet flat cartographic fill.
  // Keep the wetland polygons intact in both modes, unlike hiding the layer at night.
  setPaint(map, 'landcover_wetland', 'fill-pattern', null)
  setPaint(map, 'landcover_wetland', 'fill-color', nightPreview ? '#33463A' : '#DCE7CF')
  // Dark-only overrides for Liberty layers that still have light original paints.
  setPaint(map, 'boundary_3', 'line-color', nightPreview ? '#626A65' : '#B7BBB5')
  if (nightPreview) {
    ;['aeroway_fill', 'landcover_ice'].forEach(id => setPaint(map, id, 'fill-color', '#35413C'))
    setPaint(map, 'landcover_sand', 'fill-color', '#343D37')
    ;['aeroway_runway', 'aeroway_taxiway'].forEach(id => setPaint(map, id, 'line-color', '#54605B'))
    ;['boundary_2', 'boundary_disputed'].forEach(id => setPaint(map, id, 'line-color', '#63736A'))
    ;['road_major_rail', 'road_transit_rail', 'bridge_major_rail', 'bridge_transit_rail', 'tunnel_major_rail', 'tunnel_transit_rail'].forEach(id => setPaint(map, id, 'line-color', '#748079'))
    ;['road_major_rail_hatching', 'road_transit_rail_hatching', 'bridge_major_rail_hatching', 'bridge_transit_rail_hatching', 'tunnel_major_rail_hatching', 'tunnel_transit_rail_hatching'].forEach(id => setPaint(map, id, 'line-color', '#748079'))
    setPaint(map, 'landcover_wetland', 'fill-opacity', 1)
    setPaint(map, 'road_area_pattern', 'fill-opacity', 0)
  } else {
    setPaint(map, 'aeroway_fill', 'fill-color', 'rgba(229, 228, 224, 1)')
    setPaint(map, 'landcover_sand', 'fill-color', '#EEE9DC')
    setPaint(map, 'landcover_ice', 'fill-color', 'rgba(224, 236, 236, 1)')
    ;['aeroway_runway', 'aeroway_taxiway'].forEach(id => setPaint(map, id, 'line-color', '#f0ede9'))
    ;['boundary_2', 'boundary_disputed'].forEach(id => setPaint(map, id, 'line-color', 'hsl(248,1%,41%)'))
    ;['road_major_rail', 'road_transit_rail', 'bridge_major_rail', 'bridge_transit_rail', 'tunnel_major_rail', 'tunnel_transit_rail',
      'road_major_rail_hatching', 'road_transit_rail_hatching', 'bridge_major_rail_hatching', 'bridge_transit_rail_hatching', 'tunnel_major_rail_hatching', 'tunnel_transit_rail_hatching'].forEach(id => setPaint(map, id, 'line-color', '#bbb'))
    setPaint(map, 'landcover_wetland', 'fill-opacity', 1)
    setPaint(map, 'road_area_pattern', 'fill-opacity', 1)
  }
  // Explicit provider-layer overrides otherwise retain chromatic paints.
  // Do not recolor MRT station caplets or alter their visibility.
  if (interactionStudy) {
    setPaint(map, 'landcover_wetland', 'fill-color', palette.grass)
    ;['aeroway_fill', 'landcover_sand', 'landcover_ice'].forEach(id => setPaint(map, id, 'fill-color', palette.building))
    ;['aeroway_runway', 'aeroway_taxiway'].forEach(id => setPaint(map, id, 'line-color', palette.roadMajor))
    ;['boundary_2', 'boundary_3', 'boundary_disputed'].forEach(id => setPaint(map, id, 'line-color', palette.roadMotorway))
    railLines.forEach(id => {
      setPaint(map, id, 'line-color', palette.roadMotorway)
      setPaint(map, `${id}_hatching`, 'line-color', palette.roadMotorway)
    })
    setPaint(map, 'road_area_pattern', 'fill-opacity', 0)
  }
  // Night: quieter halos by semantic text role, not one size for every label.
  // Explicit Day values restore the existing cartography when switching back.
  if (nightPreview) {
    ;['label_city', 'label_city_capital', singaporeLabelLayerId].forEach(id => {
      setPaint(map, id, 'text-halo-width', 1.1)
      setPaint(map, id, 'text-halo-blur', 0.5)
    })
    ;['label_town', 'label_village', 'label_neighbourhood', 'label_suburb', 'label_state'].forEach(id => {
      setPaint(map, id, 'text-halo-width', 0.85)
      setPaint(map, id, 'text-halo-blur', 0.4)
    })
    ;['highway-name', 'railway', 'airport'].forEach(id => {
      setPaint(map, id, 'text-halo-width', 0.7)
      setPaint(map, id, 'text-halo-blur', 0.3)
    })
  } else {
    ;['label_city', 'label_city_capital', singaporeLabelLayerId, 'label_town', 'label_village',
      'label_neighbourhood', 'label_suburb', 'label_state', 'highway-name',
      'railway', 'airport'].forEach(id => {
      setPaint(map, id, 'text-halo-width', 1.25)
      setPaint(map, id, 'text-halo-blur', 1)
    })
  }
  if(sightMap){
    // Districts orient the overview. At walking scale, let street names lead.
    for(const id of ['label_neighbourhood','label_suburb','label_village','label_town']){
      setPaint(map,id,'text-opacity',['interpolate',['linear'],['zoom'],13,1,15,.72,17,.44,18,0])
    }
    setPaint(map,'highway-name-major','text-opacity',['interpolate',['linear'],['zoom'],12.5,.45,14.5,1])
    setPaint(map,'highway-name-minor','text-opacity',['interpolate',['linear'],['zoom'],15.5,.55,17,1])
    for(const id of ['road_path_pedestrian','bridge_path_pedestrian']){
      setPaint(map,id,'line-color',nightPreview?'#708696':'#a1afb7')
      setPaint(map,id,'line-opacity',0.75)
    }
    for(const id of ['highway-name-major','highway-name-minor']){
      setPaint(map,id,'text-halo-width',1.4)
      setPaint(map,id,'text-halo-blur',0.25)
    }
  }
  if (!map.getLayer('building-labels')) return
  map.setPaintProperty('building-labels', 'text-color', tokens.typography.architectureLabel)
  map.setPaintProperty('building-labels', 'text-halo-color', palette.labelHalo)
  map.setPaintProperty('building-labels', 'text-halo-width', nightPreview ? 0.85 : 1)
  map.setPaintProperty('building-labels', 'text-halo-blur', nightPreview ? 0.35 : 0)
}

// Study 13. Fraunces Roman instance: wght 680, opsz 18, SOFT 55, WONK 0.
// Keep the street, transit and interface fonts independent from place names.
const applyPlaceType = (map: MapLibreMap) => {
  const params = new URLSearchParams(location.search)
  if (params.get('type') === '12' || !currentRegions()) return
  const family = 'Fraunces 680'
  map.setFontFaces({
    ...map.getFontFaces(),
    [family]: new URL('/fonts/fraunces-680.woff2', location.origin).href,
  })
  for (const id of ['label_city_singapore','label_city','label_city_capital','label_town',
    'label_village','label_suburb','label_neighbourhood','label_other','label_state']) {
    if (!map.getLayer(id)) continue
    map.setLayoutProperty(id,'text-font',[family])
    map.setLayoutProperty(id,'text-transform','none')
    map.setLayoutProperty(id,'text-letter-spacing',0)
    if (id === 'label_other') {
      map.setLayoutProperty(id,'text-size',['interpolate',['linear'],['zoom'],11,12,14,14])
    }
  }
}

const applyProductionTypeScaleToMap = (map: MapLibreMap) => {
  if (!map.getLayer('building-labels')) return
  map.setLayoutProperty('building-labels', 'text-size', 13)
}

const readRestoredMapState = (): RestoredMapState | null => {
  try {
    const raw = window.sessionStorage.getItem(mapStateKey)
    window.sessionStorage.removeItem(mapStateKey)
    if (!raw) return null
    const state = JSON.parse(raw) as RestoredMapState
    if (Date.now() - state.savedAt > 5 * 60 * 1000 || !Array.isArray(state.center)) return null
    return state
  } catch {
    return null
  }
}

// The exact toolbar geometry is painted onto the map in the same ink.
// Tiny map marks keep the drawn path, without a raster texture filter.
const installExperienceMarks = (map: MapLibreMap, color: string) => {
  for (const [id, glyph] of [['sgm-saved-mark','saved'],['sgm-visited-mark','trace']] as const) {
    const canvas = document.createElement('canvas')
    canvas.width = 72
    canvas.height = 72
    const ctx = canvas.getContext('2d')
    if (!ctx) continue
    ctx.scale(3,3)
    ctx.strokeStyle = color
    ctx.lineWidth = graphicInkWeight
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.fillStyle = color
    // The master shapes are drawn on a 32-unit canvas, scaled to 24 for map symbols.
    ctx.scale(.75,.75)
    for (const shape of graphicGlyphs[glyph]) {
      ctx.save()
      if (glyph === 'trace') { ctx.translate(16,16); ctx.rotate(-13*Math.PI/180); ctx.translate(-16,-16) }
      if (shape.mode === 'fill') ctx.fill(new Path2D(shape.d),'evenodd')
      else ctx.stroke(new Path2D(shape.d))
      ctx.restore()
    }
    const image = ctx.getImageData(0,0,72,72)
    if (map.hasImage(id)) map.updateImage(id,image)
    else map.addImage(id,image,{pixelRatio:3})
  }
}

const featureCollection = (selectedId: string | null, locale: Locale, architecture: ArchitectureColorTokens): GeoJSON.FeatureCollection => ({
  type: 'FeatureCollection',
  features: buildings.map((building) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: building.coordinates },
    properties: {
      id: building.id,
      name: getBuildingCopy(locale, building.id, building.name).name,
      selected: building.id === selectedId,
      mapCategory: getMapCategory(building.buildingType),
      mapCategoryColor: getMapCategory(building.buildingType) ? categoryColor(architecture, getMapCategory(building.buildingType)!) : null,
    },
  })),
})

// Selected Icon 14 — Seed 45, Freedom 63%, 2.5 nominal rounds. Fixed SVG, no runtime randomisation.

class WeatherBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // React 19 reports caught render errors to the console. Keep the optional
    // weather feature contained so the map and primary navigation stay usable.
  }

  render() {
    if (this.state.hasError) {
      return (
        <a className="weather-chip" href={weatherPortalUrl} target="_blank" rel="noreferrer" aria-label="Singapore weather">
          <Sun aria-hidden="true" size={20} weight="regular" />
        </a>
      )
    }
    return this.props.children
  }
}

// Geographic bearings, independent of the map's rotation. Keep a candidate a
// little longer than it takes to acquire it, including across magnetic north.
type LookPhase = 'off'|'waiting'|'live'|'held'
function compassAngle(e:DeviceOrientationEvent, screenAngle:number) {
  const {webkitCompassHeading:h,webkitCompassAccuracy:a}=e as DeviceOrientationEvent & {
    webkitCompassHeading?:number; webkitCompassAccuracy?:number
  }
  const raw=typeof h==='number' && h>=0 && !(typeof a==='number' && a<0)
    ? h : e.absolute && e.alpha!==null ? 360-e.alpha : NaN
  return (raw+screenAngle+360)%360
}
// Pupil travel follows the shape of the two ink openings. Angles are
// clockwise from the top of the screen, after subtracting map rotation.
function aimEyes(button:HTMLButtonElement|null, degrees:number|null) {
  if(!button)return
  if(degrees===null || window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    button.style.removeProperty('--eye-x')
    button.style.removeProperty('--eye-y')
    return
  }
  const rad=degrees*Math.PI/180
  button.style.setProperty('--eye-x',(1.18*Math.sin(rad)).toFixed(2)+'px')
  button.style.setProperty('--eye-y',(-2.52*Math.cos(rad)).toFixed(2)+'px')
}
const nearLimit=450, farLimit=1000
// Keep the map ink strongest between the reader and the street ahead.
// The mask belongs to the basemap, never to buildings, labels or controls.
function focusStreet(map:MapLibreMap,origin:Coordinates,heading:number) {
  const {x,y}=map.project(origin)
  const rad=(heading-map.getBearing())*Math.PI/180
  const el=map.getContainer()
  const offset=el.clientWidth*.195
  el.style.setProperty('--street-x',(x+offset*Math.sin(rad)).toFixed(1)+'px')
  el.style.setProperty('--street-y',(y-offset*Math.cos(rad)).toFixed(1)+'px')
}
function lookAhead(origin:Coordinates, heading:number, previous:Set<string>, visible:Set<string>, preferred:string|null) {
  const hits=buildings.flatMap(({id,coordinates:[lng,lat]})=>{
    if(!visible.has(id))return []
    const x=(lng-origin[0])*111320*Math.cos(origin[1]*Math.PI/180)
    const y=(lat-origin[1])*110575
    const distance=Math.hypot(x,y)
    const bearing=Math.atan2(x,y)*180/Math.PI
    const delta=Math.abs((bearing-heading+540)%360-180)
    if(distance<1 || distance>farLimit || delta>(previous.has(id)?32:22))return []
    return [{id,distance,bearing,far:distance>nearLimit,score:delta+distance/60-(preferred===id?8:0)}]
  }).sort((a,b)=>Number(a.far)-Number(b.far)||a.score-b.score)
  return {
    ids:new Set(hits.map(h=>h.id)),
    distant:new Set(hits.filter(h=>h.far).map(h=>h.id)),
    pages:hits.map(({id,distance,bearing})=>({id,bearing,meters:Math.max(10,Math.round(distance/10)*10)})),
    best:hits[0]??null
  }
}

function App() {
  const locale = useMemo(getLocaleFromPath, [])
  const t = translations[locale]
  const nextLocale: Locale = locale === 'en' ? 'ja' : 'en'
  const restoredState = useMemo(readRestoredMapState, [])
  const requestedSelectedId = useMemo(getRequestedSelectedId, [])
  const mapContainer = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MapLibreMap | null>(null)
  const userMarkerRef = useRef<maplibregl.Marker | null>(null)

  const selectedMarkerRef = useRef<maplibregl.Marker | null>(null)
  const visitTriggerRef = useRef<HTMLButtonElement>(null)
  const notebookTriggerRef = useRef<HTMLButtonElement>(null)
  const searchTriggerRef = useRef<HTMLButtonElement>(null)
  const settingsTriggerRef = useRef<HTMLButtonElement>(null)
  const settingsDialogRef = useRef<HTMLDialogElement>(null)
  const settingsTitleRef = useRef<HTMLHeadingElement>(null)
  const creditsTriggerRef = useRef<HTMLButtonElement>(null)
  const creditsDialogRef = useRef<HTMLDialogElement>(null)
  const creditsTitleRef = useRef<HTMLHeadingElement>(null)
  const creditsReturnFocusRef = useRef<HTMLButtonElement | null>(null)
  const collectionOriginRef = useRef<CollectionTab>(getRequestedCollectionTab())
  const collectionCloseRef = useRef<HTMLButtonElement>(null)
  const shareTriggerRef = useRef<HTMLButtonElement>(null)
  const shareCloseRef = useRef<HTMLButtonElement>(null)
  const collectionFocusTargetRef = useRef<'trigger' | 'preview' | 'share' | null>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const previewSurfaceRef = useRef<HTMLDivElement>(null)
  const previewContentRef = useRef<HTMLDivElement>(null)
  const previewReleaseAnimationRef = useRef<Animation | null>(null)
  const previewReleaseTargetRef = useRef<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(requestedSelectedId ?? restoredState?.selectedId ?? null)
  const [expanded, setExpanded] = useState(getRequestedExpandedState() ?? restoredState?.expanded ?? false)
  const selectedIdRef = useRef(selectedId)
  const expandedRef = useRef(expanded)
  selectedIdRef.current = selectedId
  expandedRef.current = expanded
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<MapCategory[]>([])
  const [perspectiveFilter, setPerspectiveFilter] = useState<PerspectiveId[]>([])
  const [categoryMode, setCategoryMode] = useState<'perspectives' | 'types'>('types')
  const [experienceMode, setExperienceMode] = useState<ExperienceMode>('explore')
  const [instrumentFocusId,setInstrumentFocusId] = useState<string|null>(null)

  const [instrumentGaze,setInstrumentGaze] = useState(0)
  const [instrumentUndo,setInstrumentUndo] = useState<
    {kind:'mark'; id:string; field:'saved'|'visited'; before:BuildingCollectionState; after:BuildingCollectionState}
    | {kind:'voice'; before:MapVoice[]; after:MapVoice[]}
    | null>(null)
  const experienceModeRef = useRef(experienceMode)
  experienceModeRef.current = experienceMode
  const experienceSnapshot = useSyncExternalStore(collectionStateStore.subscribe, collectionStateStore.getSnapshot, collectionStateStore.getSnapshot)
  const [mapVoices, setMapVoices] = useState<MapVoice[]>(() => {
    try { return readMapVoices(window.localStorage) } catch { return [] }
  })
  const mapVoicesRef = useRef(mapVoices)
  mapVoicesRef.current = mapVoices
  const [voiceDraft, setVoiceDraft] = useState<MapVoice | null>(null)
  const voiceDraftRef = useRef(voiceDraft)
  voiceDraftRef.current = voiceDraft
  const [voiceError, setVoiceError] = useState(false)
  const [voiceIndexOpen, setVoiceIndexOpen] = useState(false)
  const voiceToolRef = useRef<HTMLButtonElement>(null)
  const voiceIndexTriggerRef = useRef<HTMLButtonElement>(null)
  const voiceIndexPanelRef = useRef<HTMLElement>(null)

  const voiceEditing = voiceDraft !== null
  useEffect(() => {
    if (voiceIndexOpen) voiceIndexPanelRef.current?.querySelector<HTMLButtonElement>('button')?.focus({preventScroll:true})
  },[voiceIndexOpen])
  const [searchOpen, setSearchOpen] = useState(false)
  const [textSearch, setTextSearch] = useState(false)
  const [collectionOpen, setCollectionOpen] = useState(getRequestedCollectionState)
  const [collectionTab, setCollectionTab] = useState<CollectionTab>(getRequestedCollectionTab)
  const [shareOpen, setShareOpen] = useState(getRequestedShareState)
  const collectionOpenRef = useRef(collectionOpen)
  const shareOpenRef = useRef(shareOpen)
  collectionOpenRef.current = collectionOpen
  shareOpenRef.current = shareOpen
  const [locating, setLocating] = useState(false)
  const [mapBearing, setMapBearing] = useState(restoredState?.bearing ?? 0)
  const [notice, setNotice] = useState<string | null>(null)
  const [appearance, setAppearance] = useState<Appearance>(readAppearance)
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  const [initialMapState, setInitialMapState] = useState<InitialMapState>('loading')
  const nightPreview = appearance === 'night' || (appearance === 'system' && systemDark)
  const activeScheme = nightPreview ? 'night' : 'day'
  // Public default: the approved interaction design. The explicitly enabled
  // developer Color Lab retains the legacy palette editor.
  const colorLabEnabled = useMemo(
    () => (import.meta.env.DEV || import.meta.env.VITE_ENABLE_COLOR_LAB === 'true') && new URLSearchParams(window.location.search).get('lab') === 'color',
    [],
  )
  const interactionStudy = !colorLabEnabled
  const print = useMemo(() =>
    interactionStudy && (import.meta.env.DEV || __SGM_VERCEL_PREVIEW__)
      ? previewPrint(new URLSearchParams(window.location.search).get('inks'))
      : null, [interactionStudy])
  const inks = print?.inks[activeScheme]
  const [colorTokens, setColorTokens] = useState<ColorTokens>(() =>
    interactionStudy ? (print?.tokens ?? createInteractionStudyTokens()) : colorLabEnabled ? readColorLabDraft() : cloneColorTokens(),
  )
  useEffect(() => {
    if (colorLabEnabled) saveColorLabDraft(colorTokens)
  }, [colorLabEnabled, colorTokens])
  const activeColorTokens = colorTokens[activeScheme]
  const activeArchitecture = activeColorTokens.architecture
  const colorTokensRef = useRef(colorTokens)
  const markerUpdateIdRef = useRef(0)
  colorTokensRef.current = colorTokens
  // Async MapLibre style/image loading must use the latest requested appearance.
  const nightPreviewRef = useRef(nightPreview)
  nightPreviewRef.current = nightPreview
  const [weather, setWeather] = useState<WeatherState>({ temperature: null, condition: null })

  const selected = buildings.find((building) => building.id === selectedId) ?? null
  const surfaceState = collectionOpen ? 'collection' : expanded ? 'detail' : selected ? 'preview' : searchOpen ? 'search' : 'explore'
  const activeInstrument:InstrumentMode = experienceMode === 'browse' ? 'explore' : experienceMode
  const useSight=interactionStudy && surfaceState==='explore' && activeInstrument==='explore' && !voiceEditing
  const placingPoint=useRef(false)
  const inSphere=useRef(false)
  useLayoutEffect(()=>{if(!useSight)inSphere.current=false},[useSight])
  const sightPlaces=useMemo(()=>[
    ...buildings.map(b=>{
      const copy=getBuildingCopy(locale,b.id,b.name)
      return {id:b.id,name:copy.name,coordinates:b.coordinates,
        credit:[copy.previewArchitectCredit??copy.architectCredit,b.completionYear].filter(Boolean).join(' · ')}
    }),
    ...mapVoices.map(v=>({id:v.id,personal:true,coordinates:v.coordinates,credit:'',name:v.title||v.text.split(/\r?\n/)[0].slice(0,60)|| (locale==='ja'?'自分の点':'My point')}))
  ],[locale,mapVoices])
  const detailOrigin = useRef<string|null>(null)
  const focusRef = useRef(instrumentFocusId)
  focusRef.current = instrumentFocusId
  useEffect(()=>{if(selectedId!==detailOrigin.current)detailOrigin.current=null},[selectedId])
  const cameraRequest = useRef(0)
  const instrumentTarget = buildings.find(b=>b.id===instrumentFocusId)
  const reading = activeInstrument === 'explore' ? instrumentTarget : undefined
  const isSaved = !!reading && !!experienceSnapshot.buildings[reading.id]?.saved

  const savedCount = buildings.filter(b=>experienceSnapshot.buildings[b.id]?.saved).length
  const visitedCount = buildings.filter(b=>experienceSnapshot.buildings[b.id]?.visited).length
  const results = useMemo(() => {
    const normalizeSearch = (value: string) =>
      value.normalize('NFKC').replace(/[‘’]/g, "'").toLocaleLowerCase(locale)
    const normalized = normalizeSearch(query.trim())
    return buildings.filter((building) => {
      if (!normalized) return true
      const en = getBuildingCopy('en', building.id, building.name)
      const ja = getBuildingCopy('ja', building.id, building.name)
      const searchable = [
        building.name,
        ...building.architects,
        ...(building.aliases ?? []),
        ...(building.pdaAwardYear != null ? [
          'P*DA', 'PDA',
          `P*DA ${building.pdaAwardYear}`, `PDA ${building.pdaAwardYear}`,
          "President's Design Award",
        ] : []),
        en.name, en.architectCredit,
        ja.name, ja.architectCredit,
      ]
      return normalizeSearch(searchable.join(' ')).includes(normalized)
    })
  }, [locale, query])
  const hasSearchQuery = query.trim().length > 0
  const [keyboardInset, setKeyboardInset] = useState(0)
  useEffect(() => {
    const viewport = window.visualViewport
    if (!searchOpen || !textSearch || !viewport) { setKeyboardInset(0); return }
    const update = () => setKeyboardInset(Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop))
    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => { viewport.removeEventListener('resize', update); viewport.removeEventListener('scroll', update) }
  }, [searchOpen, textSearch])

  const emphasis = useMemo(()=>{
    if(hasSearchQuery)return new Set(results.map(b=>b.id))
    if(categoryMode==='perspectives'&&perspectiveFilter.length)
      return new Set(buildings.filter(b=>getPerspectiveIds(b.id).some(id=>perspectiveFilter.includes(id))).map(b=>b.id))
    if(categoryMode==='types'&&categoryFilter.length)
      return new Set(buildings.filter(b=>categoryFilter.includes(getMapCategory(b.buildingType)!)).map(b=>b.id))
    return null
  },[categoryFilter,perspectiveFilter,categoryMode,hasSearchQuery,results])
  const [look,setLook]=useState<LookPhase>('off')
  const [ahead,setAhead]=useState<Set<string>>(new Set())
  const [distant,setDistant]=useState<Set<string>>(new Set())
  const [range,setRange]=useState(0)
  // The last compass sample is also the reading order once the eye closes.
  const pagesRef=useRef<{id:string;meters:number;bearing:number}[]>([])
  const [arrival,setArrival]=useState<Coordinates|null>(null)
  const glanced=useRef(false)
  const lookSession=useRef(0)
  // MapLibre installs its click handler once. Use the same committed action
  // as the eye button, without capturing the initial compass state.
  const scanTap=useRef<(() => void)|null>(null)
  const lookFilter=useRef(emphasis)
  lookFilter.current=emphasis
  const looking=look==='live'||look==='held'
  const ja=locale==='ja'
  const compassMissing=ja?'方位を取得できません。地図の点を選べます。':'Compass unavailable. Tap a point on the map.'
  const stopLook=useCallback(()=>{
    ++lookSession.current
    aimEyes(visitTriggerRef.current,null)
    setLook('off')
  },[])
  function pressEyes(){
    if(look==='live'){
      if(range<=0 || !pagesRef.current.length){stopLook();return}
      ++lookSession.current
      setLook('held')
      if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
        visitTriggerRef.current?.querySelector('svg')?.animate?.(
          [{transform:'scaleY(1)'},{transform:'scaleY(.12)',offset:.38},
           {transform:'scaleY(.12)',offset:.46},{transform:'scaleY(1)'}],
          {duration:170,easing:'ease-out'})
      }
      return
    }
    if(look==='waiting'){stopLook();return}
    if(!navigator.geolocation || !window.DeviceOrientationEvent){setNotice(compassMissing);return}
    const session=++lookSession.current
    aimEyes(visitTriggerRef.current,null)
    pagesRef.current=[]
    setRange(0)
    setAhead(new Set())
    setLook('waiting')
    setNotice(null)
    setInstrumentFocusId(null)
    // iOS requires the permission request in the tap itself.
    const sensor=window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {requestPermission?:()=>Promise<string>}
    async function enable(){
      try {
        const permission=await sensor.requestPermission?.()
        if(session!==lookSession.current)return
        if(permission && permission!=='granted')throw Error()
        setLook('live')
      }catch{
        if(session===lookSession.current){stopLook();setNotice(compassMissing)}
      }
    }
    void enable()
  }
  const lookContext=surfaceState==='explore' && activeInstrument==='explore' && !voiceEditing
  useEffect(()=>{
    if(!lookContext){stopLook();return}
    if(look==='off')return
    const map=mapRef.current
    if(!map)return
    const cancel=()=>stopLook()
    const hide=()=>{if(document.hidden && look==='live')stopLook()}
    map.on('dragstart',cancel)
    const pinch=(e:{originalEvent?:unknown})=>{if(e.originalEvent)cancel()}
    map.on('zoomstart',pinch)
    map.on('rotatestart',cancel)
    document.addEventListener('visibilitychange',hide)
    return ()=>{
      map.off('dragstart',cancel)
      map.off('zoomstart',pinch)
      map.off('rotatestart',cancel)
      document.removeEventListener('visibilitychange',hide)
    }
  },[look,lookContext,stopLook])
  useEffect(()=>{
    if(look==='off'){userMarkerRef.current?.setRotation(0);setRange(0);setAhead(new Set());return}
    const map=mapRef.current
    if(!map || look!=='live'||!lookContext)return
    const session=lookSession.current
    let disposed=false, position:Coordinates|undefined, heading=NaN, last=0, aligned=false
    let ids=new Set<string>(), farIds=new Set<string>(), preferred:string|null=null
    const valid=()=>!disposed && session===lookSession.current
    const fail=(message:string)=>{if(valid()){stopLook();setNotice(message)}}
    const timer=window.setTimeout(()=>fail(position?compassMissing:(ja?'現在地を確認できません。':'Location unavailable.')),12000)
    const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)')
    function update(){
      if(!valid()||!position||!Number.isFinite(heading)||!map)return
      window.clearTimeout(timer)
      // The tip of the original ink arrow points north-east.
      userMarkerRef.current?.setRotation(heading-map.getBearing()-45)
      if(!reduceMotion.matches)focusStreet(map,position,heading)
      const visible=new Set(getInstrumentOrder(map).filter(id=>!lookFilter.current||lookFilter.current.has(id)))
      const result=lookAhead(position,heading,ids,visible,preferred)
      if(!aligned || ids.size!==result.ids.size || [...ids].some(id=>!result.ids.has(id))){
        ids=result.ids
        setAhead(ids)
      }
      if(!aligned || farIds.size!==result.distant.size || [...farIds].some(id=>!result.distant.has(id))){
        farIds=result.distant
        setDistant(farIds)
      }
      aimEyes(visitTriggerRef.current,(result.best?.bearing??heading)-map.getBearing())
      pagesRef.current=result.pages
      preferred=result.best?.id??null
      setInstrumentFocusId(preferred)
      setRange(result.pages[0]?.meters??-1)
      aligned=true
    }
    const orient=(event:DeviceOrientationEvent)=>{
      const angle=compassAngle(event,window.screen.orientation?.angle??window.orientation??0)
      if(!valid()||!Number.isFinite(angle)|| (Number.isFinite(heading)&&performance.now()-last<90))return
      last=performance.now()
      heading=angle
      update()
    }
    window.addEventListener('deviceorientation',orient)
    window.addEventListener('deviceorientationabsolute',orient as EventListener)
    map.on('moveend',update)
    const watch=navigator.geolocation.watchPosition(({coords})=>{
      if(!valid())return
      const point:Coordinates=[coords.longitude,coords.latitude]
      if(!onMappedLand(point)){fail(ja?'シンガポールの地図上で使えます。':'Available in Singapore.');return}
      const first=!position
      position=point
      if(userMarkerRef.current)userMarkerRef.current.setLngLat(point)
      else showPosition(map,point)
      // Fit the outer band once. Turning must never change the scale.
      if(first)map.jumpTo({center:point,zoom:areaZoom(map.getContainer().clientWidth,farLimit*2.22)})
      update()
    },()=>fail(ja?'現在地を確認できません。':'Location unavailable.'),{enableHighAccuracy:true,maximumAge:10000,timeout:10000})
    return ()=>{
      disposed=true
      window.clearTimeout(timer)
      navigator.geolocation.clearWatch(watch)
      map.getContainer().style.removeProperty('--street-x')
      map.getContainer().style.removeProperty('--street-y')
      window.removeEventListener('deviceorientation',orient)
      window.removeEventListener('deviceorientationabsolute',orient as EventListener)
      map.off('moveend',update)
    }
  },[look,lookContext,stopLook,compassMissing,ja])
  const scanning=lookContext && (look==='waiting'||look==='live')
  useLayoutEffect(()=>{
    scanTap.current=scanning?pressEyes:null
    return ()=>{scanTap.current=null}
  })
  // A single glance after first location acquisition, only when there
  // really is a nearby building in view. Never interrupt a map gesture.
  useEffect(()=>{
    const map=mapRef.current,eye=visitTriggerRef.current
    if(!map || !eye || !arrival || glanced.current || !lookContext || look!=='off'
      || initialMapState!=='hidden' || instrumentTarget || window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
    let motion:Animation|undefined
    function cancel(){
      window.clearTimeout(timer)
      motion?.cancel()
    }
    const timer=window.setTimeout(()=>{
      if(!map || !eye || !arrival || map.isMoving() || document.hidden)return
      const origin=map.project(arrival), here=maplibregl.LngLat.convert(arrival)
      const visible=new Set(getInstrumentOrder(map))
      const nearest=buildings.filter(b=>visible.has(b.id) && (!lookFilter.current||lookFilter.current.has(b.id)))
        .map(b=>({p:map.project(b.coordinates),meters:here.distanceTo(maplibregl.LngLat.convert(b.coordinates))}))
        .filter(b=>b.meters<=farLimit && b.meters>1).sort((a,b)=>a.meters-b.meters)[0]
      const pupils=eye.querySelector('.instrument-pupils')
      if(!nearest||!pupils)return
      glanced.current=true
      const angle=Math.atan2(nearest.p.y-origin.y,nearest.p.x-origin.x)
      const toward='translate('+(1.18*Math.cos(angle))+'px,'+(2.52*Math.sin(angle))+'px)'
      motion=pupils.animate([
        {transform:'translate(0,0)'},{transform:toward,offset:.18},
        {transform:toward,offset:.69},{transform:'translate(0,0)'}
      ],{duration:1050,easing:'ease-in-out'})
    },950)
    map.on('dragstart',cancel)
    map.on('zoomstart',cancel)
    return ()=>{cancel();map.off('dragstart',cancel);map.off('zoomstart',cancel)}
  },[arrival,initialMapState,lookContext,look,instrumentTarget])
  const farFocus=!!reading && distant.has(reading.id)
  const scanName=scanning && reading?getBuildingCopy(locale,reading.id,reading.name).name:''
  const pageCount=look==='held'?pagesRef.current.length:0
  const pageNumber=pageCount?pagesRef.current.findIndex(p=>p.id===instrumentFocusId)+1:0
  const eyeLabel=look==='live' && range>0 ? (ja?'タップで方向を固定':'Tap to lock direction')
    :look==='held' ? (pageCount>1
      ? (ja?'左右になぞって建築を切替、タップで追従を再開':'Swipe to browse matches, tap to resume compass')
      : (ja?'追従を再開':'Resume compass'))
    :look!=='off' ? (ja?'探索を終了':'Exit compass')
    : (ja?'向いている方向の建築を探す':'Find buildings ahead')
  const lookStatus=look==='waiting'||(look==='live'&&!range)?(ja?'方位を確認中…':'Finding direction…'):
    looking ? (look==='held'?(ja?'固定':'Locked'):(ja?'前方':'Ahead'))+' · '+
      (range>0?(ja?'約 ':'~')+range+' m'+(pageCount>1?' · '+pageNumber+'/'+pageCount:''):(ja?'候補なし':'No matches')):''


  useEffect(() => {
    const map = mapRef.current
    const source = map?.getSource('sgm-experience') as GeoJSONSource | undefined
    if (!map || !source) return
    const features = createExperienceFeatures(experienceMode, buildings, experienceSnapshot, mapVoices.map(v=>({...v,text:v.title??''})))
    if (experienceMode === 'voices' && voiceDraft) {
      features.features.push({type:'Feature',geometry:{type:'Point',coordinates:voiceDraft.coordinates},properties:{kind:'voice-draft'}})
    }
    source.setData(features)
    installExperienceMarks(map,activeColorTokens.interaction.selectedIndicator)
    setPaint(map,'sgm-trace-line','line-color',activeColorTokens.interaction.selectedIndicator)
    setPaint(map,'sgm-voice-dot','circle-color',activeColorTokens.interaction.selectedIndicator)
    setPaint(map,'sgm-voice-label','text-color',activeColorTokens.interaction.identity)
    setPaint(map,'sgm-voice-label','text-halo-color',activeColorTokens.neutral.canvas)
    setPaint(map,'sgm-voice-draft','circle-stroke-color',activeColorTokens.interaction.selectedIndicator)
  }, [experienceMode, experienceSnapshot, mapVoices, voiceDraft?.coordinates, initialMapState, activeColorTokens])

  const toggleExperience = (mode: ExperienceMode) => {
    const next = mode
    setInstrumentFocusId(null)
    setExperienceMode(next)
    setVoiceIndexOpen(false)
    setVoiceDraft(null)
    setNotice(null)
    setVoiceError(false)
    setSearchOpen(false)
    setTextSearch(false)
    setQuery('')
    setCategoryFilter([])
    setPerspectiveFilter([])
    searchInputRef.current?.blur()
  }
  const persistPlaces=(next:MapVoice[])=>{
    try{
      if(!writeMapVoices(window.localStorage,next))throw Error('storage')
      setInstrumentUndo({kind:'voice',before:mapVoicesRef.current,after:next})
      mapVoicesRef.current=next
      setMapVoices(next)
      return true
    }catch{
      if(voiceDraftRef.current)setVoiceError(true)
      else setNotice(t.collectionSaveError)
      return false
    }
  }
  const startVoice = (coordinates: Coordinates, existing?: MapVoice, quick=false) => {
    setVoiceError(false)
    setNotice(null)
    setVoiceIndexOpen(false)
    if(existing){setVoiceDraft(existing);return}
    if(mapVoicesRef.current.length >= VOICE_LIMIT){
      setNotice(locale==='ja'?'自分の点は80件までです':'Maximum of 80 personal places')
      return
    }
    const place={id:crypto.randomUUID?.() ?? Date.now()+'-'+Math.random(),coordinates,title:'',text:''}
    if(!persistPlaces([...mapVoicesRef.current,place]))return
    if(quick)setInstrumentFocusId(place.id)
    else setVoiceDraft(place)
    return place.id
  }
  const closeVoiceEditor=()=>{
    setVoiceDraft(null)
    setVoiceError(false)
    window.requestAnimationFrame(()=>voiceToolRef.current?.focus({preventScroll:true}))
  }
  const saveVoice=(remove=false)=>{
    if(!voiceDraft)return
    const edited={...voiceDraft,title:voiceDraft.title?.trim()??'',text:voiceDraft.text.trim()}
    const next=remove ? mapVoicesRef.current.filter(v=>v.id!==edited.id)
      : mapVoicesRef.current.map(v=>v.id===edited.id?edited:v)
    if(persistPlaces(next)){
      if(interactionStudy)setInstrumentFocusId(remove?null:edited.id)
      closeVoiceEditor()
    }
  }

  const openCollection = (tab: CollectionTab) => {
    collectionOriginRef.current = tab
    setCollectionTab(tab)
    const url = new URL(window.location.href)
    url.searchParams.set('view', 'collection')
    url.searchParams.set('collectionTab', tab)
    url.searchParams.delete('share')
    window.history.pushState({ ...window.history.state, sgmCollection: true }, '', url)
    setSearchOpen(false)
    setQuery('')
    searchInputRef.current?.blur()
    collectionFocusTargetRef.current = null
    setCollectionOpen(true)
  }

  const closeCollection = () => {
    collectionFocusTargetRef.current = 'trigger'
    if (window.history.state?.sgmCollection) {
      window.history.back()
      return
    }
    const url = new URL(window.location.href)
    url.searchParams.delete('view')
    url.searchParams.delete('collectionTab')
    url.searchParams.delete('share')
    window.history.replaceState({ ...window.history.state, sgmCollection: false, sgmShare: false }, '', url)
    setShareOpen(false)
    setCollectionOpen(false)
  }

  const openShareRecord = () => {
    const url = new URL(window.location.href)
    url.searchParams.set('view', 'collection')
    url.searchParams.set('collectionTab', 'visited')
    url.searchParams.set('share', 'record')
    setCollectionTab('visited')
    window.history.pushState({ ...window.history.state, sgmCollection: true, sgmShare: true }, '', url)
    setShareOpen(true)
  }

  const closeShareRecord = () => {
    collectionFocusTargetRef.current = 'share'
    if (window.history.state?.sgmShare) {
      window.history.back()
      return
    }
    const url = new URL(window.location.href)
    url.searchParams.delete('share')
    url.searchParams.set('collectionTab', 'visited')
    window.history.replaceState({ ...window.history.state, sgmShare: false }, '', url)
    setShareOpen(false)
  }

  const showOnMap=(building:Building,keyboard:boolean)=>{
    setExpanded(false)
    setSelectedId(null)
    setSearchOpen(false)
    setExperienceMode('explore')
    setQuery('')
    setTextSearch(false)
    setInstrumentFocusId(building.id)
    searchInputRef.current?.blur()
    window.requestAnimationFrame(()=>{
      const map=mapRef.current
      if(map)map.easeTo({center:building.coordinates,zoom:Math.max(14,map.getZoom()),duration:motionDuration(300)})
      if(keyboard)visitTriggerRef.current?.focus({preventScroll:true})
    })
  }
  const chooseCollectionBuilding = (building: Building, keyboardActivated: boolean) => {
    const url = new URL(window.location.href)
    for(const key of ['view','collectionTab','share','selected','sheet'])url.searchParams.delete(key)
    window.history.replaceState({ ...window.history.state, sgmCollection:false,sgmShare:false }, '', url)
    collectionFocusTargetRef.current=null
    setShareOpen(false)
    setCollectionOpen(false)
    showOnMap(building,keyboardActivated)
  }

  const releasePreview = () => {
    const surface = previewSurfaceRef.current
    const releasingId = selectedIdRef.current
    const finish = () => {
      if (selectedIdRef.current !== releasingId) return
      previewReleaseAnimationRef.current = null
      previewReleaseTargetRef.current = null
      setSelectedId(null)
      setExpanded(false)
      setSearchOpen(false)
      setQuery('')
      searchInputRef.current?.blur()
    }

    if (!surface || expandedRef.current || !releasingId) {
      finish()
      return
    }

    previewReleaseAnimationRef.current?.cancel()
    const animation = surface.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      {
        duration: prefersReducedMotion() ? 80 : 140,
        easing: prefersReducedMotion() ? 'linear' : 'cubic-bezier(.2, 0, 1, .9)',
        fill: 'forwards',
      },
    )
    previewReleaseAnimationRef.current = animation
    previewReleaseTargetRef.current = releasingId
    animation.addEventListener('finish', finish, { once: true })
  }

  useEffect(() => {
    const target = previewReleaseTargetRef.current
    if (!target || target === selectedId) return
    previewReleaseAnimationRef.current?.cancel()
    previewReleaseAnimationRef.current = null
    previewReleaseTargetRef.current = null
  }, [selectedId])

  const closeInformation = (keyboard:boolean) => {
    const origin=detailOrigin.current
    if(origin && origin===selectedId){
      detailOrigin.current=null
      releasePreview()
      setInstrumentFocusId(origin)
    }else setExpanded(false)
    if(keyboard)window.requestAnimationFrame(()=>{
      const target=origin?visitTriggerRef.current:previewContentRef.current?.querySelector<HTMLButtonElement>('.preview-details')
      target?.focus({preventScroll:true})
    })
  }

  useEffect(() => {
    let cancelled = false
    const loadWeather = async () => {
      try {
        const [temperatureResponse, forecastResponse] = await Promise.all([
          fetch(weatherTemperatureUrl),
          fetch(weatherForecastUrl),
        ])
        if (!temperatureResponse.ok || !forecastResponse.ok) throw new Error('Weather request failed')
        const temperatureJson: unknown = await temperatureResponse.json()
        const forecastJson: unknown = await forecastResponse.json()
        const nextWeather = parseWeatherPayloads(temperatureJson, forecastJson)
        if (!cancelled) setWeather(nextWeather)
      } catch {
        if (!cancelled) setWeather({ temperature: null, condition: null })
      }
    }
    loadWeather()
    const timer = window.setInterval(loadWeather, 5 * 60 * 1000)
    return () => { cancelled = true; window.clearInterval(timer) }
  }, [])

  useEffect(() => {
    const preference = window.matchMedia('(prefers-color-scheme: dark)')
    const sync = () => setSystemDark(preference.matches)
    preference.addEventListener('change', sync)
    return () => preference.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.appearance = nightPreview ? 'night' : 'day'
    document.documentElement.style.backgroundColor = activeColorTokens.neutral.canvas
    document.body.style.backgroundColor = activeColorTokens.neutral.canvas
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', activeColorTokens.neutral.canvas)
  }, [activeColorTokens.neutral.canvas, nightPreview])

  useEffect(() => {
    if (initialMapState !== 'fading') return
    const timer = window.setTimeout(
      () => setInitialMapState('hidden'),
      prefersReducedMotion() ? 0 : 240,
    )
    return () => window.clearTimeout(timer)
  }, [initialMapState])

  const selectAppearance = (nextAppearance: 'day' | 'night') => {
    setAppearance(nextAppearance)
    try { window.localStorage.setItem(appearanceKey, nextAppearance) } catch { /* Private browsing can restrict storage. */ }
  }

  const toggleAppearance = () => {
    selectAppearance(nightPreview ? 'day' : 'night')
  }

  useEffect(() => {
    const map = mapRef.current
    if (!map || !map.getLayer('building-pins')) return
    applyMapTheme(map, activeColorTokens, nightPreview, interactionStudy)
    if (interactionStudy) applySingaporeFocus(map, activeColorTokens.geographic.background)
    if (isMrtNetworkEnabled(window.location.search)) applyMrtNetworkAppearance(map, nightPreview ? 'night' : 'day',colorTokensRef.current)
    else if (isMrtPilotEnabled(window.location.search)) applyMrtPilotAppearance(map, nightPreview ? 'night' : 'day')
  }, [activeColorTokens, nightPreview, interactionStudy])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !map.getLayer('building-pins')) return
    const updateId = ++markerUpdateIdRef.current
    void updateMarkerImages(map, activeArchitecture, activeScheme, () => (
      markerUpdateIdRef.current === updateId && mapRef.current === map
    ), interactionStudy).then(() => {
      if (markerUpdateIdRef.current === updateId && mapRef.current === map) map.triggerRepaint()
    })
    const source = map.getSource('buildings') as GeoJSONSource | undefined
    source?.setData(featureCollection(selectedIdRef.current, locale, activeArchitecture))
    setPaint(map, 'building-dots', 'circle-color', ['coalesce', ['get', 'mapCategoryColor'], activeArchitecture.genericFill])
    setPaint(map, 'building-dots', 'circle-stroke-color', activeArchitecture.markerOutline)
    return () => { markerUpdateIdRef.current += 1 }
  }, [activeArchitecture, activeScheme, locale, interactionStudy])

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = 'ltr'
    const url = new URL(window.location.href)
    legacyComparisonParams.forEach((param) => {
      if (param !== 'lab' || !colorLabEnabled) url.searchParams.delete(param)
    })
    window.history.replaceState({}, '', url)
  }, [colorLabEnabled, locale])

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return

    setInitialMapState('loading')
    let disposed = false
    let disposeMrtNetwork: (() => void) | null = null
    let disposeCharacterLab: (() => void) | null = null
    let readyTimeout: number | undefined

    const finishInitialLoad = () => {
      if (disposed) return
      if (readyTimeout !== undefined) window.clearTimeout(readyTimeout)
      setInitialMapState('fading')
    }

    let map: MapLibreMap
    try {
      // Opt-in comparison camera for this experiment; the normal opening
      // view remains unchanged without ?cartographyPreview=marina.
      const reviewParams = new URLSearchParams(window.location.search)
      const studyCamera = getCartographyStudyCamera(reviewParams.get('cartographyPreview'))
      const reviewZoom = studyCamera ? getCartographyReviewZoom(reviewParams.get('cartographyZoom')) : null
      const localRoads = interactionStudy && currentRegions()
      if (localRoads) maplibregl.addProtocol('archimap',loadDistrictTile)
      map = new maplibregl.Map({
        ...(localRoads ? {transformRequest:tileRequest} : {}),
        container: mapContainer.current,
        style: 'https://tiles.openfreemap.org/styles/liberty',
        // An explicit comparison URL overrides a saved camera to make A/B reliable.
        ...(studyCamera
          ? { center: studyCamera.center, zoom: reviewZoom ?? studyCamera.zoom }
          : restoredState
            ? { center: restoredState.center, zoom: restoredState.zoom }
            : interactionStudy && !requestedSelectedId
              ? { center: cityHall, zoom: areaZoom(mapContainer.current.clientWidth) }
              : { bounds: overviewBounds, fitBoundsOptions: { padding: overviewPadding, maxZoom: 12 } }),
        bearing: restoredState?.bearing ?? 0,
        pitch: 0,
        minPitch: 0,
        maxPitch: 0,
        touchPitch: false,
        pitchWithRotate: false,
        minZoom: 9,
        maxZoom: 18,
        attributionControl: false,
        locale: t.mapControls,
      })
    } catch {
      setInitialMapState('error')
      return
    }

    readyTimeout = window.setTimeout(() => {
      if (!disposed) setInitialMapState('error')
    }, 15000)

    // Visible map source credits and the detailed licence dialog are rendered
    // as React UI outside MapLibre; avoid its long expanding attribution popup.
    // Keep sources/terms synchronised if the basemap or MRT dataset changes.

    map.on('load', async () => {
      // Apply geographic styling before asynchronous marker SVG decoding.
      // Otherwise Liberty's original buildings and linework can briefly appear.
      const initialScheme = nightPreviewRef.current ? 'night' : 'day'
      const initialTokens = colorTokensRef.current[initialScheme]
      const shouldAuditCartography = import.meta.env.DEV &&
        new URLSearchParams(window.location.search).get('cartographyAudit') === '1'
      const originalLayerState = shouldAuditCartography ? snapshotCartographyLayers(map) : null
      applyMapStructure(map)
      addSingaporeCityLabel(map, mapPaletteFromTokens(initialTokens))
      if (interactionStudy) applyMapTheme(map, initialTokens, nightPreviewRef.current, true)
      else applyMapColors(map, mapPaletteFromTokens(initialTokens))
      if (interactionStudy) applySingaporeFocus(map, initialTokens.geographic.background)
      await Promise.all([
        updateMarkerImages(map, colorTokensRef.current.day.architecture, 'day', () => !disposed, interactionStudy),
        updateMarkerImages(map, colorTokensRef.current.night.architecture, 'night', () => !disposed, interactionStudy),
      ])
      if (isMrtNetworkEnabled(window.location.search)) {
        try {
          disposeMrtNetwork = installMrtNetwork(map, colorTokensRef.current, initialScheme)
        } catch (error) {
          console.warn('MRT v0.3 network preview unavailable:', error)
        }
      } else if (isMrtPilotEnabled(window.location.search)) {
        try {
          await installMrtPilot(map, colorTokensRef.current, initialScheme)
        } catch (error) {
          console.warn('MRT v0.2 caplet prototype unavailable:', error)
        }
      }
      map.addSource('buildings', { type: 'geojson', data: featureCollection(selectedId, locale, initialTokens.architecture) })
      map.addLayer({
        id: 'building-hit-targets', type: 'circle', source: 'buildings',
        layout: { 'circle-sort-key': ['case', ['get', 'selected'], 1, 0] },
        paint: { 'circle-radius': 26, 'circle-opacity': 0 },
      })
      map.addLayer({
        id: 'building-dots', type: 'circle', source: 'buildings', maxzoom: markerSwitchZoom,
        filter: ['==', ['get', 'selected'], false],
        paint: {
          // Keep overview dots quiet while retaining category colors and touch targets.
          'circle-radius': interactionStudy ? ['interpolate', ['linear'], ['zoom'], 9, 2.8, 12, 3.2, markerSwitchZoom, 3.8] : ['interpolate', ['linear'], ['zoom'], 9, 5, 12, 5.2, markerSwitchZoom, 5.6],
          'circle-color': ['coalesce', ['get', 'mapCategoryColor'], initialTokens.architecture.genericFill],
          'circle-stroke-color': initialTokens.architecture.markerOutline,
          'circle-stroke-width': interactionStudy ? 0 : 1.4,
          'circle-opacity': 1,
        },
      })
      map.addLayer({
        id: 'building-pins', type: 'symbol', source: 'buildings', minzoom: markerSwitchZoom,
        filter: ['==', ['get', 'selected'], false],
        layout: { 'icon-image': ['concat', 'building-pin-day-', ['coalesce', ['get', 'mapCategory'], 'fallback']], 'icon-anchor': interactionStudy ? 'center' : 'bottom', 'icon-overlap': 'always', 'icon-ignore-placement': false },
        paint: { 'icon-opacity': 1 },
      })
      map.addLayer({
        id: 'building-pin-selected', type: 'symbol', source: 'buildings',
        filter: ['==', ['get', 'selected'], true],
        layout: { 'icon-image': 'building-pin-selected', 'icon-anchor': interactionStudy ? 'center' : 'bottom', 'icon-overlap': 'always', 'icon-ignore-placement': false },
        paint: { 'icon-opacity': 0 },
      })
      map.addLayer({
        id: 'building-labels', type: 'symbol', source: 'buildings', minzoom: markerSwitchZoom,
        filter: ['==', ['get', 'selected'], false],
        layout: { 'text-field': ['get', 'name'], 'text-size': 13, 'text-anchor': 'left', 'text-justify': 'auto', 'text-variable-anchor-offset': interactionStudy ? ['left', [1, 0], 'right', [-1, 0], 'bottom', [0, 1], 'top', [0, -1]] : ['left', [1.55, -1.3], 'right', [-1.55, -1.3], 'bottom', [0, -1.7], 'top', [0, 1.7]], 'text-max-width': 12 },
        paint: { 'text-color': initialTokens.typography.architectureLabel, 'text-halo-color': initialTokens.typography.geographicHalo, 'text-halo-width': 1 },
      })
      installExperienceMarks(map,initialTokens.interaction.selectedIndicator)
      map.addSource('sgm-experience', { type:'geojson', data: { type:'FeatureCollection', features:[] } })
      map.addLayer({ id:'sgm-trace-line', type:'line', source:'sgm-experience', filter:['==',['get','kind'],'trace-line'], layout:{'line-cap':'round','line-join':'round'}, paint:{'line-color':initialTokens.typography.primary,'line-width':['interpolate',['linear'],['zoom'],9,1.1,13.5,1.5,18,1.8],'line-opacity':.6,'line-dasharray':[1.2,2]} }, 'building-dots')
      map.addLayer({ id:'sgm-explore-ring', type:'symbol', source:'sgm-experience', filter:['==',['get','kind'],'explore'], layout:{'icon-image':'sgm-saved-mark','icon-size':['interpolate',['linear'],['zoom'],9,.52,13.5,.78,18,1],'icon-overlap':'always','icon-ignore-placement':true,'icon-rotation-alignment':'viewport'} })
      map.addLayer({ id:'sgm-trace-point', type:'symbol', source:'sgm-experience', filter:['==',['get','kind'],'trace'], layout:{'icon-image':'sgm-visited-mark','icon-size':['interpolate',['linear'],['zoom'],9,.55,13.5,.8,18,1],'icon-overlap':'always','icon-ignore-placement':true,'icon-rotation-alignment':'viewport'} })
      map.addLayer({ id:'sgm-voice-dot', type:'circle', source:'sgm-experience', filter:['==',['get','kind'],'voice'], paint:{'circle-radius':3,'circle-color':initialTokens.interaction.selectedIndicator} })
      map.addLayer({ id:'sgm-voice-label', type:'symbol', source:'sgm-experience', minzoom:12.5, filter:['==',['get','kind'],'voice'], layout:{'text-field':['get','text'],'text-size':['interpolate',['linear'],['zoom'],12.5,13,16,15,19,16],'text-variable-anchor':['left','right','top','bottom'],'text-radial-offset':.75,'text-justify':'auto','text-max-width':12,'text-allow-overlap':false,'text-rotation-alignment':'viewport'}, paint:{'text-color':initialTokens.typography.primary,'text-halo-color':initialTokens.neutral.canvas,'text-halo-width':1.2} })
      map.addLayer({ id:'sgm-voice-draft', type:'circle', source:'sgm-experience', filter:['==',['get','kind'],'voice-draft'], paint:{'circle-radius':12,'circle-opacity':0,'circle-stroke-color':initialTokens.interaction.selectedIndicator,'circle-stroke-width':2} })
      applyMapTheme(map, initialTokens, nightPreviewRef.current, interactionStudy)
      if (interactionStudy) applySingaporeFocus(map, initialTokens.geographic.background)
      // Retain hit testing and the original color lab. On the map a single layer owns all architectural marks.
      if(interactionStudy)for(const id of ['building-dots','building-pins','building-pin-selected','building-labels','sgm-explore-ring','sgm-trace-point','sgm-voice-dot','sgm-voice-draft','sgm-trace-line']){
        map.setLayoutProperty(id,'visibility','none')
      }
      applyProductionTypeScaleToMap(map)
      if (interactionStudy) applyPlaceType(map)
      if (!interactionStudy) try {
        const faces = await document.fonts.load('400 24px "Shantell Sans"', 'Singapore')
        if (!disposed && faces.length > 0 && faces.every(face => face.status === 'loaded')) {
          map.setGlyphs('')
          for (const layer of map.getStyle().layers) {
            if (layer.type === 'symbol' && layer.layout?.['text-field'] !== undefined) {
              map.setLayoutProperty(layer.id, 'text-font', ['Shantell Sans', 'Arial', 'sans-serif'])
            }
          }
        }
      } catch (error) {
        console.warn('Archimap map typography preview unavailable:', error)
      }
      if (disposed) return
      if (originalLayerState) {
        const initialById = new Map(originalLayerState.map(layer => [layer.id, layer]))
        console.table(snapshotCartographyLayers(map).map(layer => ({
          ...layer,
          originalVisibility: initialById.get(layer.id)?.visibility ?? 'new',
          originalMinzoom: initialById.get(layer.id)?.minzoom ?? 'new',
        })))
      }

      // Do not uncover the application at MapLibre's generic `load` event.
      // First render the SGM sources and layers, then wait until MapLibre has
      // no outstanding camera/style/tile work for this initial frame.
      map.triggerRepaint()
      map.once('render', () => map.once('idle', finishInitialLoad))
      const deepLinkedBuilding = buildings.find((building) => building.id === requestedSelectedId)
      if (deepLinkedBuilding && !restoredState) {
        window.requestAnimationFrame(() => revealBuilding(map, deepLinkedBuilding.coordinates))
      }

      map.on('click', (event) => {
        if (voiceDraftRef.current) return
        // A map tap during a scan holds the current sighting, even over a
        // different building. Let MapLibre distinguish taps from drags.
        if(scanTap.current){scanTap.current();return}
        if (!selectedIdRef.current&&!collectionOpenRef.current&&experienceModeRef.current!=='browse'){
          touchInstrument(map,event.point.x,event.point.y,experienceModeRef.current)
          return
        }

        const currentBuilding = buildings.find((building) => building.id === selectedIdRef.current)
        const currentPoint = currentBuilding ? map.project(currentBuilding.coordinates) : null
        const currentPin = currentBuilding && currentPoint &&
          (interactionStudy ? Math.hypot(currentPoint.x - event.point.x, currentPoint.y - event.point.y) <= 26 :
            Math.abs(currentPoint.x - event.point.x) <= selectedPinWidth / 2 &&
            event.point.y >= currentPoint.y - selectedPinHeight &&
            event.point.y <= currentPoint.y)
          ? currentBuilding
          : null
        const candidates = buildings
          .map((building) => {
            const point = map.project(building.coordinates)
            return { building, distance: Math.hypot(point.x - event.point.x, point.y - event.point.y) }
          })
          .filter(({ distance }) => distance <= 26)
          .sort((a, b) => a.distance - b.distance)
        const nearest = currentPin ?? candidates[0]?.building

        if (nearest) {
          // Detail remains nonmodal: map gestures and the current pin keep the
          // record open. In Preview the current pin toggles closed; choosing a
          // different building returns to Preview for identification.
          if (expandedRef.current && nearest.id === selectedIdRef.current) return
          if (nearest.id === selectedIdRef.current) {
            releasePreview()
            return
          }
          setSelectedId(nearest.id)
          setExpanded(false)
          setSearchOpen(false)
          setQuery('')
          searchInputRef.current?.blur()
          const targetZoom = map.getZoom() < distantSelectionZoomThreshold
            ? distantSelectionTargetZoom
            : undefined
          window.requestAnimationFrame(() => revealBuilding(map, nearest.coordinates, targetZoom))
        } else if (!expandedRef.current) {
          // Compact Preview is transient and releases back to the map.
          // Detail is persistent until Back/Escape/Home or another building.
          releasePreview()
        }
      })
      map.on('mouseenter', 'building-hit-targets', () => { map.getCanvas().style.cursor = 'pointer' })
      map.on('mouseleave', 'building-hit-targets', () => { map.getCanvas().style.cursor = '' })
      // Optional, isolated developer preview on the real map. Never requests GPS,
      // changes the production marker, or appears in ordinary browsing.
      const characterBranchPreview = window.location.hostname.endsWith('.vercel.app') &&
        window.location.hostname.includes('-git-feature-character-lab-')
      const characterLabRequested = new URLSearchParams(window.location.search).get('lab') === 'character'
      // Dedicated branch Preview always shows the lab, even when an external
      // browser strips the query during redirect. All other hosts require opt-in.
      if (characterBranchPreview ||
          (characterLabRequested &&
           (import.meta.env.DEV || __SGM_VERCEL_PREVIEW__ ||
            import.meta.env.VITE_ENABLE_CHARACTER_LAB === 'true'))) {
        void import('./characterLab').then(({ mountCharacterLab }) => {
          if (disposed) return
          disposeCharacterLab = mountCharacterLab({
            map,
            scheme: nightPreviewRef.current ? 'night' : 'day',
            onSchemeChange: setAppearance,
          })
        }).catch(error => console.error('Character Lab failed to load', error))
      }
    })

    const syncBearing = () => setMapBearing(map.getBearing())
    map.on('rotate', syncBearing)
    syncBearing()
    mapRef.current = map
    // MapLibre consumes the second touch before click on a double-tap.
    // Keep its normal zoom gesture on open ground, never on a building.
    const guardZoom = (e:maplibregl.MapTouchEvent|maplibregl.MapMouseEvent)=>{
      const near=experienceModeRef.current==='voices'||mapVoicesRef.current.some(v=>map.project(v.coordinates).dist(e.point)<=24)||buildings.some(b=>map.project(b.coordinates).dist(e.point)<=24)
      if(scanTap.current || near) map.doubleClickZoom.disable()
      else if(!map.doubleClickZoom.isEnabled()) map.doubleClickZoom.enable()
    }
    if(interactionStudy){
      map.on('mousedown',guardZoom)
      map.on('touchstart',guardZoom)
    }
    // Never pull the reader back after they have started using the map.
    const cancelCamera=()=>{cameraRequest.current++;setLocating(false)}
    const stage=map.getContainer().parentElement
    stage?.addEventListener('pointerdown',cancelCamera,true)
    stage?.addEventListener('wheel',cancelCamera,true)
    stage?.addEventListener('keydown',cancelCamera,true)
    let startup:number|undefined
    if(interactionStudy && !restoredState && !requestedSelectedId && !getRequestedCollectionState()
      && !new URLSearchParams(window.location.search).has('cartographyPreview')){
      const before=cameraRequest.current
      startup=window.setTimeout(()=>{if(!disposed && before===cameraRequest.current) locate(true)},0)
    }
    return () => {
      window.clearTimeout(startup)
      cameraRequest.current++
      stage?.removeEventListener('pointerdown',cancelCamera,true)
      stage?.removeEventListener('wheel',cancelCamera,true)
      stage?.removeEventListener('keydown',cancelCamera,true)
      disposed = true
      disposeCharacterLab?.()
      disposeMrtNetwork?.()
      if (readyTimeout !== undefined) window.clearTimeout(readyTimeout)
      map.off('rotate', syncBearing)

      userMarkerRef.current?.remove()
      selectedMarkerRef.current?.remove()
      map.remove()
      mapRef.current = null
    }
  }, [locale, restoredState, interactionStudy])

  // The instrument reads real on-screen building coordinates, not a separate sample map.
  // Rebuild the reading order only when the camera settles, never during a swipe.
  const getInstrumentBounds = (map:MapLibreMap) => {
    const el=map.getContainer()
    const w=el.clientWidth,h=el.clientHeight
    const rect=el.getBoundingClientRect(), stage=el.parentElement
    const head=stage?.querySelector('.instrument-head')?.getBoundingClientRect()
    const dock=stage?.querySelector('.instrument-dock')?.getBoundingClientRect()
    return {left:14,right:w-14,top:head?head.bottom-rect.top+5:12,
      bottom:dock?dock.top-rect.top-5:h-12}

  }
  const getInstrumentOrder = (map:MapLibreMap) => visiblePlaceOrder(
    buildings.map(b=>({id:b.id,...map.project(b.coordinates)})),getInstrumentBounds(map))
  useEffect(()=>{
    const map=mapRef.current
    if(!map||initialMapState==='loading'||initialMapState==='error')return
    const refresh=()=>{
      if(inSphere.current)return
      const ids=getInstrumentOrder(map)

      setInstrumentFocusId(current=>current&&(ids.includes(current)||mapVoicesRef.current.some(v=>v.id===current))?current:null)
    }
    refresh()
    map.on('moveend',refresh)
    map.on('resize',refresh)
    return ()=>{map.off('moveend',refresh);map.off('resize',refresh)}
  },[initialMapState])

  useEffect(()=>{
    const map=mapRef.current
    if(!map||initialMapState!=='hidden'||activeInstrument!=='explore'||look!=='off')return
    let last=map.getCenter().lng
    const gaze=()=>{
      if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
      const lng=map.getCenter().lng
      const dx=instrumentTarget?map.project(instrumentTarget.coordinates).x/map.getContainer().clientWidth-.5:(last-lng)*2**map.getZoom()/220
      last=lng
      setInstrumentGaze(Math.max(-1.15,Math.min(1.15,dx*3)))
    }
    const settle=()=>{if(instrumentTarget)gaze();else setInstrumentGaze(0)}
    settle();map.on('move',gaze);map.on('moveend',settle)
    return ()=>{map.off('move',gaze);map.off('moveend',settle)}
  },[instrumentTarget,activeInstrument,initialMapState,look])

  const stepInstrument=(direction:1|-1)=>{
    if(look==='held'){
      const pages=pagesRef.current
      if(pages.length<2)return
      const index=pages.findIndex(page=>page.id===instrumentFocusId)
      const next=pages[(index+direction+pages.length)%pages.length]
      aimEyes(visitTriggerRef.current,next.bearing-(mapRef.current?.getBearing()??0))
      setInstrumentFocusId(next.id)
      setRange(next.meters)
      return
    }
    if(look!=='off')return
    stopLook()
    if(activeInstrument!=='explore'||experienceMode==='browse')toggleExperience('explore')
    const map=mapRef.current
    if(!map||map.isMoving())return
    setInstrumentFocusId(current=>advancePlace(getInstrumentOrder(map),current,direction))
  }
  const recordInstrument=(building:Building,mode:'explore'|'trace',desired:boolean)=>{
    const before=collectionStateStore.getBuildingState(building.id)
    const field=mode==='trace'?'visited':'saved'
    if(before[field]===desired)return
    if(before.visited&&before.visitDate===null)undatedVisitedIdsThisSession.add(building.id)
    const update=addInitialVisitDate(before,{[field]:desired},new Date(),undatedVisitedIdsThisSession.has(building.id))
    const result=collectionStateStore.updateBuildingState(building.id,update)
    if(!result.ok){setNotice(t.collectionSaveError);return}
    setInstrumentUndo(field==='saved'?null:{kind:'mark',id:building.id,field,before,after:result.state})
  }
  const undoInstrument=()=>{
    if(!instrumentUndo)return
    if(instrumentUndo.kind==='mark'){
      const {id,field,before,after}=instrumentUndo
      const current=collectionStateStore.getBuildingState(id)
      // Do not overwrite a more recent edit in the existing Collection/detail UI.
      if(current[field]!==after[field]||(field==='visited'&&current.visitDate!==after.visitDate)){setInstrumentUndo(null);return}
      const update:CollectionUpdate=field==='visited'?{visited:before.visited,visitDate:before.visitDate}:{saved:before.saved}
      if(!collectionStateStore.updateBuildingState(id,update).ok){setNotice(t.collectionSaveError);return}
    }else{
      if(JSON.stringify(mapVoicesRef.current)!==JSON.stringify(instrumentUndo.after)){setInstrumentUndo(null);return}
      try{
        if(!writeMapVoices(window.localStorage,instrumentUndo.before))throw Error('storage')
        mapVoicesRef.current=instrumentUndo.before;setMapVoices(instrumentUndo.before)
      }catch{setNotice(t.collectionSaveError);return}
    }
    setInstrumentUndo(null)
  }
  function touchInstrument(map:MapLibreMap,x:number,y:number,mode:InstrumentMode){
    if(placingPoint.current)return
    stopLook()
    const candidates=buildings.map(building=>{
      const p=map.project(building.coordinates)
      return {building,distance:Math.hypot(p.x-x,p.y-y)}
    }).filter(p=>p.distance<=24).sort((a,b)=>a.distance-b.distance)
    const nearest=candidates[0]?.building
    if(mode==='voices'||mode==='explore'){
      if(voiceIndexPanelRef.current){setVoiceIndexOpen(false);return}
      const hit=mapVoicesRef.current.map(v=>{
        const q=map.project(v.coordinates)
        const linked=buildings.some(b=>b.coordinates[0]===v.coordinates[0]&&b.coordinates[1]===v.coordinates[1])
        return {v,d:Math.hypot(q.x+(linked?10:0)-x,q.y-(linked?10:0)-y)}
      }).sort((a,b)=>a.d-b.d)[0]
      if(hit && hit.d<=16 && (mode==='voices'||!nearest||hit.d<candidates[0].distance)){
        startVoice(hit.v.coordinates,hit.v)
        return
      }
      if(mode==='voices'){
        const position=map.unproject([x,y]).wrap()
        startVoice([position.lng,position.lat])
        return
      }
    }
    if(mode==='explore'){
      if(nearest && nearest.id===focusRef.current){
        detailOrigin.current=nearest.id
        chooseBuilding(nearest)
        setExpanded(true)
        return
      }
      if(nearest&&candidates[1]&&candidates[1].distance-candidates[0].distance<7&&map.getZoom()<map.getMaxZoom()-1){
        setInstrumentFocusId(null)
        map.easeTo({center:nearest.coordinates,zoom:Math.max(markerSwitchZoom+.5,map.getZoom()+1.6)})
      }else setInstrumentFocusId(nearest?.id??null)
      return
    }
    setInstrumentFocusId(null)
    if(nearest&&!canMarkDirectly(map.getZoom(),candidates.map(c=>c.distance),markerSwitchZoom)){
      if(map.getZoom()<map.getMaxZoom()-.01){
        map.easeTo({center:nearest.coordinates,zoom:Math.max(markerSwitchZoom+.5,map.getZoom()+1.6)})
      }else setNotice(locale==='ja'?'建築の点をタップしてください':'Tap the building dot')
      return
    }
    if(mode==='trace'){
      if(nearest)recordInstrument(nearest,'trace',!collectionStateStore.getBuildingState(nearest.id).visited)
      return
    }
  }
  const dropInstrument=(x:number,y:number,mode:InstrumentMode)=>{
    const map=mapRef.current,hit=document.elementFromPoint(x,y)
    if(!map||map.isMoving()||!hit||!map.getContainer().contains(hit))return
    const rect=map.getContainer().getBoundingClientRect()
    touchInstrument(map,x-rect.left,y-rect.top,mode)
  }

  useEffect(() => {
    const map = mapRef.current
    const source = map?.getSource('buildings') as GeoJSONSource | undefined
    source?.setData(featureCollection(selectedId, locale, activeArchitecture))

    selectedMarkerRef.current?.remove()
    selectedMarkerRef.current = null
    const building = buildings.find(item => item.id === selectedId)
    if(interactionStudy)return
    if (!map || !building) return

    // Animate the two visual priorities independently. The normal map symbol
    // is filtered out on selection, so this temporary copy fades out in its
    // place while the selected pin responds immediately.
    const element = document.createElement('div')
    element.className = 'sgm-selected-pin'
    element.style.width = `${selectedPinWidth}px`
    element.style.height = `${selectedPinHeight}px`
    element.style.pointerEvents = 'none'
    element.style.zIndex = '20'
    element.style.isolation = 'isolate'
    const createImage = (svg: string, width: number, height: number, zIndex: number) => {
      // Render our own generated SVG inline: no asynchronous <img> decoding
      // between adding the marker and starting its opacity animation.
      const image = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement as unknown as SVGSVGElement
      image.setAttribute('width', String(width))
      image.setAttribute('height', String(height))
      image.setAttribute('aria-hidden', 'true')
      image.style.position = 'absolute'
      image.style.bottom = interactionStudy ? `${(selectedPinHeight - height) / 2}px` : '0'
      image.style.left = `${(selectedPinWidth - width) / 2}px`
      image.style.display = 'block'
      image.style.zIndex = String(zIndex)
      return image
    }
    const category = getMapCategory(building.buildingType)
    const fill = category ? categoryColor(activeArchitecture, category) : activeArchitecture.genericFill
    const normal = map.getZoom() >= markerSwitchZoom
      ? createImage(createBuildingPinSvg(normalPinWidth, normalPinHeight, normalPinOutlineWidth, normalPinIconSize, activeArchitecture, fill, category, interactionStudy), normalPinWidth, normalPinHeight, 1)
      : document.createElement('span')
    if (normal instanceof HTMLSpanElement) {
      normal.style.position = 'absolute'
      const dotSize = interactionStudy ? 6 : 10
      normal.style.width = `${dotSize}px`
      normal.style.height = `${dotSize}px`
      normal.style.left = `${(selectedPinWidth - dotSize) / 2}px`
      normal.style.bottom = interactionStudy ? `${(selectedPinHeight - dotSize) / 2}px` : '0'
      normal.style.border = interactionStudy ? '0' : `1px solid ${activeArchitecture.markerOutline}`
      normal.style.borderRadius = '50%'
      normal.style.background = fill
      normal.style.boxSizing = 'border-box'
      normal.style.zIndex = '1'
    }
    const selectedFill = interactionStudy ? activeColorTokens.interaction.selectedIndicator : fill
    const selected = createImage(createBuildingPinSvg(selectedPinWidth, selectedPinHeight, selectedPinOutlineWidth, selectedPinIconSize, activeArchitecture, selectedFill, category, interactionStudy), selectedPinWidth, selectedPinHeight, 2)
    element.append(normal, selected)
    const marker = new maplibregl.Marker({ element, anchor: interactionStudy ? 'center' : 'bottom' })
      .setLngLat(building.coordinates)
      .addTo(map)
    selectedMarkerRef.current = marker

    if (prefersReducedMotion()) {
      normal.style.opacity = '0'
      selected.style.opacity = '1'
    } else {
      normal.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 300, easing: 'ease-out', fill: 'forwards',
      })
      selected.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 100, easing: 'ease-out', fill: 'forwards',
      })
    }
    return () => {
      marker.remove()
      if (selectedMarkerRef.current === marker) selectedMarkerRef.current = null
    }
  }, [activeArchitecture, activeColorTokens.interaction.selectedIndicator, locale, selectedId, interactionStudy])

  useEffect(() => {
    const url = new URL(window.location.href)
    if (selectedId) url.searchParams.set('selected', selectedId)
    else url.searchParams.delete('selected')
    url.searchParams.set('sheet', expanded ? 'expanded' : 'compact')
    window.history.replaceState({ ...window.history.state }, '', url)
  }, [expanded, selectedId])

  useEffect(() => {
    const restoreUrlState = () => {
      const nextCollectionOpen = getRequestedCollectionState()
      const nextShareOpen = getRequestedShareState()
      if (shareOpenRef.current && !nextShareOpen) collectionFocusTargetRef.current = 'share'
      if (collectionOpenRef.current && !nextCollectionOpen) collectionFocusTargetRef.current = 'trigger'
      if (nextCollectionOpen && !collectionOpenRef.current) collectionOriginRef.current = getRequestedCollectionTab()
      setCollectionTab(getRequestedCollectionTab())
      setCollectionOpen(nextCollectionOpen)
      setShareOpen(nextShareOpen)
      setSelectedId(getRequestedSelectedId())
      setExpanded(getRequestedExpandedState() ?? false)
      setSearchOpen(false)
      setQuery('')
    }
    window.addEventListener('popstate', restoreUrlState)
    return () => window.removeEventListener('popstate', restoreUrlState)
  }, [])

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (shareOpen) shareCloseRef.current?.focus({ preventScroll: true })
      else if (collectionOpen && collectionFocusTargetRef.current === 'share') shareTriggerRef.current?.focus({ preventScroll: true })
      else if (collectionOpen) collectionCloseRef.current?.focus({ preventScroll: true })
      else if (collectionFocusTargetRef.current === 'trigger') (collectionOriginRef.current === 'visited' ? notebookTriggerRef : visitTriggerRef).current?.focus({ preventScroll: true })
      else if (collectionFocusTargetRef.current === 'preview') previewContentRef.current?.querySelector<HTMLButtonElement>('.preview-details')?.focus({ preventScroll: true })
      collectionFocusTargetRef.current = null
    })
    return () => window.cancelAnimationFrame(frame)
  }, [collectionOpen, selectedId, shareOpen])

  useEffect(() => {
    if (!collectionOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [collectionOpen])

  useEffect(() => {
    const closeLayer = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return
      if (shareOpen) {
        closeShareRecord()
      } else if (collectionOpen) {
        closeCollection()
      } else if (voiceDraft) {
        closeVoiceEditor()
      } else if (voiceIndexOpen) {
        setVoiceIndexOpen(false)
        window.requestAnimationFrame(()=>voiceIndexTriggerRef.current?.focus({preventScroll:true}))
      } else if (searchOpen) {
        closeSearch()
      } else if (expanded) {
        // The modal dialog owns Escape via its native cancel event.
        return
      } else if (experienceMode !== 'browse') {
        setExperienceMode('browse')
      }
    }
    window.addEventListener('keydown', closeLayer)
    return () => window.removeEventListener('keydown', closeLayer)
  }, [collectionOpen, expanded, searchOpen, shareOpen, voiceDraft, voiceIndexOpen, experienceMode])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 4200)
    return () => window.clearTimeout(timer)
  }, [notice])

  const sightSearch=interactionStudy
  const finder=useRef<HTMLDialogElement>(null)
  const [list,setList]=useState<'saved'|'visited'|'points'|null>(null)
  useLayoutEffect(()=>{
    if(!searchOpen||!sightSearch)return
    const el=finder.current
    el?.showModal()
    return ()=>el?.close()
  },[searchOpen,sightSearch])
  const lists=[
    ['saved',ja?'行きたい':'Saved',savedCount],
    ['visited',ja?'行った':'Visited',visitedCount],
    ['points',ja?'自分の点':'My points',mapVoices.length]
  ] as const
  const foundBuildings=searchOpen&&sightSearch&&list!=='points'?(list
    ?results.filter(b=>experienceSnapshot.buildings[b.id]?.[list])
    :hasSearchQuery?results:emphasis?results.filter(b=>emphasis.has(b.id)):[]):[]
  const foundPoints=searchOpen&&sightSearch&&list==='points'?mapVoices.filter(v=>
    [v.title,v.text].join(' ').normalize('NFKC').toLowerCase().includes(query.trim().normalize('NFKC').toLowerCase())
  ).reverse():[]
  const resetFilters=()=>{setCategoryFilter([]);setPerspectiveFilter([])}
  const openSearch = () => {
    setList(null)
    if(!sightSearch)setInstrumentFocusId(null)
    setExperienceMode('browse')
    setVoiceIndexOpen(false)
    setVoiceDraft(null)
    setNotice(null)
    if (searchOpen) { closeSearch(); return }
    setTextSearch(false)
    setSelectedId(null)
    setExpanded(false)
    setSearchOpen(true)
  }

  const closeSearch = () => {
    setTextSearch(false)
    searchInputRef.current?.blur()
    setSearchOpen(false)
    setQuery('')
    setExperienceMode('explore')
    window.requestAnimationFrame(() => {
      const trigger=sightSearch?document.querySelector<HTMLButtonElement>('.sight-bottom button:first-child'):searchTriggerRef.current
      trigger?.focus({preventScroll:true})
    })
  }

  const openSettings = () => {
    stopLook()
    settingsDialogRef.current?.showModal()
    window.requestAnimationFrame(() => settingsTitleRef.current?.focus({ preventScroll: true }))
  }
  const openMapCredits = (fromSettings = false) => {
    creditsReturnFocusRef.current = fromSettings ? settingsTriggerRef.current : creditsTriggerRef.current
    if (fromSettings) settingsDialogRef.current?.close()
    creditsDialogRef.current?.showModal()
    window.requestAnimationFrame(() => creditsTitleRef.current?.focus({ preventScroll: true }))
  }

  const chooseBuilding = (building: Building, focusMap = false, keyboardActivated = false) => {
    setInstrumentFocusId(null)
    if (keyboardActivated) collectionFocusTargetRef.current = 'preview'
    setSelectedId(building.id)
    setExpanded(false)
    setSearchOpen(false)
    setQuery('')
    searchInputRef.current?.blur()
    if (focusMap) window.requestAnimationFrame(() => revealBuilding(mapRef.current, building.coordinates))
  }

  const goHome = () => {
    setExperienceMode('explore')
    setInstrumentFocusId(null)
    setVoiceIndexOpen(false)
    setVoiceDraft(null)
    setVoiceError(false)
    setNotice(null)
    setCategoryFilter([])
    setPerspectiveFilter([])
    setSelectedId(null)
    setExpanded(false)
    setSearchOpen(false)
    setQuery('')
    searchInputRef.current?.blur()
    mapRef.current?.fitBounds(overviewBounds, { padding: overviewPadding, maxZoom: 12, bearing: 0, pitch: 0, duration: motionDuration(700) })
  }

  const switchLanguage = () => {
    const map = mapRef.current
    if (!map) return
    const center = map.getCenter()
    const state: RestoredMapState = {
      savedAt: Date.now(), center: [center.lng, center.lat], zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch(), selectedId, expanded,
    }
    window.sessionStorage.setItem(mapStateKey, JSON.stringify(state))
  }

  const resetNorth = () => {
    mapRef.current?.easeTo({ bearing: 0, duration: motionDuration(350) })
  }

  function showPosition(map:MapLibreMap,point:Coordinates){
        const element=document.createElement('div')
        element.className='user-location-marker user-location-marker--soft-arrow'
        element.setAttribute('aria-label', locale === 'ja' ? '現在地' : 'Your current location')
        element.setAttribute('role', 'img')
        element.innerHTML = createSoftArrowSvg()
        userMarkerRef.current=new maplibregl.Marker({ element, anchor: 'center' }).setLngLat(point).addTo(map)
  }

  function locate(automatic=false) {
    stopLook()
    const map=mapRef.current
    if(!map)return
    const request=++cameraRequest.current
    const current=()=>request===cameraRequest.current && mapRef.current===map
    function finish(point?:Coordinates, error?:string) {
      if(!current() || !map)return
      setLocating(false)
      setArrival(point??null)
      userMarkerRef.current?.remove()
      userMarkerRef.current=null
      if(point){
        showPosition(map,point)
      }
      if(point || !automatic){
        setInstrumentFocusId(null)
        map.easeTo({center:point??cityHall,zoom:areaZoom(map.getContainer().clientWidth),
          duration:motionDuration(650),padding:{top:0,left:0,right:0,bottom:0}})
      }
      if(!automatic)setNotice(error??null)
    }
    if(!navigator.geolocation){finish(undefined,t.locationUnsupported);return}
    setLocating(true)
    navigator.geolocation.getCurrentPosition(({coords})=>{
      const point:Coordinates=[coords.longitude,coords.latitude]
      if(onMappedLand(point))finish(point)
      else finish(undefined,locale==='ja'?'現在地を地図の対象範囲で確認できないため、City Hallを表示します。':'Location outside mapped area. Showing City Hall.')
    },error=>finish(undefined,error.code===1?t.locationDenied:error.code===3?t.locationTimeout:t.locationFailure),
    {enableHighAccuracy:true,timeout:9000,maximumAge:30000})
  }

  return (
    <main
      data-inks={print?.key}
      className={`app locale-${locale} state-${surfaceState} ${voiceEditing ? 'is-voice-editing' : ''} ${voiceIndexOpen ? 'is-voice-index' : ''} ${experienceMode !== 'browse' ? 'is-ink-mode' : ''} ${expanded ? 'details-expanded' : ''} ${nightPreview ? 'night-preview' : ''} ${colorLabEnabled ? 'color-lab-active' : ''} ${interactionStudy ? 'interaction-study' : ''}`}
      style={{ ...colorTokenCssVariables(activeColorTokens), ...(inks ? {
        '--ink-explore': inks.explore, '--ink-trace': inks.trace,
        '--ink-voices': inks.voices, '--ink-location': inks.location,
        '--ink-base': inks.ink,
      } : {}), ...(interactionStudy ? { '--interaction-study-ink': activeArchitecture.genericFill, '--interaction-study-stroke': graphicInkWeight, '--experience-sun': softPolychromy[activeScheme].sun } : {}) } as CSSProperties}
      aria-busy={initialMapState !== 'hidden'}
    >
      <div className={scanning?'sgm-stage scanning':'sgm-stage'}>
      {scanning && <style>{`
        .scanning .map .maplibregl-canvas {
          --sight-ink:radial-gradient(circle calc(42vw + 8px) at var(--street-x,50%) var(--street-y,50%),
            #000 0%,rgba(0,0,0,.95) 38%,rgba(0,0,0,.72) 63%,rgba(0,0,0,.33) 100%);
          -webkit-mask-image:var(--sight-ink);
          mask-image:var(--sight-ink);
        }
        @media (prefers-reduced-motion:reduce) {
          .scanning .map .maplibregl-canvas {mask-image:none;-webkit-mask-image:none;opacity:.68}
        }
        /* Keep the thumb target in its original grid cell while sighting. */
        .scanning .top-ui, .scanning .instrument-secondary,
        .scanning .instrument-main-row > :not(.tool-explore) {
          visibility:hidden; pointer-events:none;
        }
        .scanning .instrument-main-row .map-tools {display:none}
        .scanning .instrument-head {
          top:max(20px,env(safe-area-inset-top)); display:flex;
          justify-content:center; align-items:center; height:clamp(88px,14dvh,124px);
        }
        .scanning .scan-name {
          margin:0;max-width:24ch; font:600 clamp(23px,6.8vw,30px)/1.11 var(--font-ui);
          text-wrap:balance; overflow-wrap:anywhere; text-align:center;
          color:var(--ink); text-shadow:0 0 2px var(--paper),0 0 4px var(--paper),0 0 7px var(--paper);
        }
        .scanning .scan-name[data-long=true] {font-size:clamp(17px,5vw,21px)}
        .scanning .scan-name span {display:block}
        .scanning .scan-name[data-far=true] span {opacity:.74}
        .scanning .scan-name small {display:block;font:450 16px/1.25 var(--font-ui);font-variant-numeric:tabular-nums;margin-top:6px}
        .scanning .scan-name:lang(ja) {line-break:strict}
        .scanning .scan-name[data-empty=true] {font-size:17px;font-weight:450}
        .scanning .user-location-marker--soft-arrow svg {scale:1.2}
        .scanning .instrument-dock {height:48px;grid-template-rows:0 48px}
        .scanning .instrument-secondary {min-height:0;overflow:hidden}
        .scanning .tool-explore > svg {
          width:46px; height:46px; transform-origin:center; transition:none;
        }
        .scanning .scan-hint {
          position:absolute; bottom:calc(100% + 6px); left:0; right:0;
          color:var(--ink); text-align:center; pointer-events:none;
          font:500 16px/1.3 var(--font-ui);
          text-shadow:0 0 2px var(--paper),0 0 4px var(--paper),0 0 6px var(--paper);
        }
        @media (prefers-reduced-motion:no-preference) {
          @keyframes open-eyes {
            from {scale:.74}
            62% {scale:1.075}
            to {scale:1}
          }
          .scanning .tool-explore > svg {animation:open-eyes 230ms cubic-bezier(.2,.72,.32,1) both}
        }
        @media (max-height:500px) {
          .scanning .instrument-head {top:env(safe-area-inset-top);height:52px}
          .scanning .scan-name {font-size:18px}
        }
      `}</style>}
      <div ref={mapContainer} className="map" role="region" aria-label={t.mapLabel} inert={collectionOpen ? true : undefined} />
      {interactionStudy&&mapRef.current&&(initialMapState==='hidden'||initialMapState==='fading')&&
        <InkLayer simple={useSight} map={mapRef.current} places={buildings} records={experienceSnapshot} notes={mapVoices} inks={inks}
          distant={looking && range>0 ? distant : undefined}
          emphasis={looking && range ? ahead : emphasis} night={nightPreview} editing={voiceEditing}
          focus={selectedId??(surfaceState==='explore'&&activeInstrument==='explore'?instrumentFocusId:null)}/>}

      {sightSearch&&searchOpen&&<dialog ref={finder} className={'map-finder'+(nightPreview?' night':'')}
        style={{'--inset':keyboardInset+'px'} as CSSProperties} aria-label={t.searchLabel}
        onCancel={e=>{e.preventDefault();closeSearch()}}>
        <header>
          <button className="finder-close" aria-label={t.cancelSearch} onClick={closeSearch}>×</button>
          <label>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 1 1 18 10.5 M16 16L21.5 21.5"/></svg>
            <input ref={searchInputRef} type="search" autoComplete="off" value={query} aria-label={t.searchLabel}
              placeholder={list==='points'?(ja?'自分の点を検索':'Search my points'):(ja?'建築名・設計者':'Building or architect')}
              onFocus={()=>setTextSearch(true)} onChange={e=>setQuery(e.target.value)}/>
          </label>
        </header>
        <div className="finder-lists">
          {lists.map(([id,label,count])=><button key={id} aria-pressed={list===id}
            onClick={()=>{setList(list===id?null:id);setQuery('');resetFilters()}}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {id==='saved'?<path d="M5 3H19V21L12 16L5 21Z"/>:id==='visited'?<><circle cx="12" cy="12" r="9"/><path d="M7.5 12L11 15.5L17 9"/></>:<path d="M12 3L21 12L12 21L3 12Z"/>}
            </svg>
            {label}<small>{count}</small>
          </button>)}
        </div>
        <div className="finder-body" key={(list??'all')+query}>
          {!list&&!hasSearchQuery&&<>
            <div className="finder-modes">
              <button aria-pressed={categoryMode==='types'} onClick={()=>setCategoryMode('types')}>{ja?'用途':'Building types'}</button>
              <button aria-pressed={categoryMode==='perspectives'} onClick={()=>setCategoryMode('perspectives')}>{ja?'視点':'Perspectives'}</button>
            </div>
            <div className="finder-filters">
              {categoryMode==='types'?mapCategories.map((id,i)=><button key={id} aria-pressed={categoryFilter.includes(id)}
                onClick={()=>setCategoryFilter(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id])}>
                {(ja?['文化・公共','複合用途','商業','教育','宿泊','住宅']:['Civic & culture','Mixed use','Commercial','Education','Hospitality','Residential'])[i]}
              </button>):perspectives.map(p=><button key={p.id} aria-pressed={perspectiveFilter.includes(p.id)}
                onClick={()=>setPerspectiveFilter(old=>old.includes(p.id)?old.filter(x=>x!==p.id):[...old,p.id])}>
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d={p.path}/></svg>{p[locale]}
              </button>)}
            </div>
            {emphasis&&<button className="finder-link" onClick={resetFilters}>{ja?'絞り込みを解除':'Clear filters'}</button>}
          </>}
          {(list||hasSearchQuery||emphasis)?<p role="status">{foundBuildings.length+foundPoints.length
            ?t.resultCount(foundBuildings.length+foundPoints.length):!hasSearchQuery&&list==='points'?(ja?'地図の＋から点を追加できます。':'Use + on the map to add a point.'):!hasSearchQuery&&list==='saved'?t.emptyWantToVisit:!hasSearchQuery&&list==='visited'?t.emptyVisited:t.noResults}</p>:null}
          {foundBuildings.map(b=>{
            const copy=getBuildingCopy(locale,b.id,b.name)
            return <button className="finder-result" key={b.id} onClick={e=>{resetFilters();showOnMap(b,e.detail===0)}}>
              <span>{copy.name}<small>{[copy.previewArchitectCredit??copy.architectCredit,b.completionYear].filter(Boolean).join(' · ')}</small></span>
              <span aria-hidden="true">›</span>
            </button>
          })}
          {foundPoints.map(v=><button className="finder-result" key={v.id} onClick={()=>{
            closeSearch();setInstrumentFocusId(v.id)
            const map=mapRef.current
            if(map)map.easeTo({center:v.coordinates,zoom:Math.max(15,map.getZoom()),duration:motionDuration(250)})
          }}><span>{v.title||v.text||(ja?'自分の点':'My point')}{v.title&&v.text&&<small>{v.text}</small>}{!v.title&&!v.text&&<small>{v.coordinates[1].toFixed(5)}, {v.coordinates[0].toFixed(5)}</small>}</span><span aria-hidden="true">›</span></button>)}
          {(list==='saved'||list==='visited')&&<button className="finder-link" onClick={()=>{setExperienceMode('explore');setTextSearch(false);openCollection(list)}}>
            {ja?'記録を開く':'Open collection'} ›
          </button>}
        </div>
      </dialog>}
      <div className="top-ui" aria-hidden={collectionOpen} inert={collectionOpen ? true : undefined}>
        {!sightSearch && searchOpen && <search className={`search-shell open ${textSearch ? 'is-text-search' : ''}`} style={{ '--search-keyboard-inset': `${keyboardInset}px` } as CSSProperties}>
          <div className="search-bar">
            <div className="search-input-wrap">
              <MagnifyingGlass aria-hidden="true" size={20} weight="regular" />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onFocus={() => setTextSearch(true)}
                onChange={(event) => { setTextSearch(true); setQuery(event.target.value); setSearchOpen(true) }}
                aria-label={t.searchLabel}
                aria-expanded={searchOpen}
                aria-controls="search-results"
                autoComplete="off"
                placeholder={t.searchPlaceholder}
              />
              {hasSearchQuery && <button className="icon-button small" onClick={() => { setQuery(''); searchInputRef.current?.focus() }} aria-label={t.clearSearch}><X aria-hidden="true" size={16} weight="regular" /></button>}
            </div>
            <button type="button" className="icon-button" onClick={closeSearch} aria-label={t.cancelSearch}><X aria-hidden="true" size={20}/></button>
          </div>
          {searchOpen && (
            <div className="search-results" id="search-results" aria-label={t.searchResults}>
              {!hasSearchQuery && <><div className="perspective-mode" role="group" aria-label={locale === 'ja' ? '分類方法' : 'Classification'}><button type="button" aria-pressed={categoryMode === 'perspectives'} onClick={() => setCategoryMode('perspectives')}>{locale === 'ja' ? '視点' : 'Perspectives'}</button><button type="button" aria-pressed={categoryMode === 'types'} onClick={() => setCategoryMode('types')}>{locale === 'ja' ? '用途' : 'Building types'}</button></div>{categoryMode === 'perspectives' ? <><div className="explore-symbols" role="group" aria-label="Perspectives">{perspectives.map(p => <button type="button" key={p.id} aria-pressed={perspectiveFilter.includes(p.id)} onClick={() => setPerspectiveFilter(current => current.includes(p.id) ? current.filter(id => id !== p.id) : [...current,p.id])}><span className="explore-symbol"><PerspectiveGlyph id={p.id}/></span><span>{p[locale]}</span></button>)}</div><p className="perspective-pilot-note">{locale === 'ja' ? '試験分類：16件。未分類の建築も掲載しています。' : 'Pilot: 16 classified places. Other places remain on the map.'}</p></> : <div className="explore-symbols" role="group" aria-label={locale === 'ja' ? '建築の分類' : 'Architecture categories'}>
                {mapCategories.map((category) => {
                  const labels = locale === 'ja' ? ['文化・公共','複合用途','商業','教育','宿泊','住宅'] : ['Civic & culture','Mixed use','Commercial','Education','Hospitality','Residential']
                  return <button type="button" key={category} aria-pressed={categoryFilter.includes(category)} onClick={() => setCategoryFilter(current => current.includes(category) ? current.filter(item => item !== category) : [...current, category])}>
                    <span className="explore-symbol"><InkPath aria-hidden="true" d={drawnCategoryPaths[category]}/></span>
                    <span>{labels[mapCategories.indexOf(category)]}</span>
                  </button>
                })}
              </div>}</>}
              {hasSearchQuery && <p className="result-count" role="status" aria-atomic="true">{results.length ? t.resultCount(results.length) : t.noResults}</p>}
              {(hasSearchQuery ? results : []).map((building) => {
                const copy = getBuildingCopy(locale, building.id, building.name)
                return (
                  <button key={building.id} onClick={(event) => showOnMap(building,event.detail===0)}>
                    <span><strong>{copy.name}</strong><small>{copy.previewArchitectCredit ?? copy.architectCredit}</small></span>
                    <ArrowRight aria-hidden="true" size={20} weight="regular" />
                  </button>
                )
              })}
            </div>
          )}
        </search>}

        {<div className="control-row">
          <div className="control-left">
            <button className="brand" type="button" onClick={goHome} aria-label={t.resetMap}>
              <span className="brand-mark"><BrandMark /></span>
            </button>
          </div>
          <div className="control-right">
            <WeatherBoundary>
              <a className="weather-chip" href={weatherPortalUrl} target="_blank" rel="noreferrer" aria-label={weather.condition ? `${weather.condition}${weather.temperature === null ? '' : `, ${weather.temperature} degrees Celsius`}` : 'Singapore weather'}>
                <WeatherGlyph condition={weather.condition} />
                {weather.temperature !== null && <span>{weather.temperature}°</span>}
              </a>
            </WeatherBoundary>
          </div>
        </div>}
      </div>

      <div className="map-credit-entry" aria-hidden={collectionOpen} inert={collectionOpen ? true : undefined}>
        <button
          ref={creditsTriggerRef}
          type="button"
          className="map-credit-trigger"
          aria-haspopup="dialog"
          aria-controls="map-credits-dialog"
          aria-label={locale === 'ja' ? '地図データの出典・ライセンス' : 'Map data sources and licences'}
          onClick={() => openMapCredits(false)}
        >
          <Info aria-hidden="true" size={17} weight="regular" />
          <span className="map-credit-names" aria-hidden="true">
            <span>© OpenStreetMap contributors · OpenMapTiles</span>
            <span>OpenFreeMap · LTA</span>
          </span>
        </button>
      </div>

      {useSight && initialMapState==='hidden' && mapRef.current && <Sight
        map={mapRef.current} ja={ja} night={nightPreview} places={sightPlaces}
        flags={id=>experienceSnapshot.buildings[id]}
        mark={(id,field)=>{
          const b=buildings.find(item=>item.id===id)
          if(b)recordInstrument(b,field==='saved'?'explore':'trace',!collectionStateStore.getBuildingState(id)[field])
        }}
        focus={instrumentFocusId} select={setInstrumentFocusId}
        valid={onMappedLand} heading={compassAngle} locate={()=>locate()}
        current={()=>{const point=userMarkerRef.current?.getLngLat();return point?[point.lng,point.lat]:undefined}}
        position={(pt,angle)=>{
          const map=mapRef.current
          if(!map)return
          if(!userMarkerRef.current)showPosition(map,pt)
          userMarkerRef.current?.setLngLat(pt).setRotation(angle-map.getBearing()-45)
        }}
        settings={openSettings} search={openSearch} onPlotting={active=>{placingPoint.current=active}}
        plot={pt=>!!startVoice(pt,undefined,true)}
        edit={id=>{const v=mapVoices.find(x=>x.id===id);if(v)startVoice(v.coordinates,v)}}
        onSphere={active=>{inSphere.current=active}}
        detail={(id,distance,close)=>{
          const building=buildings.find(b=>b.id===id)
          return building?<SightDetail key={id} building={building} distance={distance} close={close} locale={locale} t={t}/>:null
        }}/>}

      {!useSight && surfaceState === 'explore' && !voiceEditing && <>
        {!scanning && reading && mapRef.current && <PlaceCaption key={reading.id} map={mapRef.current}
          building={reading} locale={locale} t={t} onInfo={()=>{detailOrigin.current=reading.id;chooseBuilding(reading);setExpanded(true)}}/>}
        <div className="instrument-head">
          {scanning?<div className="scan-name" data-far={farFocus} data-long={scanName.length>40} data-empty={!scanName} role="status">
            {scanName ? <><span>{scanName}</span><small>{ja?'約 ':'~'}{range} m</small></> :
              range<0?(ja?'この方向に候補なし':'No matches ahead'):lookStatus}
          </div>:<>
          <button ref={settingsTriggerRef} type="button" className="instrument-utility" aria-label={locale==='ja'?'設定':'Settings'} aria-haspopup="dialog" onClick={openSettings}><Gear size={25} aria-hidden="true"/></button>
          <div className="plot-caption" aria-live="polite">{lookStatus}{activeInstrument==='voices' && !voiceIndexOpen && (locale==='ja'?'自分の点':'My places')}</div>
          <button ref={searchTriggerRef} type="button" className="instrument-utility" onClick={openSearch} aria-label={t.searchLabel}><MagnifyingGlass size={25} aria-hidden="true"/></button>
          </>}
        </div>
        <div className="instrument-dock" role="group" aria-label={locale==='ja'?'地図の道具':'Map tools'}>
          {experienceMode === 'voices' && voiceIndexOpen && <section ref={voiceIndexPanelRef} className="voice-index" aria-label={locale === 'ja' ? '自分の点' : 'My places'}>
            <div className="voice-index-actions">
              <button type="button" aria-label={locale === 'ja' ? '中央にメモを追加' : 'Add note at center'} onClick={()=>{const p=mapRef.current?.getCenter().wrap();if(p)startVoice([p.lng,p.lat])}}><PlusMark size={21} aria-hidden="true"/></button>
              <button type="button" aria-label={t.cancel} onClick={()=>{setVoiceIndexOpen(false);window.requestAnimationFrame(()=>voiceIndexTriggerRef.current?.focus({preventScroll:true}))}}><X size={20} aria-hidden="true"/></button>
            </div>
            {!mapVoices.length && <p>{locale==='ja'?'ペンで地図を押すと、ここに場所が残ります。':'Tap the map with the pen to keep a place here.'}</p>}
            {mapVoices.slice().reverse().map(v=><button type="button" key={v.id} onClick={()=>{setVoiceIndexOpen(false);mapRef.current?.easeTo({center:v.coordinates,zoom:Math.max(15,mapRef.current.getZoom()),duration:motionDuration(250)})}}><span>{v.title||v.text.split('\n')[0]||v.coordinates.slice().reverse().map(n=>n.toFixed(5)).join(', ')}</span></button>)}
          </section>}

          {scanning && range!==0 && <span className="scan-hint" aria-hidden="true">
            {range>0?(ja?'タップで固定':'Tap to lock'):(ja?'向きを変えてみる':'Look around')}
          </span>}
          <div className="instrument-secondary">
            <button ref={voiceIndexTriggerRef} className="instrument-utility instrument-list" type="button" aria-label={activeInstrument==='voices'?(locale==='ja'?'自分の点':'My places'):(activeInstrument==='trace'?(locale==='ja'?'訪問一覧':'Visited list'):(locale==='ja'?'保存一覧':'Saved list'))} onClick={()=>activeInstrument==='voices'?setVoiceIndexOpen(v=>!v):openCollection(activeInstrument==='trace'?'visited':'saved')}><ListMark size={21} aria-hidden="true"/></button>
            {reading && <>
              <a className="instrument-utility place-images" href={lookup(reading.name, true)}
                aria-label={t.imageSearch} title={t.imageSearch} target="_blank" rel="noreferrer">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <MarkerInk d="M3 5Q11 4 21 5L21 19Q12 20 3 19ZM3 16L9 10L15 17M13 15L17 11L21 16" width={1.9}/>
                  <circle cx="15" cy="8.5" r="1.45" fill="currentColor"/>
                </svg>
              </a>
              <button className="instrument-utility place-save" type="button" aria-pressed={isSaved}
                aria-label={t.wantToVisit} title={t.wantToVisit}
                onClick={()=>recordInstrument(reading,'explore',!collectionStateStore.getBuildingState(reading.id).saved)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><MarkerInk d={flagPath} width={isSaved?0:2}/></svg>
              </button>
            </>}
            <button className="instrument-utility" disabled={!instrumentUndo} style={{visibility:instrumentUndo?'visible':'hidden'}} type="button" aria-label={locale==='ja'?'直前の記録を取り消す':'Undo last record edit'} onClick={undoInstrument}><InkSvg width={25} height={25} aria-hidden="true"><path d="M19 21V8C19 2 9 2 9 8V10M4 7L9 12L14 7" stroke="currentColor" strokeWidth="1.8" fill="none"/></InkSvg></button>
          </div>
          <div className="instrument-main-row">
          <div className="map-tools">
        <button
          className={`locate-button compass-button ${Math.abs(((mapBearing + 180) % 360 + 360) % 360 - 180) > 3 ? 'is-visible' : ''}`}
          type="button"
          onClick={resetNorth}
          aria-hidden={Math.abs(((mapBearing + 180) % 360 + 360) % 360 - 180) <= 3}
          tabIndex={Math.abs(((mapBearing + 180) % 360 + 360) % 360 - 180) > 3 ? 0 : -1}
          aria-label={locale === 'ja' ? '北を上に戻す' : 'Reset map to north'}
          title={locale === 'ja' ? '北を上に戻す' : 'Reset map to north'}
        >
          <NorthMark aria-hidden="true" className="compass-north" style={{transform:`rotate(${-mapBearing}deg)`}}/>
        </button>
        <button className={`locate-button ${locating ? 'loading' : ''}`} onClick={()=>locate()} disabled={locating} aria-label={locating ? t.locating : t.locate}>
          <SoftArrow aria-hidden="true" size={20} />
        </button>
      </div>

            <button type="button" className="zoom-out" aria-label={locale==='ja'?'縮小':'Zoom out'} onClick={()=>{stopLook();mapRef.current?.zoomOut()}}>
              <svg viewBox="0 0 24 24" width="23" height="23"><MarkerInk d="M4 12Q11 11.5 20 12" width={2.42}/></svg>
            </button>
            {(['trace','explore','voices'] as const).map(mode=>
              <InstrumentTool key={mode} mode={mode} active={mode===activeInstrument}
                buttonRef={mode==='explore'?visitTriggerRef:mode==='trace'?notebookTriggerRef:voiceToolRef}
                paging={mode==='explore' && look==='held'} showSwipe={mode==='explore' && pageCount>1}
                label={mode==='explore'?eyeLabel:
                  mode==='trace'?(reading && experienceSnapshot.buildings[reading.id]?.visited?t.removeVisitedBuilding:t.markVisited):
                  (locale==='ja'?'自分の点を置く':'Plot a place')}
                gaze={look==='off'?instrumentGaze:0} onTap={()=>{
                  if(mode==='explore' && mode===activeInstrument){pressEyes();return}
                  stopLook()
                  if(!reading || mode==='explore'){
                    toggleExperience(mode===activeInstrument?'explore':mode)
                    if(mode==='voices'&&mode!==activeInstrument && !mapVoicesRef.current.length)
                      setNotice(locale==='ja'?'地図を押して点を置く。点を押して編集。':'Tap to place a point. Tap it again to edit.')
                    return
                  }
                  if(mode==='trace'){
                    recordInstrument(reading,'trace',!collectionStateStore.getBuildingState(reading.id).visited)
                    return
                  }
                  const [x,y]=reading.coordinates
                  startVoice(reading.coordinates,mapVoicesRef.current.find(v=>v.coordinates[0]===x&&v.coordinates[1]===y))
                }}
                onStep={stepInstrument} onDrop={(x,y)=>dropInstrument(x,y,mode)}/>)}
            <button type="button" className="zoom-in" aria-label={locale==='ja'?'拡大':'Zoom in'} onClick={()=>{stopLook();mapRef.current?.zoomIn()}}>
              <svg viewBox="0 0 24 24" width="23" height="23"><MarkerInk d="M4 12Q11 11.5 20 12 M12 4Q11.5 13 12 20" width={2.42}/></svg>
            </button>
          </div>

        </div>
      </>}

      {!sightSearch && (surfaceState === 'search') && (
        <div className={`instrument-rail ${voiceEditing || (searchOpen && textSearch && keyboardInset > 0) ? 'is-rail-hidden' : ''}`}>
          <button ref={settingsTriggerRef} type="button" className="locate-button experience-settings-trigger" aria-label={locale === 'ja' ? '設定' : 'Settings'} aria-haspopup="dialog" onClick={openSettings}>
            <Gear aria-hidden="true" size={24} />
          </button>
          <div className="experience-actions experience-action-bar" role="group" aria-label={locale === 'ja' ? '地図の道具' : 'Map tools'}>
            <div className="tool-slot">
              <button ref={searchTriggerRef} className="experience-action ui-ring-control" type="button" onClick={openSearch} aria-pressed={searchOpen} aria-label={t.searchLabel}><InkPath d={interactionSketchPath} className="tool-state-outline" aria-hidden="true" size={44}/><MagnifyingGlass aria-hidden="true" size={25}/></button>
            </div>
            <div className="tool-slot">
              <button ref={visitTriggerRef} className="experience-action ui-ring-control" type="button" onClick={() => toggleExperience('explore')} aria-label={locale === 'ja' ? '保存の道具' : 'Save tool'} aria-pressed={experienceMode === 'explore'}><InkPath d={interactionSketchPath} className="tool-state-outline" aria-hidden="true" size={44}/><ExploreEyes aria-hidden="true" size={25}/></button>
              {experienceMode === 'explore' && <button type="button" className="tool-context" aria-label={locale === 'ja' ? `保存一覧 ${savedCount}件` : `Saved list, ${savedCount} places`} onClick={()=>openCollection('saved')}><ListMark size={18} aria-hidden="true"/>{savedCount>0 && <span aria-hidden="true">{savedCount}</span>}</button>}
            </div>
            <div className="tool-slot">
              <button ref={notebookTriggerRef} className="experience-action ui-ring-control" type="button" onClick={() => toggleExperience('trace')} aria-label={locale === 'ja' ? '訪問の道具' : 'Visited tool'} aria-pressed={experienceMode === 'trace'}><InkPath d={interactionSketchPath} className="tool-state-outline" aria-hidden="true" size={44}/><VisitTrace aria-hidden="true" size={25}/></button>
              {experienceMode === 'trace' && <button type="button" className="tool-context" aria-label={locale === 'ja' ? `訪問一覧 ${visitedCount}件` : `Visited list, ${visitedCount} places`} onClick={()=>openCollection('visited')}><ListMark size={18} aria-hidden="true"/>{visitedCount>0 && <span aria-hidden="true">{visitedCount}</span>}</button>}
            </div>
            <div className="tool-slot">
              <button ref={voiceToolRef} type="button" className="experience-action ui-ring-control" aria-pressed={experienceMode === 'voices'} aria-label={locale === 'ja' ? 'メモの道具' : 'Note tool'} onClick={()=>toggleExperience('voices')}><InkPath d={interactionSketchPath} className="tool-state-outline" aria-hidden="true" size={44}/><Voices size={25} aria-hidden="true"/></button>
              {experienceMode === 'voices' && (mapVoices.length===0 ?
                <button ref={voiceIndexTriggerRef} type="button" className="tool-context" aria-label={locale === 'ja' ? '中央にメモを追加' : 'Add note at center'} onClick={()=>{const p=mapRef.current?.getCenter().wrap();if(p)startVoice([p.lng,p.lat])}}><PlusMark size={20} aria-hidden="true"/></button> :
                <button ref={voiceIndexTriggerRef} type="button" className="tool-context" aria-expanded={voiceIndexOpen} aria-label={locale === 'ja' ? `メモ一覧 ${mapVoices.length}件` : `Note list, ${mapVoices.length} notes`} onClick={()=>setVoiceIndexOpen(v=>!v)}><ListMark size={18} aria-hidden="true"/><span aria-hidden="true">{mapVoices.length}</span></button>)}
            </div>
          </div>
          <div className="map-tools">
        <button
          className={`locate-button compass-button ${Math.abs(((mapBearing + 180) % 360 + 360) % 360 - 180) > 3 ? 'is-visible' : ''}`}
          type="button"
          onClick={resetNorth}
          aria-hidden={Math.abs(((mapBearing + 180) % 360 + 360) % 360 - 180) <= 3}
          tabIndex={Math.abs(((mapBearing + 180) % 360 + 360) % 360 - 180) > 3 ? 0 : -1}
          aria-label={locale === 'ja' ? '北を上に戻す' : 'Reset map to north'}
          title={locale === 'ja' ? '北を上に戻す' : 'Reset map to north'}
        >
          <NorthMark aria-hidden="true" className="compass-north" style={{transform:`rotate(${-mapBearing}deg)`}}/>
        </button>
        <button className={`locate-button ${locating ? 'loading' : ''}`} onClick={()=>locate()} disabled={locating} aria-label={locating ? t.locating : t.locate}>
          <SoftArrow aria-hidden="true" size={20} />
        </button>
      </div>
        </div>
      )}

      <dialog ref={settingsDialogRef} className="experience-settings" aria-labelledby="experience-settings-title" onClose={() => settingsTriggerRef.current?.focus({ preventScroll: true })}>
        <header>
          <h2 ref={settingsTitleRef} id="experience-settings-title" tabIndex={-1}>{locale === 'ja' ? '設定' : 'Settings'}</h2>
          <button type="button" className="icon-button" aria-label={locale === 'ja' ? '閉じる' : 'Close settings'} onClick={() => settingsDialogRef.current?.close()}><X aria-hidden="true" size={20} /></button>
        </header>
        {!sightSearch&&<div className="experience-setting-row">
          <button className="experience-setting-link" onClick={()=>{settingsDialogRef.current?.close();openCollection('saved')}}>{t.wantToVisit}</button>
          <button className="experience-setting-link" onClick={()=>{settingsDialogRef.current?.close();openCollection('visited')}}>{t.visited}</button>
          <button className="experience-setting-link" onClick={()=>{settingsDialogRef.current?.close();toggleExperience('voices');setVoiceIndexOpen(true)}}>{ja?'自分の点':'My points'}</button>
        </div>}
        <div className="experience-setting-row">
          <span>{locale === 'ja' ? '言語' : 'Language'}</span>
            <a
              className="language-trigger"
              href={localeHref(nextLocale, {
                selected: selectedId ?? '',
                sheet: expanded ? 'expanded' : 'compact',
                ...(colorLabEnabled ? { lab: 'color' } : {}),
                ...(print ? { inks: print.key } : {}),
              })}
              hrefLang={nextLocale}
              onClick={switchLanguage}
              aria-label={locale === 'en' ? 'Switch to Japanese' : '英語に切り替える'}
            >
              <span>{locale.toUpperCase()}</span>
            </a>

        </div>
        <div className="experience-setting-row">
          <span>{locale === 'ja' ? '表示' : 'Appearance'}</span>
            <button
              type="button"
              className="appearance-toggle"
              aria-label={nightPreview ? (locale === 'ja' ? '昼表示に切り替える' : 'Switch to Day') : (locale === 'ja' ? '夜表示に切り替える' : 'Switch to Night')}
              onClick={toggleAppearance}
            >
              {nightPreview
                ? <Moon aria-hidden="true" size={20} weight="regular" />
                : <Sun aria-hidden="true" size={20} weight="regular" />}
            </button>

        </div>
        <div className="experience-setting-row">
          <button
            className="experience-setting-link"
            type="button"
            aria-haspopup="dialog"
            onClick={() => openMapCredits(true)}
          >
            <span>{locale === 'ja' ? '地図データ・出典' : 'Map data & credits'}</span>
            <ArrowRight aria-hidden="true" size={18} weight="regular" />
          </button>
        </div>
      </dialog>

      <dialog
        ref={creditsDialogRef}
        id="map-credits-dialog"
        className="map-credits-dialog"
        aria-labelledby="map-credits-title"
        onClose={() => creditsReturnFocusRef.current?.focus({ preventScroll: true })}
      >
        <header>
          <h2 ref={creditsTitleRef} id="map-credits-title" tabIndex={-1}>{locale === 'ja' ? '地図データ・出典' : 'Map data & credits'}</h2>
          <button type="button" className="icon-button" aria-label={locale === 'ja' ? '閉じる' : 'Close credits'} onClick={() => creditsDialogRef.current?.close()}><X aria-hidden="true" size={20} /></button>
        </header>
        <div className="map-credits-content">
          <section>
            <h3>{locale === 'ja' ? 'ベースマップ' : 'Basemap'}</h3>
            <p><a href="https://openfreemap.org/" target="_blank" rel="noopener noreferrer">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noopener noreferrer">OpenMapTiles</a></p>
            <p><a href={coast.metadata.datasetUrl} target="_blank" rel="noreferrer">SLA National Map Polygon</a> · <a href={coast.metadata.licenceUrl} target="_blank" rel="noreferrer">Singapore Open Data Licence</a></p>
            {interactionStudy && currentRegions() && <p>Adapted from <a href="https://data.gov.sg/datasets/d_bf4d24df9129d5a8ff8cf82e20959ee0/view" target="_blank" rel="noreferrer">URA Master Plan 2019 Region Boundary (No Sea)</a>, accessed 23 December 2026 via data.gov.sg under the Singapore Open Data Licence.</p>}
            <p>© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a></p>
          </section>
          <section>
            <h3>{locale === 'ja' ? 'MRT駅データ' : 'MRT station data'}</h3>
            <p>Contains information from the Train Station and Train Station Codes and Chinese Names datasets of the <a href="https://datamall.lta.gov.sg/content/datamall/en/static-data.html" target="_blank" rel="noopener noreferrer">Land Transport Authority (LTA)</a>, made available under the <a href="https://datamall.lta.gov.sg/content/datamall/en/SingaporeOpenDataLicence.html" target="_blank" rel="noopener noreferrer">Singapore Open Data Licence version 1.0</a>.</p>
            <p>{locale === 'ja' ? '2026年9月に取り込まれたデータを' : 'September 2026 source snapshot processed via '} <a href="https://github.com/abhijitt/mrt-kiasu" target="_blank" rel="noopener noreferrer">MRT Kiasu</a>{locale === 'ja' ? '経由で利用しています。' : '.'}</p>
          </section>
        </div>
      </dialog>

      {selected && !collectionOpen && expanded &&
        <BuildingBubble key={selected.id} building={selected} locale={locale} t={t}
          map={mapRef.current} onClose={closeInformation}/>}
      {selected && !collectionOpen && !expanded && (
        <div ref={previewSurfaceRef} className={`bottom-surface ${surfaceState}`}>
          <aside className="place-surface" aria-label={expanded ? t.detailLabel(getBuildingCopy(locale, selected.id, selected.name).name) : t.previewLabel(getBuildingCopy(locale, selected.id, selected.name).name)}>
            <div ref={previewContentRef} inert={expanded} className="sheet-compact" aria-hidden={expanded}>
              <PreviewCard
                building={selected}
                locale={locale}
                t={t}
                mode={experienceMode}
                onRecorded={(keyboardActivated) => {
                  if (keyboardActivated) {
                    collectionOriginRef.current = experienceMode === 'trace' ? 'visited' : 'saved'
                    collectionFocusTargetRef.current = 'trigger'
                  }
                  releasePreview()
                }}
                onDetails={()=>setExpanded(true)}
                onClose={releasePreview}
              />
            </div>
          </aside>
        </div>
      )}

      {collectionOpen && (
        <CollectionView
          locale={locale}
          t={t}
          closeRef={collectionCloseRef}
          shareTriggerRef={shareTriggerRef}
          shareCloseRef={shareCloseRef}
          shareOpen={shareOpen}
          activeTab={collectionTab}
          onClose={closeCollection}
          onChoose={chooseCollectionBuilding}
          onOpenShare={openShareRecord}
          onCloseShare={closeShareRecord}
        />
      )}

      {voiceDraft && !collectionOpen && <PlaceEditor night={nightPreview} draft={voiceDraft} change={setVoiceDraft}
        close={closeVoiceEditor} save={saveVoice} error={voiceError} locale={locale} t={t}/>}
      {notice && <div className="notice" role="status">{notice}</div>}

      {initialMapState !== 'hidden' && (
        <div
          className={`initial-loading-screen ${initialMapState === 'fading' ? 'is-fading' : ''} ${initialMapState === 'error' ? 'has-error' : ''}`}
          role={initialMapState === 'error' ? 'alert' : 'status'}
          aria-live="polite"
        >
          <GenerativeLoading active={initialMapState !== 'error'} />
          <p className="loading-title">Singapore Archimap</p>
          {initialMapState === 'error' && (
            <div className="initial-loading-error">
              <span>{locale === 'ja' ? '地図を読み込めませんでした。' : 'The map could not be loaded.'}</span>
              <button type="button" onClick={() => window.location.reload()}>
                {locale === 'ja' ? '再試行' : 'Retry'}
              </button>
            </div>
          )}
        </div>
      )}
      </div>
      {colorLabEnabled && (
        <ColorLabPanel tokens={colorTokens} activeScheme={activeScheme} onChange={setColorTokens} onPreviewSchemeChange={selectAppearance} />
      )}
    </main>
  )
}

function CollectionView({ locale, t, closeRef, shareTriggerRef, shareCloseRef, shareOpen, activeTab, onClose, onChoose, onOpenShare, onCloseShare }: {
  locale: Locale
  t: Translation
  closeRef: RefObject<HTMLButtonElement | null>
  shareTriggerRef: RefObject<HTMLButtonElement | null>
  shareCloseRef: RefObject<HTMLButtonElement | null>
  shareOpen: boolean
  activeTab: CollectionTab
  onClose: () => void
  onChoose: (building: Building, keyboardActivated: boolean) => void
  onOpenShare: () => void
  onCloseShare: () => void
}) {
  const snapshot = useSyncExternalStore(collectionStateStore.subscribe, collectionStateStore.getSnapshot, collectionStateStore.getSnapshot)
  const visitedBuildings = useMemo(() => buildings.filter((building) => snapshot.buildings[building.id]?.visited), [snapshot])
  const savedBuildings = useMemo(() => getWantToVisitBuildings(buildings, snapshot), [snapshot])
  const recordGroups = useMemo(() => createArchitectureRecordGroups(buildings, snapshot), [snapshot])
  const futureBuildings = savedBuildings.filter(building => !snapshot.buildings[building.id]?.visited).slice(0, 3)
  const visitDates = [...new Set(visitedBuildings.flatMap(building => { const date = snapshot.buildings[building.id]?.visitDate; return date ? [date] : [] }))].sort()
  const formatDate = (date: string) => new Intl.DateTimeFormat(locale === 'ja' ? 'ja-JP' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))

  const renderPanel = (tab: CollectionTab, items: Building[], emptyMessage: string) => (
    <div className="collection-panel" role="region" aria-label={tab === 'saved' ? t.wantToVisit : t.myRecord}>
      {tab === 'visited' && <div className="log-overview">
        <div className="log-overview-top"><div className="log-total"><span>{t.placesVisited}</span><strong>{items.length}</strong></div>
          <button ref={shareTriggerRef} className="log-share icon-button" type="button" onClick={onOpenShare} aria-label={t.openRecordSummary(items.length)}><ShareNetwork aria-hidden="true" size={23}/></button>
        </div>
        {visitDates.length > 0 && <p className="log-period">{formatDate(visitDates[0])}{visitDates.length > 1 ? ' — ' + formatDate(visitDates[visitDates.length - 1]) : ''}</p>}
      </div>}
      {items.length === 0 ? (
        <div className="collection-empty">
          <p>{emptyMessage}</p>
          <button type="button" className="back-button" onClick={onClose}><ArrowLeft aria-hidden="true" size={16} />{t.returnToMap}</button>
        </div>
      ) : tab === 'visited' ? (
        <div className="architecture-records log-timeline">
          <h2 className="log-history-heading">{locale === 'ja' ? '訪問記録' : 'Visit history'}</h2>
          {recordGroups.map((group) => (
            <section className="record-year" key={group.year ?? 'undated'} aria-labelledby={`record-year-${group.year ?? 'undated'}`}>
              <h3 id={`record-year-${group.year ?? 'undated'}`}>{group.year ?? t.recordDateNotSet}</h3>
              <ul>
                {group.buildings.map((building) => (
                  <ArchitectureRecordEntry key={building.id} building={building} locale={locale} t={t} snapshot={snapshot} onChoose={onChoose} />
                ))}
              </ul>
            </section>
          ))}
          {futureBuildings.length > 0 && <section className="log-future">
            <h3>{locale === 'ja' ? '保存した場所から' : 'From your collection'}</h3>
            {futureBuildings.map(building => <button type="button" key={building.id} onClick={event => onChoose(building, event.detail === 0)}>{getBuildingCopy(locale, building.id, building.name).name}<ArrowRight aria-hidden="true" size={18}/></button>)}
          </section>}
        </div>
      ) : (
        <ul className="collection-list pickup-sheet pickup-index">
          {items.map((building) => {
            const copy = getBuildingCopy(locale, building.id, building.name)
            return <li key={building.id}><button type="button" onClick={(event) => onChoose(building, event.detail === 0)}>
              <span><strong>{copy.name}</strong><small>{copy.previewArchitectCredit ?? copy.architectCredit}</small></span>
              {snapshot.buildings[building.id]?.visited && <CheckCircle className="pickup-visited" aria-label={t.visited} size={15} />}
            </button></li>
          })}
        </ul>
      )}
    </div>
  )

  return (
    <aside className={'collection-surface'+(shareOpen?'':' compact-list')} role="dialog" aria-modal="true" aria-labelledby="collection-title">
      <div aria-hidden={shareOpen} inert={shareOpen ? true : undefined} className="collection-base">
        <header className="collection-header"><h1 id="collection-title">{activeTab === 'saved' ? t.wantToVisit : t.visited}</h1>
          <button ref={closeRef} className="icon-button" type="button" onClick={onClose} aria-label={t.closeCollection}><X aria-hidden="true" size={20} /></button>
        </header>
        <div className="collection-panels">{activeTab === 'saved'
          ? renderPanel('saved', savedBuildings, t.emptyWantToVisit)
          : renderPanel('visited', visitedBuildings, t.emptyVisited)}</div>
      </div>
      {shareOpen && <ShareRecordPreview snapshot={snapshot} t={t} closeRef={shareCloseRef} onClose={onCloseShare} />}
    </aside>
  )
}

function ArchitectureRecordEntry({ building, locale, t, snapshot, onChoose }: {
  building: Building
  locale: Locale
  t: Translation
  snapshot: ReturnType<typeof collectionStateStore.getSnapshot>
  onChoose: (building: Building, keyboardActivated: boolean) => void
}) {
  const state = snapshot.buildings[building.id] ?? collectionStateStore.getBuildingState(building.id)
  const copy = getBuildingCopy(locale, building.id, building.name)
  const [editing, setEditing] = useState(false)
  const [visitDate, setVisitDate] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const dateParts = state.visitDate?.split('-')
  const month = dateParts
    ? new Intl.DateTimeFormat(locale === 'ja' ? 'ja-JP' : 'en-US', { month: 'short', timeZone: 'UTC' })
      .format(new Date(`${state.visitDate}T00:00:00Z`)).toLocaleUpperCase(locale)
    : null

  const beginEditing = () => {
    setVisitDate(state.visitDate ?? '')
    setNote(state.note)
    setError(null)
    setEditing(true)
  }
  const saveRecord = () => {
    const result = collectionStateStore.updateBuildingState(building.id, {
      visitDate: visitDate || null,
      note: note.trim(),
    })
    if (!result.ok) {
      setError(t.collectionSaveError)
      return
    }
    setEditing(false)
    setError(null)
  }

  return <li className="architecture-record-entry">
    <div className="record-summary">
      <div className={`record-date ${state.visitDate ? '' : 'is-undated'}`} aria-label={state.visitDate ?? t.recordDateNotSet}>
        {dateParts && month
          ? <><strong>{dateParts[2]}</strong><span aria-hidden="true">/</span><small>{month}</small></>
          : <span className="record-undated-dash" aria-hidden="true">—</span>}
      </div>
      <div className="record-body">
        <button className="record-building" type="button" onClick={(event) => onChoose(building, event.detail === 0)}>
          <strong>{copy.name}</strong><ArrowRight aria-hidden="true" size={18} />
        </button>
        <p className="record-meta">{copy.previewArchitectCredit ?? copy.architectCredit}</p>
        <PerspectiveMarks buildingId={building.id} locale={locale}/>
        {state.note && <p className="record-note">{state.note}</p>}
        <button className="record-edit" type="button" onClick={beginEditing}>{state.visitDate || state.note ? t.editRecord : t.addRecordDetails}</button>
      </div>
    </div>
    {editing && <div className="record-editor" role="group" aria-label={t.editRecordFor(copy.name)}>
      <label><span>{t.visitDate}</span><input type="date" value={visitDate} onChange={(event) => setVisitDate(event.target.value)} /></label>
      <label><span>{t.personalNote}</span><textarea value={note} maxLength={2000} rows={4} placeholder={t.personalNotePlaceholder} onChange={(event) => setNote(event.target.value)} /></label>
      {error && <p className="collection-error" role="alert">{error}</p>}
      <div className="record-editor-actions">
        <button type="button" className="primary-button" onClick={saveRecord}>{t.saveRecord}</button>
        <button type="button" className="secondary-button" onClick={() => setEditing(false)}>{t.cancel}</button>
        {(state.visitDate || state.note) && <button type="button" className="record-clear" onClick={() => { setVisitDate(''); setNote('') }}>{t.clearRecordDetails}</button>}
      </div>
    </div>}
  </li>
}

function ShareRecordPreview({ snapshot, t, closeRef, onClose }: {
  snapshot: ReturnType<typeof collectionStateStore.getSnapshot>
  t: Translation
  closeRef: RefObject<HTMLButtonElement | null>
  onClose: () => void
}) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [png, setPng] = useState<Blob | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [shareSupported, setShareSupported] = useState(false)
  const [operationError, setOperationError] = useState<string | null>(null)
  const requestId = useRef(0)

  const generate = useCallback(async () => {
    const id = ++requestId.current
    setStatus('loading')
    setOperationError(null)
    try {
      const nextPng = await generateShareRecordPng(snapshot)
      if (id !== requestId.current) return
      const nextUrl = URL.createObjectURL(nextPng)
      setPreviewUrl((current) => { if (current) URL.revokeObjectURL(current); return nextUrl })
      setPng(nextPng)
      setShareSupported(canShareRecordFile(createShareRecordFile(nextPng)))
      setStatus('ready')
    } catch {
      if (id === requestId.current) setStatus('error')
    }
  }, [snapshot])

  useEffect(() => { void generate(); return () => { requestId.current += 1 } }, [generate])
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl) }, [previewUrl])

  const share = async () => {
    if (!png) return
    setOperationError(null)
    try { await navigator.share({ files: [createShareRecordFile(png)], title: 'Singapore Archimap — Visited Record' }) }
    catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setOperationError(t.recordGenerationError)
    }
  }

  return <section className="share-record-preview" role="dialog" aria-modal="true" aria-labelledby="share-record-title">
    <header className="share-preview-header"><h2 id="share-record-title">{t.myRecord}</h2>
      <button ref={closeRef} className="icon-button" type="button" onClick={onClose} aria-label={t.closeShareRecord}><X aria-hidden="true" size={20} /></button>
    </header>
    <div className="share-preview-body">
      {status === 'loading' && <p className="share-status" role="status">{t.generatingRecord}</p>}
      {status === 'error' && <div className="share-status" role="alert"><p>{t.recordGenerationError}</p><button className="primary-button" type="button" onClick={() => void generate()}>{t.retryGeneration}</button></div>}
      {status === 'ready' && previewUrl && <img src={previewUrl} alt="Singapore Archimap visited record" width="1080" height="1350" />}
    </div>
    {status === 'ready' && png && <footer className="share-preview-footer">
      <div className="share-actions"><a className="primary-button" href={previewUrl ?? undefined} download={SHARE_RECORD_FILENAME}><DownloadSimple aria-hidden="true" size={20} />{t.savePng}</a>
        {shareSupported && <button className="secondary-button" type="button" onClick={() => void share()}><ShareNetwork aria-hidden="true" size={20} />{t.sharePng}</button>}
      </div>
      {operationError && <p className="collection-error" role="alert">{operationError}</p>}
      <p className="share-attribution">Source: <a href="https://data.gov.sg/datasets/d_29f066d67df3eae91df8a42f443863c8/view" target="_blank" rel="noreferrer">SLA National Map Polygon</a> · <a href="https://data.gov.sg/open-data-licence" target="_blank" rel="noreferrer">Singapore Open Data Licence</a></p>
    </footer>}
  </section>
}

function WeatherGlyph({ condition }: { condition: string | null }) {
  const normalized = typeof condition === 'string' ? condition.toLowerCase() : ''
  if (/thunder|lightning/.test(normalized)) return <Lightning aria-hidden="true" size={20} weight="regular" />
  if (/shower|rain/.test(normalized)) return <CloudRain aria-hidden="true" size={20} weight="regular" />
  if (/partly|fair/.test(normalized)) return <CloudSun aria-hidden="true" size={20} weight="regular" />
  if (/cloud|overcast/.test(normalized)) return <Cloud aria-hidden="true" size={20} weight="regular" />
  return <Sun aria-hidden="true" size={20} weight="regular" />
}

type LocalizedProps = { building: Building; locale: Locale; t: Translation }

function lookup(name: string, images = false) {
  return 'https://www.google.com/search?' + (images ? 'tbm=isch&' : '') +
    'q=' + encodeURIComponent(name + ' Singapore architecture')
}

// A name belongs to its dot. Prefer above, then below, then either side.
function captionPosition(x:number,y:number,w:number,h:number,width:number,top:number,bottom:number,
  others: Array<{x:number;y:number}>) {
  const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(v,b))
  const left=clamp(x-w/2,10,width-w-10)
  const mid=clamp(y-h/2,top,bottom-h)
  const options=[[left,y-h-18],[left,y+18],[x+18,mid],[x-w-18,mid]]
  let best=[left,clamp(y>top+h+18?y-h-18:y+18,top,bottom-h)], cost=Infinity
  for(const [i,[u,v]] of options.entries()){
    if(u<9 || u+w>width-9 || v<top || v+h>bottom)continue
    const hits=others.filter(p=>p.x>=u-9&&p.x<=u+w+9&&p.y>=v-9&&p.y<=v+h+9).length
    const score=hits*10+i
    if(score<cost){cost=score;best=[u,v]}
  }
  return best
}

function PlaceCaption({map,building,locale,t,onInfo}:LocalizedProps & {map:MapLibreMap;onInfo:()=>void}) {
  const ref=useRef<HTMLDivElement>(null)
  const name=getBuildingCopy(locale,building.id,building.name).name
  useLayoutEffect(()=>{
    const el=ref.current
    if(!el)return
    const stage=map.getContainer().parentElement!
    const head=stage.querySelector('.instrument-head'), dock=stage.querySelector('.instrument-dock')
    function position(){
      if(!el)return
      const box=stage.getBoundingClientRect()
      const {x,y}=map.project(building.coordinates)
      const top=(head?.getBoundingClientRect().bottom??box.top)-box.top+4
      const bottom=(dock?.getBoundingClientRect().top??box.bottom)-box.top-4
      const others=buildings.filter(b=>b.id!==building.id).map(b=>map.project(b.coordinates))
      const [u,v]=captionPosition(x,y,el.offsetWidth,el.offsetHeight,box.width,top,bottom,others)
      el.style.transform='translate3d('+Math.round(u)+'px,'+Math.round(v)+'px,0)'
      el.style.visibility=x<0||x>box.width||y<0||y>box.height?'hidden':'visible'
    }
    const observer=new ResizeObserver(position)
    observer.observe(el)
    position()
    map.on('move',position)
    map.on('resize',position)
    return ()=>{observer.disconnect();map.off('move',position);map.off('resize',position)}
  },[map,building])
  return <div ref={ref} className="place-caption" aria-live="polite">
    <span>{name}</span>
    <button className="caption-info-access" type="button" aria-haspopup="dialog" onClick={onInfo}>{t.detailLabel(name)}</button>
  </div>
}

function PerspectiveGlyph({ id }: { id: PerspectiveId }) {
  const p = perspectives.find(item => item.id === id)
  return <InkPath aria-hidden="true" d={p?.path}/>
}
function PerspectiveMarks({ buildingId, locale }: { buildingId: string; locale: Locale }) {
  const ids = getPerspectiveIds(buildingId)
  if (!ids.length) return null
  return <div className="perspective-marks">{ids.map(id => <span key={id}><PerspectiveGlyph id={id}/>{perspectives.find(p => p.id === id)?.[locale]}</span>)}</div>
}

function useBuildingCollection(building: Building, t: Translation) {
  const getCollectionState = useCallback(() => collectionStateStore.getBuildingState(building.id), [building.id])
  const collectionState = useSyncExternalStore(collectionStateStore.subscribe, getCollectionState, getCollectionState)
  const [collectionError, setCollectionError] = useState<string | null>(null)
  useEffect(() => {
    setCollectionError(null)
    if (collectionState.visited && collectionState.visitDate === null) {
      undatedVisitedIdsThisSession.add(building.id)
    }
  }, [building.id, collectionState.visitDate, collectionState.visited])
  const updateCollectionState = (update: CollectionUpdate) => {
    if (update.visited === false && collectionState.visited && collectionState.visitDate === null) {
      undatedVisitedIdsThisSession.add(building.id)
    }
    const updateWithInitialDate = addInitialVisitDate(
      collectionState,
      update,
      new Date(),
      undatedVisitedIdsThisSession.has(building.id),
    )
    const result = collectionStateStore.updateBuildingState(building.id, updateWithInitialDate)
    setCollectionError(result.ok ? null : t.collectionSaveError)
    return result.ok
  }
  return { collectionState, collectionError, updateCollectionState }
}

function PreviewCard({ building, locale, t, mode, onRecorded, onDetails, onClose }: LocalizedProps & { mode: ExperienceMode; onRecorded: (keyboardActivated: boolean) => void; onDetails: (keyboardActivated: boolean) => void; onClose: () => void }) {
  const copy = getBuildingCopy(locale, building.id, building.name)
  const { collectionState, collectionError, updateCollectionState } = useBuildingCollection(building, t)
  return (
    <section className="preview-card encounter-preview" aria-label={t.previewLabel(copy.name)}>
      <button className="icon-button close-preview" onClick={onClose} aria-label={t.clearSelection}><X aria-hidden="true" size={20} weight="regular" /></button>
      <h1>{copy.name}</h1>
      <div className="encounter-tags"><span>{t.types[building.buildingType]}</span></div>
      <PerspectiveMarks buildingId={building.id} locale={locale}/>
      <div className={`encounter-actions ${mode === 'explore' || mode === 'trace' ? 'is-focused-tool' : ''}`} role="group" aria-label={t.collectionActions}>
        {mode !== 'trace' && <button type="button" className="encounter-action" aria-pressed={collectionState.saved} aria-label={collectionState.saved ? (locale === 'ja' ? '保存を解除' : 'Remove saved place') : (locale === 'ja' ? '保存する' : 'Pick up')} onClick={event => {
          if (updateCollectionState({ saved: !collectionState.saved }) && mode === 'explore') onRecorded(event.detail === 0)
        }}>
          <span className="encounter-glyph"><svg width="23" height="23" viewBox="0 0 24 24"><MarkerInk d={flagPath} width={collectionState.saved?0:2}/></svg></span>
          <span>{t.wantToVisit}</span>
        </button>}
        {mode !== 'explore' && <button type="button" className="encounter-action" aria-pressed={collectionState.visited} aria-label={collectionState.visited ? t.removeVisitedBuilding : t.markVisited} onClick={event => {
          if (updateCollectionState({ visited: !collectionState.visited }) && mode === 'trace') onRecorded(event.detail === 0)
        }}>
          <span className="encounter-glyph"><VisitTrace aria-hidden="true" size={23}/></span>
          <span>{collectionState.visited ? t.visited : t.markVisited}</span>
        </button>}
        <button type="button" className="encounter-action preview-details" onClick={event => onDetails(event.detail === 0)}>
          <span className="encounter-glyph"><ArrowRight aria-hidden="true" size={23}/></span>
          <span>{locale === 'ja' ? '詳細' : 'Details'}</span>
        </button>
      </div>
      {collectionError && <p className="collection-error" role="alert">{collectionError}</p>}
    </section>
  )
}

function PlaceEditor({draft,change,close,save,error,locale,t,night}:{
  night:boolean
  draft:MapVoice;change:(v:MapVoice)=>void;close:()=>void;save:(remove?:boolean)=>void;error:boolean;locale:Locale;t:Translation
}){
  const dialog=useRef<HTMLDialogElement>(null)
  const ja=locale==='ja'
  useLayoutEffect(()=>{
    const el=dialog.current!,viewport=window.visualViewport
    const resize=()=>{
      el.style.top=(viewport?.offsetTop??0)+'px'
      el.style.height=(viewport?.height??window.innerHeight)+'px'
    }
    resize();el.showModal()
    viewport?.addEventListener('resize',resize)
    viewport?.addEventListener('scroll',resize)
    return ()=>{viewport?.removeEventListener('resize',resize);viewport?.removeEventListener('scroll',resize);el.close()}
  },[])
  return <dialog ref={dialog} className={'point-editor'+(night?' night':'')} aria-label={ja?'自分の場所':'My place'}
    onCancel={e=>{e.preventDefault();close()}}>
    <form className="point-form" onSubmit={e=>{e.preventDefault();save()}}>
      <div className="plot-row"><button type="button" aria-label={t.cancel} onClick={close}>×</button>
        <small>{draft.coordinates[1].toFixed(5)}, {draft.coordinates[0].toFixed(5)}</small>
        <button type="submit" aria-label={t.save}>{t.save}</button></div>
      <input value={draft.title??''} aria-label={ja?'場所の名前':'Place name'} placeholder={ja?'場所の名前':'Place name'}
        maxLength={PLACE_TITLE_LIMIT} onChange={e=>change({...draft,title:e.target.value})}/>
      <textarea rows={6} value={draft.text} aria-label={ja?'メモ':'Note'} placeholder={ja?'ここで気づいたこと…':'What did you notice here?'}
        maxLength={VOICE_TEXT_LIMIT} onChange={e=>change({...draft,text:e.target.value})}/>
      <div className="plot-row"><small>{ja?'この端末のみに保存':'Only on this device'}</small>
        <button type="button" aria-label={ja?'点を削除':'Delete place'} onClick={()=>{if(window.confirm(ja?'この点を削除しますか？':'Delete this point?'))save(true)}}>{ja?'削除':'Delete'}</button></div>
      {error && <p role="alert">{t.collectionSaveError}</p>}
    </form>
  </dialog>
}

function bubbleFrame(width:number,height:number,x:number,y:number){
  const w=Math.min(390,width-32)
  const above=y>height/2
  const h=Math.min(560,Math.max(150,(above?y:height-y)-43),height-32)
  const left=Math.max(16,Math.min(width-w-16,x-w/2))
  const top=Math.max(16,Math.min(height-h-16,above?y-h-25:y+25))
  const tail=Math.max(32,Math.min(w-32,x-left))
  return {w,h,left,top,tail,above,lean:Math.max(-30,Math.min(30,x-left-tail))}
}

function BuildingBubble({building,locale,t,map,onClose}:LocalizedProps & {map:MapLibreMap|null;onClose:(keyboard:boolean)=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  useLayoutEffect(()=>{
    const node=dialog.current!
    const position=()=>{
      const rect=node.getBoundingClientRect()
      const bounds=map?.getContainer().getBoundingClientRect()
      const point=map?.project(building.coordinates)
      const x=point&&bounds?point.x+bounds.left-rect.left:rect.width/2
      const y=point&&bounds?point.y+bounds.top-rect.top:rect.height/2
      const f=bubbleFrame(rect.width,rect.height,x,y)
      const box=node.querySelector<HTMLElement>('.building-bubble')!
      Object.assign(box.style,{width:f.w+'px',height:f.h+'px',left:f.left+'px',top:f.top+'px'})
      box.dataset.side=f.above?'above':'below'
      box.style.setProperty('--tip',f.tail+'px')
      box.style.setProperty('--lean',f.lean+'px')
    }
    node.showModal()
    position()
    const observer=new ResizeObserver(position)
    observer.observe(node)
    map?.on('move',position)
    return ()=>{observer.disconnect();map?.off('move',position);node.close()}
  },[map,building])
  const name=getBuildingCopy(locale,building.id,building.name).name
  return <dialog className="bubble-stage" ref={dialog} aria-label={name}
    onCancel={e=>{e.preventDefault();onClose(true)}}
    onClick={e=>{if(e.target===e.currentTarget)onClose(false)}}>
    <article className="building-bubble">
      <button type="button" className="bubble-close" aria-label={locale==='ja'?'閉じる':'Close'}
        onClick={e=>onClose(e.detail===0)}><X size={21} aria-hidden="true"/></button>
      <div className="bubble-scroll" tabIndex={0}><DetailContent building={building} locale={locale} t={t}/></div>
    </article>
  </dialog>
}

function SightDetail({building,locale,t,distance,close}:LocalizedProps & {distance:string;close:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  const {collectionState:state,collectionError,updateCollectionState:update}=useBuildingCollection(building,t)
  const [editing,edit]=useState(false)
  const [note,setNote]=useState(state.note)
  const ja=locale==='ja'
  const copy=getBuildingCopy(locale,building.id,building.name)
  const info=useRef<HTMLElement>(null)
  const mapsQuery=encodeURIComponent([building.name,building.address||'Singapore'].join(', '))
  const facts=[
    [ja?'建築名':'building name',copy.name],
    [ja?'設計者':'architect',copy.architectCredit],
    [ja?'住所':'address',building.address],
    [ja?'竣工・受賞情報':'dates and awards',getBuildingYearDetails(building,locale,t).details.join(' · ')]
  ] as const
  const [copied,setCopied]=useState<{label:string;ok:boolean}|null>(null)
  useEffect(()=>{
    if(!copied)return
    const timer=window.setTimeout(()=>setCopied(null),copied.ok?1600:4500)
    return ()=>window.clearTimeout(timer)
  },[copied])
  const evidence=getPerspectiveEvidence(building.id)
  const buildingType=t.types[building.buildingType]
  const move=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'
  async function copyFact(label:string,value:string,element:Element|null){
    try {
      await navigator.clipboard.writeText(value)
      setCopied({label,ok:true})
    } catch {
      if(element) window.getSelection()?.selectAllChildren(element)
      setCopied({label,ok:false})
    }
  }
  useLayoutEffect(()=>{
    const el=dialog.current!
    el.showModal()
    return ()=>el.close()
  },[])
  return <dialog className="sight-detail" aria-labelledby="sight-title" ref={dialog}
    onCancel={e=>{e.preventDefault();if(editing)edit(false);else close()}}>
    <header>
      <button aria-label={ja?'閉じる':'Close'} onClick={close}>×</button>
    </header>
    <div className="place-actions">
    <div>
    <h1 id="sight-title">{copy.name}</h1>
    <h2>{[copy.architectCredit,building.completionYear].filter(Boolean).join(' · ')}</h2>
    </div>
    <nav>
      <a href={'https://www.google.com/maps/search/?api=1&query='+mapsQuery} target="_blank" rel="noreferrer">Google Maps <span>↗︎</span></a>
      <a href={lookup(building.name,true)} target="_blank" rel="noreferrer">{ja?'画像検索':'Images'} <span>↗︎</span></a>
    </nav>
    {(distance||buildingType)&&<div className="place-bearing">
      {distance&&<strong>{distance}</strong>}
      {distance&&buildingType&&<span aria-hidden="true"> · </span>}
      {buildingType&&<span>{buildingType}</span>}
    </div>}
    {editing&&<form onSubmit={e=>{e.preventDefault();if(update({note:note.trim()}))edit(false)}}>
      <textarea autoFocus maxLength={2000} aria-label={t.personalNote} value={note} onChange={e=>setNote(e.target.value)}/>
      <button type="button" onClick={()=>edit(false)}>{t.cancel}</button>
      <button>{ja?'保存':'Save note'}</button>
    </form>}
    {collectionError&&<p role="alert">{collectionError}</p>}
    <footer>
      <button aria-pressed={state.saved} onClick={()=>update({saved:!state.saved})}>
        <svg viewBox="0 0 24 24"><path d="M5 3H19V21L12 16L5 21Z" fill={state.saved?'currentColor':'none'}/></svg>
        {state.saved?(ja?'保存済み':'Saved'):(ja?'行きたい':'Save')}</button>
      <button aria-pressed={state.visited} onClick={()=>update({visited:!state.visited})}>
        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill={state.visited?'currentColor':'none'}/><path d="M7.5 12L11 15.5L17 9" stroke={state.visited?'var(--paper)':'currentColor'}/></svg>{t.visited}</button>
      <button aria-expanded={editing} onClick={()=>{setNote(state.note);edit(!editing)}}>
        <svg viewBox="0 0 24 24"><path d="M3 21L5 14L17 2L22 7L10 19Z M14 5L19 10"/></svg>
        {state.note?(ja?'メモ編集':'Edit note'):(ja?'メモ':'Note')}</button>
    </footer>
    <button className="place-more" onClick={()=>{
      info.current?.focus({preventScroll:true})
      info.current?.scrollIntoView({behavior:move()})
    }}>{ja?'詳細':'Details'}
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 9L12 16L19 9"/></svg>
    </button>
    </div>
    <section className="place-info" ref={info} tabIndex={-1} aria-labelledby="place-info-title">
      <h3 id="place-info-title">{ja?'出典':'Sources'}</h3>
      <a href={building.officialSource} target="_blank" rel="noreferrer">{ja?'公式サイト':'Official site'} ↗</a>
      {evidence.map(e=><a key={e.id} href={e.source} target="_blank" rel="noreferrer">{e[locale]} ↗</a>)}
      {building.pdaAwardSource&&<a href={building.pdaAwardSource} target="_blank" rel="noreferrer">{t.pdaSourceLabel} ↗</a>}
      <a href={building.coordinateSource} target="_blank" rel="noreferrer">{t.coordinateSource} ↗</a>
      <div className="place-facts">
        {facts.map(([label,value])=>value&&<p key={label}>
          <span>{value}</span><button aria-label={ja?label+'をコピー':'Copy '+label}
            onClick={e=>copyFact(label,value,e.currentTarget.previousElementSibling)}>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              {copied?.label===label&&copied.ok?<path d="M4 12L10 18L20 6"/>:<>
                <rect x="8" y="8" width="12" height="13" rx="2"/>
                <path d="M15 5V3H4V16H5"/>
              </>}
            </svg>
          </button>
        </p>)}
        <small role="status">{copied&&(copied.ok?(ja?'コピーしました':'Copied'):(ja?'長押ししてコピー':'Press and hold to copy'))}</small>
      </div>
      <button className="place-back" onClick={()=>{
        dialog.current?.querySelector('button')?.focus({preventScroll:true})
        dialog.current?.scrollTo({top:0,behavior:move()})
      }}>{ja?'上に戻る':'Back to top'} ↑</button>
    </section>
  </dialog>
}

function DetailContent({building,locale,t}:LocalizedProps) {
  const copy = getBuildingCopy(locale, building.id, building.name)
  const mapsQuery = encodeURIComponent(`${building.name}, ${building.address}`)
  const searchQuery = encodeURIComponent(`${copy.name} Singapore architecture`)
  const { details: yearDetails } = getBuildingYearDetails(building, locale, t)
  const evidence=getPerspectiveEvidence(building.id)
  const { collectionState, collectionError, updateCollectionState } = useBuildingCollection(building, t)
  return (
    <div className="detail-content">
      <header className="detail-intro">
        <h1>{copy.name}</h1>
        <p className="detail-architects"><a href={lookup(building.architects.join(' '))} target="_blank" rel="noreferrer">
          {copy.architectCredit} <ArrowSquareOut size={14} aria-hidden="true"/></a></p>
        <p className="detail-type">{t.types[building.buildingType]}</p>
        {yearDetails.length>0 && <p className="detail-year">{yearDetails.join(' · ')}</p>}
      </header>
      {evidence.length>0 && <section className="detail-traits" aria-label={locale==='ja'?'建築を見る視点':'Perspectives'}>
        {evidence.map(e=><details key={e.id}>
          <summary><PerspectiveGlyph id={e.id}/>{perspectives.find(p=>p.id===e.id)?.[locale]}</summary>
          <p>{e[locale]} <a href={e.source} target="_blank" rel="noreferrer">{locale==='ja'?'出典':'Source'} ↗</a></p>
        </details>)}
      </section>}

      <section className="detail-location" aria-label={t.address}>
        <p>{building.address}</p>
        <small>{t.verificationNote}</small>
      </section>

      <nav className="actions" aria-label={locale === 'ja' ? '建築を調べる' : 'Explore this building'}>
        <a className="map-action" href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`} target="_blank" rel="noreferrer">
          <span>Google Maps</span>
          <NavigationArrow aria-hidden="true" size={20} weight="regular" />
        </a>
        <a href={`https://www.google.com/search?q=${searchQuery}`} target="_blank" rel="noreferrer">
          <span>{t.googleSearch}</span>
          <ArrowSquareOut aria-hidden="true" size={20} weight="regular" />
        </a>
        <a href={`https://www.google.com/search?tbm=isch&q=${searchQuery}`} target="_blank" rel="noreferrer">
          <span>{t.imageSearch}</span>
          <ArrowSquareOut aria-hidden="true" size={20} weight="regular" />
        </a>
      </nav>

      <section className="collection-actions" aria-label={t.collectionActions}>
        <div className="collection-toggle-row">
          <button type="button" className={`collection-toggle ${collectionState.saved ? 'is-active' : ''}`} aria-pressed={collectionState.saved} onClick={() => updateCollectionState({ saved: !collectionState.saved })}>
            <span className="collection-toggle-glyph ui-ring-glyph" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24"><MarkerInk d={flagPath} width={collectionState.saved?0:2}/></svg></span><span>{t.wantToVisit}</span>
          </button>
          <button type="button" className={`collection-toggle ${collectionState.visited ? 'is-active' : ''}`} aria-pressed={collectionState.visited} onClick={() => updateCollectionState({ visited: !collectionState.visited })}>
            <span className="collection-toggle-glyph ui-ring-glyph" aria-hidden="true"><VisitTrace size={20} weight={collectionState.visited ? 'fill' : 'regular'} /></span><span>{t.visited}</span>
          </button>
        </div>
        {collectionError && <p className="collection-error" role="alert">{collectionError}</p>}
      </section>

      <div className="sources">

        <a href={building.officialSource} target="_blank" rel="noreferrer">{t.officialProject} <ArrowSquareOut aria-hidden="true" size={16} weight="regular" /></a>
        {building.pdaAwardSource && <a href={building.pdaAwardSource} target="_blank" rel="noreferrer">{t.pdaSourceLabel} <ArrowSquareOut aria-hidden="true" size={16} weight="regular" /></a>}
        <a href={building.coordinateSource} target="_blank" rel="noreferrer">{t.coordinateSource} <ArrowSquareOut aria-hidden="true" size={16} weight="regular" /></a>
      </div>
    </div>
  )
}

export default App
