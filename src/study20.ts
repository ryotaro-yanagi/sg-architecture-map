import { clamp, delta, wrap } from './sightProjection'
import { discover, range } from './discovery20'
import { openDiscovery } from './liveDiscovery'
import './study20.css'

const focus = document.getElementById('focus')!
const label = focus.querySelector('h1')!
const distance = focus.querySelector('span')!
const left = document.getElementById('west')!
const right = document.getElementById('east')!

function dot(el: HTMLElement, angle?: number) {
  el.hidden = angle == null
  if (angle == null) return
  const half = innerWidth / 2
  const span = clamp(29 * innerWidth / innerHeight, 20, 37)
  const radius = Math.min(1, Math.abs(angle) / span)
  const offset = Math.max(Math.min(65, half * .4), (half - 24) * radius)
  el.style.left = (half + Math.sign(angle) * offset) + 'px'
  el.style.top = (48 - Math.sign(angle) * radius * 12) + '%'
}

openDiscovery(() => {
  let held: string | undefined
  let yaw = 0
  let last = -Infinity
  return {
    sample(angle, now) {
      if (now - last < 24) return
      const amount = 1 - Math.exp(-(now - last) / 80)
      yaw = last === -Infinity ? angle : wrap(yaw + delta(angle, yaw) * amount)
      last = now
    },
    paint(places) {
      const view = discover(places, yaw, held)
      dot(left, view.left?.angle)
      dot(right, view.right?.angle)
      focus.hidden = !view.focus
      if (view.focus) {
        if (held !== view.focus.name) label.textContent = view.focus.name
        const meters = range(view.focus.distance)
        if (meters !== distance.textContent) distance.textContent = meters
      }
      held = view.focus?.name
      return false
    }
  }
})
