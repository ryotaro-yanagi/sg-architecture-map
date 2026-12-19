import assert from 'node:assert/strict'
import test from 'node:test'
import { createInteractionSketchSvg, interactionSketchPath, interactionStroke, interactionDotRadius, graphicInk, inkTextureMarkup } from '../src/interactionSymbol.ts'
import { createInteractionStudyTokens, interactionBaseColors, cloneColorTokens, defaultColorTokens, contrastRatio } from '../src/colorTokens.ts'

test('ordinary symbol is one centered solid dot; selection adds one unfilled outline', () => {
  assert.equal((interactionSketchPath.match(/M/g) ?? []).length, 1)
  assert.ok(interactionSketchPath.endsWith('Z'))
  const {ink,key,paper} = interactionBaseColors.day
  const dot = createInteractionSketchSvg(31,36,false,ink,key)
  assert.ok(dot.includes('<circle cx="15.5" cy="18" r="' + interactionDotRadius + '" fill="' + ink + '" stroke="none"/>'))
  assert.doesNotMatch(dot, /<path/)
  assert.ok(!dot.includes(paper))
  const selected = createInteractionSketchSvg(62,72,true,ink,key)
  assert.ok(selected.includes('<circle cx="31" cy="36" r="' + interactionDotRadius + '" fill="' + ink + '" stroke="none"/>'))
  assert.match(selected, /x="14" y="19" width="34" height="34"/)
  assert.match(selected, /fill="none"/)
  assert.ok(selected.includes('stroke="' + key + '" stroke-width="' + interactionStroke + '"'))
  assert.ok(!selected.includes(paper))
  assert.equal((selected.match(/<path/g) ?? []).length, 1)
})
test('soft polychromy preserves related geographic tones and shared interaction ink legibility', () => {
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
    assert.equal(s.geographic.wood, interactionBaseColors[name].forest)
    assert.equal(s.geographic.water, name === 'day' ? '#CBDDE1' : interactionBaseColors[name].water)
    assert.equal(s.geographic.waterway, s.geographic.water)
    assert.equal(s.geographic.background, s.geographic.residential)
    assert.equal(s.geographic.building, s.geographic.buildingOutline)
    assert.equal(s.architecture.genericFill,ink)
    assert.equal(s.architecture.cultureCivic,ink)
    // No white halo: both the dot and the selected ring must remain
    // distinguishable on every flat geographic background in either theme.
    for (const [role, bg] of Object.entries(s.geographic)) {
      assert.ok(contrastRatio(ink,bg) >= 3, name + ' ink / ' + role)
      assert.ok(contrastRatio(key,bg) >= 3, name + ' key / ' + role)
    }
    assert.ok(contrastRatio(ink,paper)>=4.5)
    assert.ok(contrastRatio(key,paper)>=4.5)
  }
  assert.deepEqual(defaultColorTokens,original)
})

test('one deterministic ink material covers outlines and filled shapes', () => {
  const material = inkTextureMarkup('test-ink')
  assert.equal(material, inkTextureMarkup('test-ink'))
  assert.match(material, /filterUnits="userSpaceOnUse"/)
  assert.match(material, /feTurbulence/)
  assert.match(material, /feDisplacementMap/)
  assert.ok(graphicInk.weight < graphicInk.selectionWeight)
  assert.ok(graphicInk.texture.displacement < graphicInk.weight / 2)
  const marker = createInteractionSketchSvg(62, 72, true, '#354C4D', '#A44136')
  assert.ok(marker.includes(inkTextureMarkup('selection-ink')))
  assert.match(marker, /filter="url\(#selection-ink\)"/)
  assert.doesNotMatch(createInteractionSketchSvg(31, 36, false, '#354C4D', '#A44136'), /feTurbulence/)
})
