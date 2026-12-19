export type Model = 'Original' | 'Impulse' | 'Field' | 'Revisit'
export const models: readonly Model[]
export function logo(seed?: number, freedom?: number, rounds?: number, model?: Model, mix?: number): [number, number][]
export function pathData(points: [number, number][]): string

export function createLoadingTrail(seed?: number): { advance(count: number): void; points(): [number, number][] }

export function drawingTime(seconds: number): number
