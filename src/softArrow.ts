// Shared silhouette for the Locate control and the map location marker.
// Fixed gesture, not measured heading. Always inherit the current theme Ink.
export const softArrowViewBox = '10 10 80 80'
export const softArrowPath = 'M23 57Q18 49 27 44L65 25Q77 18 76 32L69 72Q67 83 58 76L47 62Z'
export function createSoftArrowSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${softArrowViewBox}" aria-hidden="true" focusable="false"><path d="${softArrowPath}" fill="currentColor"/></svg>`
}
