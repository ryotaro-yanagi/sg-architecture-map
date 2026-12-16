import { useId } from 'react'
import type { SVGProps, ReactNode } from 'react'
import { graphicInk, inkTextureMarkup } from './interactionSymbol'
import type { MapCategory } from './buildingCategories'

type DrawnProps = SVGProps<SVGSVGElement> & { size?: number | string; weight?: 'regular' | 'fill' }
const paths = {
  "MagnifyingGlass": "M15.3 15.6C19.4 11.3 16.1 4.2 10.1 4.3C4.3 4.4 2.3 10.3 5.1 14.2C7.7 18 12.5 18.1 15.3 15.6L20.2 20.5",
  "Sneaker": "M3 15.5L4.1 8.2L8.6 10.5L11.4 7.8L15.4 12.5Q17.2 14.1 20.6 14.6Q22 15.2 21 19L3.2 18.8Z M3.5 16.6L21 16.9 M11 10.7L13 9.7 M13 13L15 12",
  "Notebook": "M6 3.8Q13 3.2 19 4L19.4 20.1L6 20.4Q4.2 20.3 4.2 18.4L4.4 5.7Q4.4 4.3 6 3.8Z M8 4V20 M11 9L16 8.9 M11 13L16 13.1",
  "Sun": "M16.1 12Q16.4 16.4 11.9 16.5Q7.4 16.5 7.5 11.8Q7.6 7.4 12.1 7.5Q16.5 7.6 16.1 12Z M12 2V4.8 M12 19.2L12.2 22 M2 12L4.8 11.9 M19.2 12L22 12.2 M5 5L7 7 M17 17L19 19 M5 19L7 17 M17 7L19 5",
  "Moon": "M14.2 3.3C7.1 2.1 3.2 7.4 4.1 13.3C4.9 19.6 12.3 23 18.5 17.7C10.7 18.4 7.6 9.7 14.2 3.3Z",
  "Cloud": "M5.8 18Q2.1 17.5 3 13.7Q3.6 10.4 7.4 10.3Q8.1 4.6 13.1 5.5Q17.4 5.8 18.1 10.7Q22 10.6 21 15.2Q20.5 18.2 17.1 18Z",
  "CloudRain": "M5.7 14.7Q2.4 14.4 3 11Q3.5 8.3 7.2 8.4Q8 3.5 12.7 4.2Q16.7 4.4 17.6 8.5Q21.8 8.5 21 12.2Q20.4 15 17.1 14.8Z M7 17.5L6 20.5 M12 17.7L11 21 M17 17.5L16 20.6",
  "CloudSun": "M3.3 10.1Q2.8 6.3 6.8 5.8Q10.2 5.7 11.4 8.7 M6.8 2.2V3.5 M2 5L3.4 6 M11.4 4.5L10.3 5.8 M7.8 19Q3.8 18.7 5 15Q5.8 12.5 9 12.6Q10.2 8.3 14.4 9Q17.6 9.4 18.3 13Q22 12.7 21 16.8Q20.2 19 17.2 19Z",
  "Lightning": "M13.8 2.5L5 13.2L11.4 13L10.3 21.5L19 10.3L12.8 10.5Z",
  "Gear": "M9 4.2Q9 2.6 12 2.7Q15 2.7 15 4.3L15.3 6Q17 6.5 18 7.7L19.6 7.2Q21 6.7 22 9.3Q23 11.8 21.4 12.5L20 13.2Q19.8 15 18.9 16.4L19.5 18Q20.1 19.5 17.5 20.7Q15.3 22 14.3 20.6L13.3 19.4Q11.5 19.8 10 19.3L8.8 20.5Q7.6 21.6 5.5 19.8Q3.5 18.2 4.3 16.8L5.1 15.5Q4.2 14 4.2 12.6L2.8 11.8Q1.4 11 2.5 8.5Q3.6 6 5.1 6.7L6.7 7.2Q7.7 6.2 9 5.7Z M15.2 12Q15.2 15.3 12 15.3Q8.7 15.3 8.7 12Q8.7 8.7 12 8.7Q15.2 8.7 15.2 12Z",
  "ArrowLeft": "M20 12.1L4 11.8L10.5 5 M4 11.8L10.6 19",
  "ArrowRight": "M4 11.9L20 12.2L13.5 5 M20 12.2L13.4 19",
  "X": "M5.5 5L18.2 18.7 M18.5 5.5L5.2 18.3",
  "Info": "M20.6 12Q20.6 20.7 12 20.7Q3.2 20.6 3.4 11.9Q3.4 3.3 12.1 3.4Q20.8 3.4 20.6 12Z M12 11V16.7 M12 7.4V7.6",
  "NavigationArrow": "M4 11L20.4 3.6L13.1 20.5L10.9 13.2Z",
  "CheckCircle": "M20.5 12Q20.7 20.7 11.9 20.7Q3.2 20.5 3.5 11.9Q3.5 3.4 12 3.3Q20.5 3.4 20.5 12Z M7.8 12L10.5 15.1L16.5 8.9",
  "ArrowSquareOut": "M13 4L20 4L20.1 11 M20 4L10 14 M9.5 5L4.4 5.1L4.1 19.8L19 20L19 14",
  "DownloadSimple": "M12 3.2L12.1 15.4M7 10.5L12.1 15.4L17 10.4M4 15.6V20L20 20.1V15.7",
  "ShareNetwork": "M8 11L16 6.3 M8 13L16 17.7 M8.5 12A3 3 0 1 1 2.5 12A3 3 0 1 1 8.5 12Z M21 5A3 3 0 1 1 15 5A3 3 0 1 1 21 5Z M21 19A3 3 0 1 1 15 19A3 3 0 1 1 21 19Z"
} as const


