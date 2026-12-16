import assert from 'node:assert/strict'
import test from 'node:test'
import { createExperienceFeatures, readMapVoices, writeMapVoices, voiceMapLabel, VOICE_KEY } from '../src/mapExperience.ts'
import type { CollectionSnapshot } from '../src/collectionState.ts'

const places = [
  {id:'A',coordinates:[103.8,1.3] as [number,number]},
  {id:'B',coordinates:[103.9,1.4] as [number,number]},
  {id:'C',coordinates:[103.85,1.35] as [number,number]},
  {id:'D',coordinates:[103.81,1.31] as [number,number]},
]
const snapshot: CollectionSnapshot = {schemaVersion:2,buildings:{
  A:{saved:true,visited:true,visitDate:'2026-12-01',note:''},
  B:{saved:false,visited:true,visitDate:'2026-12-02',note:''},
  C:{saved:true,visited:false,visitDate:null,note:''},
  D:{saved:false,visited:true,visitDate:null,note:''},
}}

test('Explore keeps existing saved places and Trace only links known dated order',()=>{
  const explore = createExperienceFeatures('explore',places,snapshot,[])
  assert.deepEqual(explore.features.map(f=>f.properties?.id),['A','C'])
  const trace = createExperienceFeatures('trace',places,snapshot,[])
  assert.deepEqual(trace.features.filter(f=>f.geometry.type==='Point').map(f=>f.properties?.id),['A','B','D'])
  assert.equal(trace.features.filter(f=>f.geometry.type==='LineString').length,1)
  const ambiguous: CollectionSnapshot = { ...snapshot, buildings:{...snapshot.buildings,D:{saved:false,visited:true,visitDate:'2026-12-02',note:''}}}
  assert.equal(createExperienceFeatures('trace',places,ambiguous,[]).features.filter(f=>f.geometry.type==='LineString').length,0)
  assert.equal(createExperienceFeatures('browse',places,snapshot,[]).features.length,0)
})
test('Voice storage stays separate and rejects malformed and duplicate entries',()=>{
  const voice = {id:'voice1',coordinates:[103.8,1.3] as [number,number],text:'good shade'}
  const data = new Map<string,string>()
  const store = {getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v)}}
  assert.equal(writeMapVoices(store,[voice]),true)
  assert.deepEqual(readMapVoices(store),[voice])
  assert.deepEqual(createExperienceFeatures('voices',places,snapshot,[voice]).features[0].properties,{kind:'voice',id:'voice1',text:'good shade',label:'good shade'})
  data.set(VOICE_KEY,JSON.stringify([voice,voice,{...voice,id:'bad',coordinates:[500,0]},{...voice,id:'empty',text:' '}]))
  assert.deepEqual(readMapVoices(store),[voice])
  assert.equal(writeMapVoices({setItem:()=>{throw Error('storage unavailable')}},[voice]),false)
})

test('Note map excerpts remain compact without changing stored note text',()=>{
  const text = '建築の影を見つける。'.repeat(5)
  const result = voiceMapLabel(text)
  assert.equal(Array.from(result).length,37)
  assert.ok(result.endsWith('…'))
  assert.equal(voiceMapLabel('  one\n two  '),'one two')
  assert.equal(voiceMapLabel('🙂'.repeat(40)), '🙂'.repeat(36)+'…')
  const voice = {id:'long',coordinates:[103.8,1.3] as [number,number],text}
  const properties = createExperienceFeatures('voices',places,snapshot,[voice]).features[0].properties
  assert.equal(properties?.text,text)
  assert.equal(properties?.label,result)
})
