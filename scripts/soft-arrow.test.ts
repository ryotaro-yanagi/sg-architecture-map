import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { createSoftArrowSvg, softArrowPath, softArrowViewBox } from '../src/softArrow.ts'

test('Soft Arrow is a single inherited-ink silhouette', () => {
  const svg = createSoftArrowSvg()
  assert.ok(svg.includes(softArrowViewBox))
  assert.ok(svg.includes(softArrowPath))
  assert.equal((svg.match(/<path /g) ?? []).length, 1)
  assert.match(svg, /fill="currentColor"/)
  assert.doesNotMatch(svg, /#[0-9a-f]{3,8}\b|<ellipse|<circle/i)
})
test('location uses the same glyph and keeps the centered screen-aligned coordinate', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8')
  assert.ok(app.includes('element.innerHTML = createSoftArrowSvg()'))
  assert.ok(app.includes('viewBox={softArrowViewBox}'))
  assert.ok(app.includes('d={softArrowPath} fill="currentColor"'))
  assert.ok(app.includes("anchor: 'center', rotationAlignment: 'viewport', pitchAlignment: 'viewport'"))
  assert.ok(!app.includes('mountLocationCharacter'))
  assert.ok(!app.includes('--experience-sun'))
  assert.match(css, /\.soft-arrow-marker\s*\{\s*color: var\(--ink\)/)
  assert.match(css, /\.soft-arrow-marker svg \{ animation: none; \}/)
})
