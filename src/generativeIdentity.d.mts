export type Model = 'Original' | 'Impulse' | 'Field' | 'Revisit'
export const models: readonly Model[]
export function logo(seed?: number, freedom?: number, rounds?: number, model?: Model, mix?: number): [number, number][]
export function pathData(points: [number, number][]): string
