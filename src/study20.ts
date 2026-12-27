import data from './data/buildings.json'
import { getBuildingCopy } from './i18n'
import { clamp, delta, wrap } from './sightProjection'
import type { Point } from './sightProjection'
import { around, discover, heading, range } from './discovery20'
import './study20.css'

const locale = new URLSearchParams(location.search).get('lang') === 'ja' ? 'ja' : 'en'
document.documentElement.lang = locale
const t = (en: string, ja: string) => locale === 'ja' ? ja : en
const sites = data.buildings.map(b => ({
  coordinates: b.coordinates as Point,
  name: getBuildingCopy(locale, b.id, b.name).name,
}))

const video = document.querySelector('video')!
const sight = document.getElementById('sight')!
const focus = document.getElementById('focus')!
const label = focus.querySelector('h1')!
const distance = focus.querySelector('span')!
const left = document.getElementById('west')!
const right = document.getElementById('east')!
const notice = document.getElementById('notice')!
const message = notice.querySelector('p')!
const button = notice.querySelector('button')!

function tell(text: string, action?: () => void, title = t('Retry', 'もう一度試す')) {
  sight.hidden = true
  notice.hidden = false
  message.textContent = text
  button.hidden = !action
  button.textContent = title
  button.onclick = action ?? null
}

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

type PermissionAPI = { requestPermission?: (absolute?: boolean) => Promise<PermissionState> }
let endSession = () => {}
async function start() {
  endSession()
  if (document.hidden) return
  let closed = false
  let stream: MediaStream | undefined
  let watch: number | undefined
  let timer: number | undefined
  let yaw: number | undefined
  let held: string | undefined
  let places: ReturnType<typeof around> | undefined
  let last = -Infinity
  let frame = 0
  const sensor = window.DeviceOrientationEvent as PermissionAPI | undefined

  function stop() {
    if (closed) return
    closed = true
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    window.removeEventListener('deviceorientation', orient)
    window.removeEventListener('deviceorientationabsolute', orient as EventListener)
    if (watch != null) navigator.geolocation.clearWatch(watch)
    stream?.getTracks().forEach(track => track.stop())
    video.srcObject = null
    sight.hidden = true
    notice.hidden = true
  }
  endSession = stop
  function fail(reason: string) {
    if (closed) return
    stop()
    tell(reason, start)
  }

  function draw() {
    frame = 0
    if (closed || !places || yaw == null) return
    notice.hidden = true
    sight.hidden = false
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
  }

  function orient(e: DeviceOrientationEvent) {
    if (closed) return
    const angle = heading(e, window.screen.orientation?.angle ?? window.orientation ?? 0)
    const now = performance.now()
    if (!Number.isFinite(angle) || now - last < 24) return
    clearTimeout(timer)
    const amount = 1 - Math.exp(-(now - last) / 80)
    yaw = yaw == null ? angle : wrap(yaw + delta(angle, yaw) * amount)
    last = now
    if (places && !frame) frame = requestAnimationFrame(draw)
  }

  function waitForHeading() {
    if (closed || yaw != null) return
    tell(t('Slowly turn your phone.', 'スマホをゆっくり左右に向けてください'))
    timer = window.setTimeout(() => {
      if (!closed && yaw == null) tell(t('No compass reading. Use a phone with a compass.', '方位を取得できません。\nコンパスのあるスマホで開いてください。'), start)
    }, 6500)
  }

  async function allowCompass() {
    if (closed || !sensor?.requestPermission) return
    button.hidden = true
    try {
      const result = await sensor.requestPermission(true)
      if (closed || yaw != null) return
      if (result === 'granted') {
        // Some browsers ignore subscriptions made before the first grant.
        window.removeEventListener('deviceorientation', orient)
        window.addEventListener('deviceorientation', orient)
        waitForHeading()
        return
      }
    } catch { /* Offer a second gesture if the prompt was interrupted. */ }
    if (!closed && yaw == null) tell(t('Allow motion and orientation in your browser.', 'ブラウザで動きと方位へのアクセスを許可してください。'), allowCompass)
  }

  function locate() {
    if (!navigator.geolocation) {
      fail(t('Location is unavailable on this device.', 'この端末では現在地を取得できません。'))
      return
    }
    tell(t('Finding your location…', '現在地を確認中…'))
    watch = navigator.geolocation.watchPosition(({ coords }) => {
      if (closed) return
      const first = !places
      places = around([coords.longitude, coords.latitude], sites)
      if (yaw != null) { if (!frame) frame = requestAnimationFrame(draw); return }
      if (!first) return
      if (sensor?.requestPermission) {
        tell(t('Turn your phone to discover architecture.', 'スマホの向きに合わせて建築を表示します。'),
          allowCompass, t('Allow orientation', '方位の利用を許可'))
      } else waitForHeading()
    }, error => {
      if (closed || (places && error.code !== 1)) return
      fail(error.code === 1
        ? t('Allow location for this site in your browser.', 'ブラウザで現在地の利用を許可してください。')
        : t('Location unavailable. Try again outdoors.', '現在地を取得できません。屋外でお試しください。'))
    }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 })
  }

  tell(t('Opening camera…', 'カメラを起動中…'))
  try {
    if (!navigator.mediaDevices?.getUserMedia) {
      fail(t('Open this page in Safari or Chrome on your phone.', 'スマホのSafariまたはChromeで開いてください。'))
      return
    }
    const feed = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1440 } },
      audio: false,
    })
    if (closed) { feed.getTracks().forEach(track => track.stop()); return }
    stream = feed
    video.srcObject = stream
    stream.getVideoTracks()[0]?.addEventListener('ended', () => fail(t('Camera interrupted.', 'カメラが停止しました。')))
    await video.play()
  } catch (error) {
    const code = (error as DOMException)?.name
    fail(code === 'NotAllowedError'
      ? t('Allow camera access in your browser.', 'ブラウザでカメラの利用を許可してください。')
      : t('Camera unavailable. Open this page on your phone.', 'カメラを起動できません。\nスマホのブラウザで開いてください。'))
    return
  }
  if (closed) return
  window.addEventListener('deviceorientation', orient)
  window.addEventListener('deviceorientationabsolute', orient as EventListener)
  locate()
}

document.addEventListener('visibilitychange', () => document.hidden ? endSession() : void start())
window.addEventListener('pagehide', () => endSession())
window.addEventListener('pageshow', e => { if (e.persisted) void start() })
void start()
