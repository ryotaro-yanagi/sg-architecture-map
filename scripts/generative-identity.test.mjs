import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { logo, models, pathData } from '../src/generativeIdentity.mjs'
const expected = {
 Original: '84ad38608672f7d19b67e63547aaede71f26b41be21c849c4e557a4672b2d454',
 Impulse: 'e224eaa220698aa4ebfe02a5503c096ccf50b363f4f44030d0af45709454e852',
 Field: '2db3950eb9e221862e09ae2f178a2befe845c1994f06006cc6eea155d7d4b4c3',
 Revisit: '926ad4d5a88c610a5c92c18062cf00a9e7835b1b1bec5b5583603f208efcab41',
}
for (const model of models) {
 test(model + ' matches Study 02 (7 decimal precision)', () => {
  const points = logo(42,52,2,model,.65)
  assert.equal(points.length,1216)
  assert.equal(createHash('sha256').update(JSON.stringify(points.map(p=>p.map(x=>x.toFixed(7))))).digest('hex'),expected[model])
 })
 test(model + ' finite open drawings', () => {
  for(let seed=0;seed<100;seed++){
   const points=logo(seed,52,2,model,.65)
   assert.equal(points.length,1216)
   assert.ok(points.every(p=>p.every(Number.isFinite)))
   assert.notDeepEqual(points[0],points.at(-1))
   assert.ok(!/NaN|Infinity|Z/i.test(pathData(points)))
  }
 })
}

import { createLoadingTrail } from '../src/generativeIdentity.mjs'
test('continuous trail preserves overlap and bounded history',()=>{
 const trail=createLoadingTrail(42); const before=trail.points();
 trail.advance(8); const after=trail.points();
 assert.equal(after.length,970); assert.deepEqual(before.slice(8),after.slice(0,-8));
 for(let i=0;i<1000;i++) { trail.advance(24); const p=trail.points(); assert.equal(p.length,970); assert.ok(p.every(q=>q.every(Number.isFinite))); }
})
