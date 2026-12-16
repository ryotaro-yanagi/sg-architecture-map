import test from 'node:test'
import assert from 'node:assert/strict'
import { formStudies, readFormStudy, formPath, formStudyName } from '../src/formStudy.ts'

test('form studies are explicit and baseline is unchanged by default', () => {
  assert.equal(formStudyName,null)
  assert.equal(readFormStudy(''),null)
  assert.equal(readFormStudy('?formStudy=baseline'),null)
  assert.equal(readFormStudy('?formStudy=nope'),null)
  assert.equal(formPath('saved','fallback'),'fallback')
  for (const k of Object.keys(formStudies)) assert.equal(readFormStudy('?formStudy='+k),k)
})
test('every family defines required vector tools, selected ring and a readable ink weight',()=>{
  for(const v of Object.values(formStudies)) {
    for(const p of ['Gear','MagnifyingGlass','saved','trace','voices','location','north','Sun','Cloud','CloudRain','CloudSun','Moon','list','plus','Info','selection'] as const) assert.match(v.paths[p],/^M/)
    assert.ok(v.ink.weight < v.ink.selectionWeight)
    assert.ok(v.ink.displacement < v.ink.weight/2)
    assert.ok(v.paths.selection.endsWith('Z'))
  }
})
