import { openDiscovery } from './liveDiscovery'
import { motion, position } from './findMotion'
import { range } from './discovery20'
import './study21.css'

const markers = document.getElementById('markers')!
const title = document.getElementById('focus')!
const name = title.querySelector('h1')!
const meters = title.querySelector('span')!

export type Frame = ReturnType<ReturnType<typeof motion>['advance']>

export function openFinder(layout: (frame: Frame) => Map<string, number>) {
  openDiscovery(() => {
    const tracker = motion()
    const dots = new Map<string, { el: HTMLElement; x: number; size: number }>()
    markers.replaceChildren()
    title.hidden = true
    let caption: string | undefined
    return {
      sample: tracker.sample,
      paint(places, time) {
        const frame = tracker.advance(places, time)
        const { ranked, held, moving, dt } = frame
        const sizes = layout(frame)
        let animate = moving
        const width = innerWidth
        for (const item of ranked) {
          const x = position(item.angle, width)
          const dot = dots.get(item.name)
          if (dot) {
            // A bearing that wraps behind the viewer must never sweep across the lens.
            if (Math.abs(dot.x - x) > width * .65) dot.size = 0
            dot.x = x
          } else if (sizes.has(item.name)) {
            const el = document.createElement('i')
            markers.append(el)
            dots.set(item.name, { el, x, size: 0 })
          }
        }
        for (const [key, dot] of dots) {
          const target = sizes.get(key) ?? 0
          dot.size += (target - dot.size) * (1 - Math.exp(-dt / 45))
          if (Math.abs(dot.size - target) < .2) dot.size = target
          else animate = true
          if (!dot.size) {
            dot.el.remove()
            dots.delete(key)
            continue
          }
          dot.el.style.transform = 'translate3d(' + dot.x.toFixed(2) + 'px,0,0) scale(' + (dot.size / 26).toFixed(3) + ')'
        }
        const match = ranked.find(p => p.name === held)
        if (caption !== held) {
          title.hidden = !match
          if (match) name.textContent = match.name
          caption = held
        }
        if (match) {
          const text = range(match.distance)
          if (meters.textContent !== text) meters.textContent = text
        }
        return animate
      }
    }
  })
}
