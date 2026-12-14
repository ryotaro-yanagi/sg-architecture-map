// One gently irregular silhouette; no internal line, category or random rotation.
// Keep the point at the geometric center, rather than the tip of a pin.
export const interactionSketchPath = 'M12.1 4.1C16.6 3.8 20 7.4 20 12.2C20 16.7 16.4 20.2 11.6 19.9C7.2 19.8 4.1 16.4 4.3 11.8C4.4 7.4 7.6 4.5 12.1 4.1Z'
export const interactionStroke = 2.2

export function createInteractionSketchSvg(width: number, height: number, selected: boolean, ink: string, halo: string, pixelRatio = 3): string {
  const size = selected ? 34 : 22
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width * pixelRatio}" height="${height * pixelRatio}" viewBox="0 0 ${width} ${height}"><svg x="${(width-size)/2}" y="${(height-size)/2}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${interactionSketchPath}" stroke="${halo}" stroke-width="${interactionStroke+1.6}"/><path d="${interactionSketchPath}" stroke="${ink}" stroke-width="${interactionStroke}"/></svg></svg>`
}
