import assert from 'node:assert/strict'
import test from 'node:test'
import { createInteractionSketchSvg, interactionInk, interactionStroke } from '../src/interactionSymbol.ts'
import { createInteractionStudyTokens, createColorOnTopTokens, contrastRatio } from '../src/colorTokens.ts'

test('interaction sketch uses one centered, unfilled path and the shared ink', () => {
  const svg = createInteractionSketchSvg(31,36,false,interactionInk.day,'#FAFAFA')
  assert.match(svg, /viewBox="0 0 31 36"/)
  assert.match(svg, /x="4" y="6.5" width="23" height="23"/)
  assert.match(svg, /fill="none"/)
  assert.ok(svg.includes('stroke="' + interactionInk.day + '"'))
  assert.ok(svg.includes('stroke-width="' + interactionStroke + '"'))
  const selected = createInteractionSketchSvg(62,72,true,interactionInk.night,'#202020')
  assert.match(selected, /x="12.5" y="17.5" width="37" height="37"/)
})
test('hybrid palette retains neutral sea, land and building with shared quiet marker ink', () => {
  const study = createInteractionStudyTokens()
  const neutral = createColorOnTopTokens('neutral')
  for (const name of ['day','night'] as const) {
    const s=study[name]
    for(const key of ['background','water','building'] as const) assert.equal(s.geographic[key],neutral[name].geographic[key])
    assert.equal(s.architecture.genericFill,interactionInk[name])
    assert.equal(s.architecture.cultureCivic,interactionInk[name])
    assert.ok(contrastRatio(s.architecture.genericFill,s.geographic.park)>=3)
  }
})
