import assert from 'node:assert/strict'
import test from 'node:test'
import { canMarkDirectly, createExperienceFeatures, readMapVoices, writeMapVoices, VOICE_KEY } from '../src/mapExperience.ts'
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
  assert.deepEqual(createExperienceFeatures('voices',places,snapshot,[voice]).features[0].properties,{kind:'voice',id:'voice1',text:'good shade'})
  data.set(VOICE_KEY,JSON.stringify([voice,voice,{...voice,id:'bad',coordinates:[500,0]},{...voice,id:'empty',text:' '}]))
  assert.deepEqual(readMapVoices(store),[voice])
  assert.equal(writeMapVoices({setItem:()=>{throw Error('storage unavailable')}},[voice]),false)
})

test('Direct map marking requires a nearby unambiguous target at street scale',()=>{
  assert.equal(canMarkDirectly(14,[3,15]),true)
  assert.equal(canMarkDirectly(13,[3]),false)
  assert.equal(canMarkDirectly(16,[4,8]),false)
  assert.equal(canMarkDirectly(16,[17]),false)
  assert.equal(canMarkDirectly(16,[]),false)
  assert.equal(canMarkDirectly(16,[6]),true)
})

test('Personal places retain bare coordinates, optional titles, multiline text and legacy notes',()=>{
  const point={id:'plot',coordinates:[103.845,1.28] as [number,number],title:'',text:''}
  const titleOnly={...point,id:'title',title:'Market'}
  const note={...point,id:'note',title:'Hawker',text:'rain\\n'.repeat(120)}
  const old={id:'old',coordinates:point.coordinates,text:'Old note'}
  const places=[point,titleOnly,note,old]
  let json=''
  assert.ok(writeMapVoices({setItem:(_key,v)=>{json=v}},places))
  assert.deepEqual(readMapVoices({getItem:()=>json}),places)
  const invalid=[{...point,title:3},{...titleOnly,title:'x'.repeat(81)},{...note,text:'x'.repeat(1201)}]
  assert.deepEqual(readMapVoices({getItem:()=>JSON.stringify(invalid)}),[])
})

test('New map points put only their title in the label source',()=>{
  const voice = {id:'p', coordinates:[103.81,1.33] as [number,number],title:'Hawker',text:'Research notes'}
  const labels=createExperienceFeatures('voices',places,snapshot,[voice])
  assert.equal(labels.features[0].properties?.text,'Hawker')
  assert.ok(!JSON.stringify(labels).includes(voice.text))
})
