// A quiet solid dot at street zoom. Selection adds a separate outline
// around the same dot; no paper-colored halo or opaque backing.
export const interactionSketchPath = 'M12.1 4.1C16.6 3.8 20 7.4 20 12.2C20 16.7 16.4 20.2 11.6 19.9C7.2 19.8 4.1 16.4 4.3 11.8C4.4 7.4 7.6 4.5 12.1 4.1Z'
export const interactionStroke = 2.2
export const interactionDotRadius = 5
export const interactionRingSize = 34

export function createInteractionSketchSvg(width: number, height: number, selected: boolean, ink: string, ringColor: string, pixelRatio = 3): string {
  const ring = selected ? `<svg x="${(width-interactionRingSize)/2}" y="${(height-interactionRingSize)/2}" width="${interactionRingSize}" height="${interactionRingSize}" viewBox="0 0 24 24" fill="none"><path d="${interactionSketchPath}" stroke="${ringColor}" stroke-width="${interactionStroke}" stroke-linecap="round" stroke-linejoin="round"/></svg>` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width * pixelRatio}" height="${height * pixelRatio}" viewBox="0 0 ${width} ${height}"><circle cx="${width/2}" cy="${height/2}" r="${interactionDotRadius}" fill="${ink}" stroke="none"/>${ring}</svg>`
}
