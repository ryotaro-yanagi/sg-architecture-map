import { useId } from 'react'
import { instrumentShapes } from './instrumentShapes'
import type { SVGProps, ReactNode } from 'react'
import { graphicInk, inkTextureMarkup } from './interactionSymbol'
import type { MapCategory } from './buildingCategories'

type DrawnProps = SVGProps<SVGSVGElement> & { size?: number | string; weight?: 'regular' | 'fill' }
const paths = {
  "MagnifyingGlass": "M15.5 15.1C12.5 18.4 6.1 18 4.2 12.7C2.5 8.2 5.7 3.8 10.4 4.2C15.5 4.3 18 9.7 15.5 15.1L20.5 20.1",
  "Sneaker": "M3 15.5L4.1 8.2L8.6 10.5L11.4 7.8L15.4 12.5Q17.2 14.1 20.6 14.6Q22 15.2 21 19L3.2 18.8Z M3.5 16.6L21 16.9 M11 10.7L13 9.7 M13 13L15 12",
  "Notebook": "M6 3.8Q13 3.2 19 4L19.4 20.1L6 20.4Q4.2 20.3 4.2 18.4L4.4 5.7Q4.4 4.3 6 3.8Z M8 4V20 M11 9L16 8.9 M11 13L16 13.1",
  "Sun": "M16.2 12.2C16.2 14.8 14.3 16.3 11.8 16.2C9.1 16.1 7.4 14.2 7.7 11.7C7.7 9.3 9.6 7.6 12.2 7.8C14.7 7.8 16.3 9.6 16.2 12.2Z M12.2 2.7L12 5 M20.2 6.5L18.1 8 M20.8 17.3L18.4 15.9 M11.7 21.3L11.8 18.8 M3.6 17.7L5.7 16.1 M3.4 6.8L5.7 8.3",
  "Moon": "M15.3 3.6C9.6 2.5 4.8 6 4.5 11.9C4.3 17.3 8.7 20.9 13.6 20.2C16.3 19.9 18.2 18.7 19.7 16.5C12 17.4 8.9 8.8 15.3 3.6Z",
  "Cloud": "M5.6 17.9C1.7 17.3 2.4 10.6 6.7 10.7C7.9 4.4 15.8 4.9 17.7 10.5C22.6 10.6 22.2 17.5 17.4 17.8Q11.6 18.1 5.6 17.9Z",
  "CloudRain": "M5.8 14.8C2.1 14.4 2.5 8.7 6.7 8.7C8.2 3.6 15.8 3.6 17.5 8.6C22.2 8.8 22.2 14.4 17.5 14.8Q11.3 15 5.8 14.8Z M9.1 17.7Q8.5 19.2 7.4 21 M15.8 17.6L14.1 20.8",
  "CloudSun": "M4.7 9.5C3.6 5.7 8.7 3.8 10.6 7 M6.1 2.4L6.5 4 M1.8 5.9L3.8 6.6 M11.2 3.3L10.3 4.8 M7 18.8C3.4 18.6 3.4 13 7.3 12.3C9.5 7.3 16 7.5 17.6 12.3C22.6 12.6 22 18.5 17.8 18.7Q12.4 19 7 18.8Z",
  "Lightning": "M14.1 3.2L5.2 13.1L11.8 12.9L10 21L19.1 10.5L12.6 10.6Z",
  "Gear": "M3.7 7.8Q6.4 7.6 8.6 7.8 M13.2 7.8Q17.2 8 20.2 7.8 M8.6 7.8C8.5 4.8 13.4 4.9 13.2 7.8C13.3 10.8 8.7 10.9 8.6 7.8Z M3.8 16.3Q8.3 16.1 13 16.4 M17.5 16.3L20.1 16.3 M13 16.4C13 13.3 17.6 13.5 17.5 16.3C17.5 19.2 13 19.4 13 16.4Z",
  "ArrowLeft": "M20 12.1L4 11.8L10.5 5 M4 11.8L10.6 19",
  "ArrowRight": "M4 11.9L20 12.2L13.5 5 M20 12.2L13.4 19",
  "X": "M5.5 5L18.2 18.7 M18.5 5.5L5.2 18.3",
  "Info": "M20.6 12Q20.6 20.7 12 20.7Q3.2 20.6 3.4 11.9Q3.4 3.3 12.1 3.4Q20.8 3.4 20.6 12Z M12 11V16.7 M12 7.4V7.6",
  "NavigationArrow": "M4.1 10.8Q11.7 7.3 20 4.1Q20.8 3.8 20.4 4.9L14.3 20.1Q13.9 20.8 13.4 19.7L10.5 13.6Z",
  "CheckCircle": "M20.5 12Q20.7 20.7 11.9 20.7Q3.2 20.5 3.5 11.9Q3.5 3.4 12 3.3Q20.5 3.4 20.5 12Z M7.8 12L10.5 15.1L16.5 8.9",
  "ArrowSquareOut": "M13 4L20 4L20.1 11 M20 4L10 14 M9.5 5L4.4 5.1L4.1 19.8L19 20L19 14",
  "DownloadSimple": "M12 3.2L12.1 15.4M7 10.5L12.1 15.4L17 10.4M4 15.6V20L20 20.1V15.7",
  "ShareNetwork": "M8 11L16 6.3 M8 13L16 17.7 M8.5 12A3 3 0 1 1 2.5 12A3 3 0 1 1 8.5 12Z M21 5A3 3 0 1 1 15 5A3 3 0 1 1 21 5Z M21 19A3 3 0 1 1 15 19A3 3 0 1 1 21 19Z"
} as const


