import { useState } from 'react'
import { logo, models, pathData } from './generativeIdentity.mjs'

export default function GenerativeLoading({ active }: { active: boolean }) {
  const [drawing] = useState(() => {
    const seed = Math.floor(Math.random() * 2147483647)
    const model = models[Math.floor(Math.random() * models.length)]
    const points = logo(seed, 52, 2, model, .65)
    const d = pathData(points)
    // Include all generated points without clipping. Keep nominal aspect ratio.
    const xs = points.map(([x]) => 20 + x * 200)
    const ys = points.map(([, y]) => 20 + y * 100)
    const left = Math.min(0, ...xs) - 5
    const top = Math.min(0, ...ys) - 5
    const right = Math.max(240, ...xs) + 5
    const bottom = Math.max(140, ...ys) + 5
    return { d, viewBox: [left, top, right-left, bottom-top].join(' ') }
  })
  return (
    <svg className="generative-loading-mark" viewBox={drawing.viewBox} aria-hidden="true" focusable="false">
      <path className={active ? 'generative-loading-path is-drawing' : 'generative-loading-path'} d={drawing.d} pathLength={100} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
