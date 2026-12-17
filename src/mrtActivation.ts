// The architecture map opens without transit overlays. Explicit preview links
// may still request the station layer for comparison.
export const isMrtNetworkEnabled = (search: string): boolean =>
  new URLSearchParams(search).get('mrtNetwork') === '1'
