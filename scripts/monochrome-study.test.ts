import assert from 'node:assert/strict'
import test from 'node:test'
import { cloneColorTokens, contrastRatio, createMonochromeColorTokens, defaultColorTokens, colorTokenCssVariables } from '../src/colorTokens.ts'

test('monochrome study does not modify production defaults and uses neutral colors', () => {
  const original = cloneColorTokens()
  const mono = createMonochromeColorTokens()
  assert.deepEqual(defaultColorTokens, original)
  for (const scheme of Object.values(mono)) {
    for (const group of Object.values(scheme)) {
      for (const value of Object.values(group)) {
        assert.match(String(value), /^#([0-9A-Fa-f]{2})\1\1$/)
      }
    }
    const a = scheme.architecture
    assert.equal(new Set([a.cultureCivic, a.mixedUse, a.commercial, a.education, a.hospitality, a.residential, a.genericFill]).size, 1)
    assert.ok(contrastRatio(a.genericFill, a.genericGlyph) >= 3)
    for (const background of [scheme.geographic.background, scheme.geographic.park, scheme.geographic.water, scheme.geographic.building]) {
      assert.ok(contrastRatio(a.genericFill, background) >= 3)
    }
    const ui = colorTokenCssVariables(scheme)
    assert.ok(contrastRatio(ui['--ui-background'], ui['--ui-foreground']) >= 4.5)
    assert.ok(contrastRatio(ui['--ui-accent'], ui['--on-accent']) >= 4.5)
  }
})