/** Unified icon family v01 — E06 / T04 / V04 / Soft Arrow.
 * One 24-unit geometry space. Closed shapes are filled, open/outline
 * shapes are stroked. All use currentColor and the same rounded ink.
 * No backgrounds, halos, independent palette or continuous animation.
 */
export const graphicInkWeight = graphicInk.weight
export const softArrowPath = 'M3.2 10.8Q1.2 9.6 4.2 8.2L20.2 2.2Q23.2 1.1 22 4.2L16.1 20.2Q15 23.2 13.5 20.3L10.8 13.6Z'
type InkShape = { d: string; mode: 'stroke' | 'fill'; transform?: string }
const sole = 'M-2.5-4C-2.8-7 3-7 2.8-3.9L1.5.9Q3.4 5.5 0 5.7Q-3.4 5.7-1.8 1.5Z'
export const graphicGlyphs = {
  eyes: [
    { d: 'M3.2 13.2C2.5 8.5 4.4 5.3 7.5 5.1C10.1 4.9 11.1 8 11.5 11.8C12 16.3 10.3 19 7.3 19.1C4.3 19.2 3.7 16.5 3.2 13.2Z', mode: 'stroke' },
    { d: 'M13.5 12.2C12.8 7.5 14.4 4.5 17.5 4.3C20.3 4 21.6 7.1 22 10.8C22.5 15.3 20.8 18.1 17.8 18.1C14.8 18.2 14 15.5 13.5 12.2Z', mode: 'stroke' },
    { d: 'M10.1 10.3A1.65 1.65 0 1 1 6.8 10.3A1.65 1.65 0 1 1 10.1 10.3Z M20.5 9.4A1.65 1.65 0 1 1 17.2 9.4A1.65 1.65 0 1 1 20.5 9.4Z', mode: 'fill' },
  ],
  trace: [
    { d: sole, mode: 'fill', transform: 'translate(7.4 16.1) rotate(-15)' },
    { d: sole, mode: 'fill', transform: 'translate(16.2 8.1) rotate(12)' },
  ],
  voices: [
    { d: 'M2.2 7.5Q2 3.8 6.1 3.8H13.8Q17.7 3.8 17.7 7.5Q17.7 11 13.8 11H6Q2.2 11 2.2 7.5Z', mode: 'fill' },
    { d: 'M9.2 17Q9.2 14.4 12.2 14.4H18.5Q21.5 14.4 21.5 17Q21.5 19.8 18.5 19.8H12.2Q9.2 19.8 9.2 17Z', mode: 'fill' },
  ],
  location: [{ d: softArrowPath, mode: 'fill' }],
} satisfies Record<string, InkShape[]>

/** One material for both old symbols and new silhouettes. The filter is
 * static and local to each SVG; it never changes a glyph's geometry. */
export function InkSvg({ children, inkScale = 1, texture = true, className, ...props }: SVGProps<SVGSVGElement> & { children: ReactNode; inkScale?: number; texture?: boolean }) {
  const id = 'ink-' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  return <svg viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round" className={['graphic-glyph', className].filter(Boolean).join(' ')} {...props}>
    {texture && <defs dangerouslySetInnerHTML={{ __html: inkTextureMarkup(id, inkScale) }}/>}
    <g filter={texture ? `url(#${id})` : undefined}>{children}</g>
  </svg>
}
export function InkPath({ d, ...props }: DrawnProps & { d?: string }) {
  const { size = 24, weight: _weight, ...svgProps } = props
  return <InkSvg width={size} height={size} {...svgProps}><path d={d} stroke="currentColor" strokeWidth={graphicInkWeight}/></InkSvg>
}

