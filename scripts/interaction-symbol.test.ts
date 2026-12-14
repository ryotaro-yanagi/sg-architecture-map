import assert from 'node:assert/strict'
import test from 'node:test'
import { createInteractionSketchSvg, interactionSketchPath, interactionStroke } from '../src/interactionSymbol.ts'
import { createInteractionStudyTokens, interactionBaseColors, cloneColorTokens, defaultColorTokens, contrastRatio } from '../src/colorTokens.ts'

test('outline is one closed silhouette with no interior strokes', () => {
  assert.equal((interactionSketchPath.match(/M/g) ?? []).length, 1)
  assert.ok(interactionSketchPath.endsWith('Z'))
  const svg = createInteractionSketchSvg(31,36,false,interactionBaseColors.day.ink,interactionBaseColors.day.paper)
  assert.match(svg, /x="4.5" y="7" width="22" height="22"/)
  assert.match(svg, /fill="none"/)
  assert.ok(svg.includes('stroke-width="' + interactionStroke + '"'))
  const selected = createInteractionSketchSvg(62,72,true,interactionBaseColors.night.key,interactionBaseColors.night.paper)
  assert.match(selected, /x="14" y="19" width="34" height="34"/)
})
test('four-color structure keeps geography neutral and shared interaction ink legible', () => {
  const original = cloneColorTokens()
  const study = createInteractionStudyTokens()
  for (const name of ['day','night'] as const) {
    const s = study[name]
    const {paper,ink,nature,key} = interactionBaseColors[name]
    assert.equal(s.neutral.canvas,paper)
    assert.equal(s.typography.primary,ink)
    assert.equal(s.interaction.identity,key)
    assert.equal(s.geographic.park,nature)
    assert.equal(s.geographic.grass,nature)
    for (const token of ['background','water','building','roadMinor','roadMajor','roadMotorway'] as const) {
      assert.match(s.geographic[token], /^#([0-9A-Fa-f]{2})\1\1$/)
    }
    assert.equal(s.architecture.genericFill,ink)
    assert.equal(s.architecture.cultureCivic,ink)
    for(const bg of [s.geographic.background,s.geographic.water,s.geographic.park]) {
      assert.ok(contrastRatio(ink,bg)>=3)
    }
    assert.ok(contrastRatio(key,paper)>=3)
  }
  assert.deepEqual(defaultColorTokens,original)
})