/** v07: primary tools are solid drawn shapes.
 * Geometry carries the slight hand variation.
 * At ordinary map-dot sizes texture is omitted, as before.
 */
export const graphicInkWeight = graphicInk.weight
export const softArrowPath = instrumentShapes.direction
type InkShape = { d: string; mode: 'stroke' | 'fill'; transform?: string }
export const graphicGlyphs = {
  saved: [{ d: instrumentShapes.eyeOutline, mode:'fill', transform:'scale(.75)' }, { d: instrumentShapes.pupils, mode:'fill', transform:'scale(.75)' }],
  trace: [{ d: instrumentShapes.foot, mode:'fill', transform:'scale(.75) rotate(-13 16 16)' }],
  voices: [{ d: instrumentShapes.pen, mode:'fill', transform:'scale(.75)' }],
  location: [{ d: softArrowPath, mode:'fill', transform:'scale(.75)' }],
  north: [{ d: 'M12.2 4.2Q12 12 12.1 20.1 M7.4 9.1L12.2 4.2L16.8 9.1', mode:'stroke' }],
  list: [{ d: 'M4.4 6.5Q12 6.3 19.6 6.5 M4.5 12.1Q10.9 11.8 19.3 12 M4.3 17.6Q9.9 17.8 15.6 17.5', mode:'stroke' }],
  plus: [{ d: 'M4.8 12Q12.1 12.3 19.2 12 M12.2 4.8Q11.9 12 12.1 19.1', mode:'stroke' }],
  trash: [{ d: 'M5.1 7.4L19.1 7.3 M8.4 7.2L8.6 4.5L15.5 4.6L15.7 7.3 M7.1 8.5L8 19.5Q12.2 20 16.1 19.5L17 8.7', mode:'stroke' }],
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
      return <path key={index} d={ink.d} transform={ink.transform} fillRule="evenodd" fill={ink.mode === 'fill' ? 'currentColor' : 'none'} stroke={ink.mode === 'stroke' ? 'currentColor' : 'none'} strokeWidth={ink.mode === 'stroke' ? graphicInkWeight : undefined}/>
    })}
  </InkSvg>
}
export const ExploreEyes = (props: DrawnProps) => <GraphicGlyph glyph="saved" {...props}/>
export const VisitTrace = (props: DrawnProps) => <GraphicGlyph glyph="trace" {...props}/>
export const Voices = (props: DrawnProps) => <GraphicGlyph glyph="voices" {...props}/>
export const SoftArrow = (props: DrawnProps) => <GraphicGlyph glyph="location" {...props}/>
export const NorthMark = (props: DrawnProps) => <GraphicGlyph glyph="north" {...props}/>
export const ListMark = (props: DrawnProps) => <GraphicGlyph glyph="list" {...props}/>
export const PlusMark = (props: DrawnProps) => <GraphicGlyph glyph="plus" {...props}/>
export const TrashMark = (props: DrawnProps) => <GraphicGlyph glyph="trash" {...props}/>
/** MapLibre DOM marker and React locate control share the exact path. */
export const createSoftArrowSvg = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" aria-hidden="true"><defs>${inkTextureMarkup('location-ink', 32/24)}</defs><path d="${softArrowPath}" fill="currentColor" stroke="none" filter="url(#location-ink)"/></svg>`

function makeIcon(name: keyof typeof paths) {
  return function DrawnIcon({ size = 24, weight = 'regular', ...props }: DrawnProps) {
    const active = weight === 'fill'
    return <InkSvg width={size} height={size} stroke="currentColor" strokeWidth={graphicInkWeight} {...props}>
      {active && name === 'CheckCircle' ? <><circle cx="12" cy="12" r="9" fill="currentColor" stroke="none"/><path d="M7.8 12L10.5 15.1L16.5 8.9" stroke="var(--drawn-icon-cutout, var(--paper))"/></> : <path d={paths[name]} fill="none" strokeWidth={active && name === 'Sneaker' ? 2.7 : graphicInkWeight}/>}
    </InkSvg>
  }
}
export const MagnifyingGlass = ({size=24,weight:_weight,...props}:DrawnProps) => <InkSvg viewBox="0 0 32 32" width={size} height={size} inkScale={32/24} {...props}><path fillRule="evenodd" fill="currentColor" stroke="none" d={instrumentShapes.lens}/></InkSvg>
export const Sneaker = makeIcon('Sneaker')
export const Notebook = makeIcon('Notebook')
export const Sun = makeIcon('Sun')
export const Moon = makeIcon('Moon')
export const Cloud = makeIcon('Cloud')
export const CloudRain = makeIcon('CloudRain')
export const CloudSun = makeIcon('CloudSun')
export const Lightning = makeIcon('Lightning')
export const Gear = ({size=24,weight:_weight,...props}:DrawnProps) => <InkSvg viewBox="0 0 32 32" width={size} height={size} inkScale={32/24} {...props}><path fillRule="evenodd" fill="currentColor" stroke="none" d={instrumentShapes.gear}/></InkSvg>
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
