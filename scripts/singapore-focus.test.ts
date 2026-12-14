import assert from 'node:assert/strict'
import test from 'node:test'
import { singaporeFocusAlpha } from '../src/singaporeFocus.ts'

test('soft Singapore focus preserves the island and subordinates regional context', () => {
  for (const [lng, lat] of [[103.83,1.338], [103.82,1.29], [103.65,1.34], [103.96,1.40]]) {
    assert.equal(singaporeFocusAlpha(lng,lat), 0)
  }
  assert.ok(singaporeFocusAlpha(103.76,1.49) > 0)
  assert.ok(singaporeFocusAlpha(104.03,1.08) > 0.95)
  assert.equal(singaporeFocusAlpha(105,2),1)
  assert.ok(singaporeFocusAlpha(103.83,1.54) > singaporeFocusAlpha(103.83,1.49))
})
