// Study D: one open, hand-drawn gesture; no category or random rotation.
// Keep the point at the geometric center, rather than the tip of a pin.
export const interactionSketchPath = 'M5.1 12.5C3.2 6.2 12.1 3.3 17.1 6.4C23.5 10.4 17.5 20.7 11.1 18.7C4.8 17.3 5.4 9.1 12.6 8.6C18.1 8.2 19.5 15.8 14.1 19.5'
export const interactionStroke = 2.2
export const interactionInk = { day: '#454545', night: '#D5D5D5' } as const

export function createInteractionSketchSvg(width: number, height: number, selected: boolean, ink: string, halo: string, pixelRatio = 3): string {
  const size = selected ? 37 : 23
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width * pixelRatio}" height="${height * pixelRatio}" viewBox="0 0 ${width} ${height}"><svg x="${(width-size)/2}" y="${(height-size)/2}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${interactionSketchPath}" stroke="${halo}" stroke-width="${interactionStroke+1.6}"/><path d="${interactionSketchPath}" stroke="${ink}" stroke-width="${interactionStroke}"/></svg></svg>`
}