export type GraphicGlyphName = keyof typeof graphicGlyphs
export function GraphicGlyph({ glyph, size = 24, weight: _weight, className, ...props }: DrawnProps & { glyph: GraphicGlyphName }) {
  return <InkSvg width={size} height={size} className={className} {...props}>
    {graphicGlyphs[glyph].map((shape, index) => {
      const ink: InkShape = shape
      return <path key={index} d={ink.d} transform={ink.transform} fill={ink.mode === 'fill' ? 'currentColor' : 'none'} stroke={ink.mode === 'stroke' ? 'currentColor' : 'none'} strokeWidth={ink.mode === 'stroke' ? graphicInkWeight : undefined}/>
    })}
  </InkSvg>
}
export const ExploreEyes = (props: DrawnProps) => <GraphicGlyph glyph="eyes" {...props}/>
export const VisitTrace = (props: DrawnProps) => <GraphicGlyph glyph="trace" {...props}/>
export const Voices = (props: DrawnProps) => <GraphicGlyph glyph="voices" {...props}/>
export const SoftArrow = (props: DrawnProps) => <GraphicGlyph glyph="location" {...props}/>
/** MapLibre DOM marker and React locate control share the exact path. */
export const createSoftArrowSvg = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><defs>${inkTextureMarkup('location-ink')}</defs><path d="${softArrowPath}" fill="currentColor" stroke="none" filter="url(#location-ink)"/></svg>`

function makeIcon(name: keyof typeof paths) {
  return function DrawnIcon({ size = 24, weight = 'regular', ...props }: DrawnProps) {
    const active = weight === 'fill'
    return <InkSvg width={size} height={size} stroke="currentColor" strokeWidth={graphicInkWeight} {...props}>
      {active && name === 'CheckCircle' ? <><circle cx="12" cy="12" r="9" fill="currentColor" stroke="none"/><path d="M7.8 12L10.5 15.1L16.5 8.9" stroke="var(--drawn-icon-cutout, var(--paper))"/></> : <path d={paths[name]} fill={active && name === 'NavigationArrow' ? 'currentColor' : 'none'} strokeWidth={active && name === 'Sneaker' ? 2.7 : graphicInkWeight}/>}
    </InkSvg>
  }
}
export const MagnifyingGlass = makeIcon('MagnifyingGlass')
export const Sneaker = makeIcon('Sneaker')
export const Notebook = makeIcon('Notebook')
export const Sun = makeIcon('Sun')
export const Moon = makeIcon('Moon')
export const Cloud = makeIcon('Cloud')
export const CloudRain = makeIcon('CloudRain')
export const CloudSun = makeIcon('CloudSun')
export const Lightning = makeIcon('Lightning')
export const Gear = makeIcon('Gear')
export const ArrowLeft = makeIcon('ArrowLeft')
export const ArrowRight = makeIcon('ArrowRight')
export const X = makeIcon('X')
export const Info = makeIcon('Info')
export const NavigationArrow = makeIcon('NavigationArrow')
export const CheckCircle = makeIcon('CheckCircle')
export const ArrowSquareOut = makeIcon('ArrowSquareOut')
export const DownloadSimple = makeIcon('DownloadSimple')
export const ShareNetwork = makeIcon('ShareNetwork')

export const drawnCategoryPaths: Record<MapCategory, string> = {
  "culture_civic": "M3 9L12 4L21 9Z M4 20L20 20 M6 11V17 M12 11L12.2 17 M18 11V17",
  "mixed_use": "M3.5 20V4L12 4.2V20 M12 9L20.5 9.2V20Z M7 8H8 M7 12H8 M7 16H8 M16 13H17 M16 16H17",
  "commercial": "M3 8L21 8.2V20L3.2 19.8Z M8 8V4.5L16 4.4V8 M3 12.5L21 12.6 M10 12.5V15H14V12.5",
  "education": "M2.5 9L12 4.2L21.5 9L12 14Z M6.5 11.2V17Q12 21 17.5 17V11.2 M21 9V16",
  "hospitality": "M3 5V20 M3 15L21 15.2V20 M3 18H21 M9 15V10Q16 9.4 21 11V15 M5.5 10.5H6.5",
  "residential": "M4 20V10L12 3.7L20 10V20Z M9 20V13L15 13.2V20"
}
export const drawnGenericBuildingPath = 'M5 20V4L16 4.2V20Z M16 9H20V20H16 M9 8H12 M9 12H12 M9 16H12'
