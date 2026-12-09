import { useEffect, useRef, useState } from 'react'
import { createLoadingTrail, logo, pathData } from './generativeIdentity.mjs'

export default function GenerativeLoading({ active }: { active: boolean }) {
  const [seed] = useState(() => Math.floor(Math.random() * 2147483647))
  const [staticPath] = useState(() => pathData(logo(seed, 52, 2)))
  const path = useRef<SVGPathElement>(null)
  useEffect(() => {
    const node = path.current
    if (!node) return
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let previous = 0
    let carry = 0
    const trail = createLoadingTrail(seed)
    const render = () => node.setAttribute('d', pathData(trail.points()))
    const tick = (now: number) => {
      if (previous) {
        carry += Math.min(now - previous, 50) * .48
        const steps = Math.floor(carry)
        carry -= steps
        trail.advance(steps)
      }
      previous = now
      render()
      frame = window.requestAnimationFrame(tick)
    }
    const sync = () => {
      window.cancelAnimationFrame(frame)
      previous = 0
      carry = 0
      if (!active || media.matches) {
        node.setAttribute('d', staticPath)
        return
      }
      render()
      frame = window.requestAnimationFrame(tick)
    }
    sync()
    media.addEventListener('change', sync)
    return () => {
      window.cancelAnimationFrame(frame)
      media.removeEventListener('change', sync)
    }
  }, [active, seed, staticPath])
  return (
    <svg className="generative-loading-mark" viewBox="-25 -15 290 170" aria-hidden="true" focusable="false">
      <path ref={path} d={staticPath} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
