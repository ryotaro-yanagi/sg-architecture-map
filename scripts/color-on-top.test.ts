import assert from 'node:assert/strict'
import test from 'node:test'
import { colorOnTopAccent, colorOnTopModes, contrastRatio, createColorOnTopTokens, createMonochromeColorTokens } from '../src/colorTokens.ts'

test('all Color on Top variants have identical neutral geography and UI', () => {
  const base = createColorOnTopTokens('neutral')
  for (const mode of colorOnTopModes) {
    const palette = createColorOnTopTokens(mode)
    for (const scheme of ['day', 'night'] as const) {
      const actual = palette[scheme]
      assert.deepEqual(actual.geographic, base[scheme].geographic)
      assert.deepEqual(actual.neutral, base[scheme].neutral)
      assert.deepEqual(actual.typography, base[scheme].typography)
      assert.deepEqual(actual.interaction, base[scheme].interaction)
      for (const color of Object.values(actual.geographic)) assert.match(color, /^#([0-9A-Fa-f]{2})\1\1$/)
      const fill = mode === 'accent-markers' ? colorOnTopAccent[scheme] : base[scheme].architecture.genericFill
      assert.equal(actual.architecture.genericFill, fill)
      assert.ok(contrastRatio(fill, actual.architecture.genericGlyph) >= 3)
      assert.ok(contrastRatio(colorOnTopAccent[scheme], actual.neutral.canvas) >= 3)
      assert.equal(actual.architecture.cultureCivic, fill)
    }
  }
  assert.notDeepEqual(base.day.geographic, createMonochromeColorTokens().day.geographic)
})
