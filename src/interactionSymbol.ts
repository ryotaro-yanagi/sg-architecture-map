import { formStudy, formPath } from './formStudy.ts'

// A quiet solid dot at street zoom. Selection adds a separate outline
// around the same dot; no paper-colored halo or opaque backing.
export const interactionSketchPath = formPath('selection', 'M12.1 4.1C16.6 3.8 20 7.4 20 12.2C20 16.7 16.4 20.2 11.6 19.9C7.2 19.8 4.1 16.4 4.3 11.8C4.4 7.4 7.6 4.5 12.1 4.1Z')
// Shared ink material, normalized to a 24-unit glyph. Larger outlines use
// the same material with an optical weight multiplier, not another style.
export const graphicInk = {
  viewBox: 24,
  weight: formStudy?.ink.weight ?? 1.8,
  selectionWeight: formStudy?.ink.selectionWeight ?? 2.2,
  texture: { frequency: formStudy?.ink.frequency ?? .55, octaves: 2, seed: 45, displacement: formStudy?.ink.displacement ?? .68 },
} as const
export const interactionStroke = graphicInk.selectionWeight

// Trusted static SVG definitions. Scale converts the same material to a
// different coordinate space; at tiny map-dot sizes texture is omitted.
export function inkTextureMarkup(id: string, scale = 1): string {
  const { frequency, octaves, seed, displacement } = graphicInk.texture
  return `<filter id="${id}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="${-4 * scale}" y="${-4 * scale}" width="${32 * scale}" height="${32 * scale}" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${frequency / scale}" numOctaves="${octaves}" seed="${seed}" result="grain"/><feDisplacementMap in="SourceGraphic" in2="grain" scale="${displacement * scale}" xChannelSelector="R" yChannelSelector="G"/></filter>`
}

export const interactionDotRadius = 5
export const interactionRingSize = 34

export function createInteractionSketchSvg(width: number, height: number, selected: boolean, ink: string, ringColor: string, pixelRatio = 3): string {
  const ring = selected ? `<svg x="${(width-interactionRingSize)/2}" y="${(height-interactionRingSize)/2}" width="${interactionRingSize}" height="${interactionRingSize}" viewBox="0 0 24 24" fill="none"><defs>${inkTextureMarkup('selection-ink')}</defs><path filter="url(#selection-ink)" d="${interactionSketchPath}" stroke="${ringColor}" stroke-width="${interactionStroke}" stroke-linecap="round" stroke-linejoin="round"/></svg>` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width * pixelRatio}" height="${height * pixelRatio}" viewBox="0 0 ${width} ${height}"><circle cx="${width/2}" cy="${height/2}" r="${interactionDotRadius}" fill="${ink}" stroke="none"/>${ring}</svg>`
}
