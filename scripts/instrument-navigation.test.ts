import test from 'node:test'
import assert from 'node:assert/strict'
import { adjacentTool, advancePlace, visiblePlaceOrder, classifyGesture } from '../src/instrumentNavigation.ts'

test('only visible unobstructed projected places enter the reading sequence',()=>{
  assert.deepEqual(visiblePlaceOrder([
    {id:'right',x:210,y:140},{id:'left-low',x:80,y:180},{id:'left-high',x:80,y:150},
    {id:'hidden-under-heading',x:90,y:50},{id:'hidden-under-dock',x:90,y:470},
    {id:'out',x:320,y:180},{id:'invalid',x:NaN,y:180}
  ],{left:18,right:300,top:110,bottom:440}),['left-high','left-low','right'])
})
test('tap and swipe use both directions and wrap without modifying marks',()=>{
  const ids=['a','b','c']
  assert.equal(advancePlace(ids,null,1),'a')
  assert.equal(advancePlace(ids,'a',-1),'c')
  assert.equal(advancePlace(ids,'c',1),'a')
  assert.equal(advancePlace(ids,'missing',-1),'c')
  assert.equal(advancePlace([],null,1),null)
  assert.equal(adjacentTool('explore',-1),'voices')
  assert.equal(adjacentTool('trace',1),'voices')
  assert.equal(adjacentTool('voices',1),'explore')
})
test('an eye gesture is a deliberate horizontal swipe; vertical movement never marks',()=>{
  assert.equal(classifyGesture(-44,5,'explore'),'next')
  assert.equal(classifyGesture(44,5,'explore'),'previous')
  assert.equal(classifyGesture(12,-50,'explore'),'cancel')
  assert.equal(classifyGesture(3,6,'explore'),'tap')
  assert.equal(classifyGesture(15,0,'explore'),'cancel')
})
test('foot and pen drops are distinct from taps; small accidental drags cancel',()=>{
  assert.equal(classifyGesture(2,5,'trace'),'tap')
  assert.equal(classifyGesture(12,-15,'trace'),'cancel')
  assert.equal(classifyGesture(2,-80,'trace'),'drop')
  assert.equal(classifyGesture(100,3,'voices'),'drop')
})
