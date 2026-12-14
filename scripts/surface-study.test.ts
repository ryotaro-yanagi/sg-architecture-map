import assert from 'node:assert/strict'
import test from 'node:test'
import { cloneColorTokens, contrastRatio, createMonochromeColorTokens, createSurfaceStudyColorTokens, defaultColorTokens } from '../src/colorTokens.ts'

test('surface study changes only five geographic token values', () => {
  const defaults = cloneColorTokens()
  const mono = createMonochromeColorTokens()
  const surface = createSurfaceStudyColorTokens()
  for (const name of ['day', 'night'] as const) {
    const current = surface[name]
    const before = mono[name]
    assert.deepEqual(current.neutral, before.neutral)
    assert.deepEqual(current.typography, before.typography)
    assert.deepEqual(current.architecture, before.architecture)
    assert.deepEqual(current.interaction, before.interaction)
    const changed = (Object.keys(current.geographic) as Array<keyof typeof current.geographic>)
      .filter(key => current.geographic[key] !== before.geographic[key]).sort()
    assert.deepEqual(changed, ['grass', 'park', 'water', 'waterway', 'wood'])
    assert.equal(current.geographic.park, current.geographic.grass)
    assert.equal(current.geographic.water, current.geographic.waterway)
    assert.ok(contrastRatio(current.geographic.water, current.geographic.park) >= 1.3)
    for (const bg of [current.geographic.water, current.geographic.park, current.geographic.wood]) {
      assert.ok(contrastRatio(current.architecture.genericFill, bg) >= 3)
    }
  }
  assert.deepEqual(defaultColorTokens, defaults)
})
